import "server-only";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { before,after,describe,test } from "node:test";
import type { Pool } from "pg";
import { databasePool,assertTestDatabase } from "../../server/database";
import { migrateDatabase } from "../../server/migrations";
import { ensureBuyerSession,resolveBuyerSession,createCheckoutReservation,listCheckoutReservations } from "../../server/checkout-reservations";

describe("reservas de desenvolvimento em PostgreSQL real",{concurrency:false},()=>{
  let pool:Pool;
  const scope={organizationId:randomUUID(),eventId:randomUUID(),counterId:randomUUID()};
  const product=randomUUID();
  const buyers:string[]=[];
  async function buyer(){const session=await ensureBuyerSession(pool);buyers.push(session.buyerId);return session;}
  const input=(creationKey=randomUUID(),quantity=1)=>({creationKey,items:[{productId:product,quantity,expectedUnitPriceCents:500,expectedVersion:1}]});
  async function stock(total:number){await pool.query("UPDATE nopique.product_inventory SET total=$1 WHERE product_id=$2",[total,product]);}
  before(async()=>{
    pool=databasePool("test");await assertTestDatabase(pool);await migrateDatabase(pool);
    await pool.query("INSERT INTO nopique.organizations VALUES($1,'Reservas fictícias')",[scope.organizationId]);
    await pool.query("INSERT INTO nopique.events(id,organization_id,name) VALUES($1,$2,'Evento de reservas fictício')",[scope.eventId,scope.organizationId]);
    await pool.query("INSERT INTO nopique.counters(id,event_id,organization_id,name) VALUES($1,$2,$3,'Balcão fictício')",[scope.counterId,scope.eventId,scope.organizationId]);
    await pool.query("INSERT INTO nopique.products(id,event_id,organization_id,name,price_cents) VALUES($1,$2,$3,'Água fictícia',500)",[product,scope.eventId,scope.organizationId]);
    await pool.query("INSERT INTO nopique.product_inventory(product_id,event_id,organization_id,total) VALUES($1,$2,$3,100)",[product,scope.eventId,scope.organizationId]);
  });
  after(async()=>{if(!pool)return;try{await assertTestDatabase(pool);await pool.query("DELETE FROM nopique.checkout_orders WHERE organization_id=$1",[scope.organizationId]);await pool.query("DELETE FROM nopique.organizations WHERE id=$1",[scope.organizationId]);await pool.query("DELETE FROM nopique.buyer_sessions WHERE id=ANY($1::uuid[])",[buyers]);}finally{await pool.end();}});
  test("sessão guarda hash, recupera o mesmo comprador e recusa token inválido",async()=>{
    const first=await buyer();assert.ok(first.token);const second=await ensureBuyerSession(pool,first.token);assert.equal(second.buyerId,first.buyerId);assert.equal(second.token,undefined);
    assert.equal(await resolveBuyerSession(pool,first.token),first.buyerId);
    await assert.rejects(resolveBuyerSession(pool,"inválido"),{code:"BUYER_SESSION"});
    const stored=await pool.query("SELECT token_hash FROM nopique.buyer_sessions WHERE id=$1",[first.buyerId]);assert.notEqual(stored.rows[0].token_hash,first.token);
  });
  test("idempotência concorrente reserva uma vez e conteúdo conflitante é recusado",async()=>{
    const session=await buyer(), request=input();
    const [a,b]=await Promise.all([createCheckoutReservation(pool,session.buyerId,scope,request),createCheckoutReservation(pool,session.buyerId,scope,request)]);
    assert.equal(a.id,b.id);assert.equal(a.totalCents,500);assert.equal(a.items[0].unitPriceCents,500);
    // Resposta perdida: GET identifica a tentativa e a repetição mantém o mesmo pedido.
    const restored=await listCheckoutReservations(pool,session.buyerId,scope);
    assert.equal(restored.find(order=>order.creationKey===request.creationKey)?.id,a.id);
    assert.equal((await createCheckoutReservation(pool,session.buyerId,scope,request)).id,a.id);
    const row=await pool.query("SELECT reserved FROM nopique.product_inventory WHERE product_id=$1",[product]);assert.equal(row.rows[0].reserved,1);
    await assert.rejects(createCheckoutReservation(pool,session.buyerId,scope,{...request,items:[{...request.items[0],quantity:2}]}),{code:"IDEMPOTENCY_CONFLICT"});
  });
  test("última unidade disputada por compradores permite só uma reserva",async()=>{
    const reserved=(await pool.query("SELECT reserved FROM nopique.product_inventory WHERE product_id=$1",[product])).rows[0].reserved;
    await stock(reserved+1);const a=await buyer(),b=await buyer();
    const outcomes=await Promise.allSettled([createCheckoutReservation(pool,a.buyerId,scope,input()),createCheckoutReservation(pool,b.buyerId,scope,input())]);
    assert.equal(outcomes.filter(r=>r.status==='fulfilled').length,1);const failed=outcomes.find(r=>r.status==='rejected') as PromiseRejectedResult;assert.equal(failed.reason.code,"STOCK");
    const row=(await pool.query("SELECT total,reserved FROM nopique.product_inventory WHERE product_id=$1",[product])).rows[0];assert.equal(row.reserved,row.total);await stock(100);
  });
  test("expiração libera estoque uma vez e pedido antigo continua consultável",async()=>{
    const session=await buyer();const order=await createCheckoutReservation(pool,session.buyerId,scope,input());
    assert.equal(Date.parse(order.expiresAt)-Date.parse(order.createdAt) < 601000,true);
    const before=(await pool.query("SELECT reserved FROM nopique.product_inventory WHERE product_id=$1",[product])).rows[0].reserved;
    await pool.query("UPDATE nopique.checkout_orders SET created_at=clock_timestamp()-interval '11 minutes',expires_at=clock_timestamp()-interval '1 minute' WHERE id=$1",[order.id]);
    const rows=await listCheckoutReservations(pool,session.buyerId,scope);assert.equal(rows[0].status,"expired");
    await listCheckoutReservations(pool,session.buyerId,scope);
    assert.equal((await pool.query("SELECT reserved FROM nopique.product_inventory WHERE product_id=$1",[product])).rows[0].reserved,before-1);
    const again=await createCheckoutReservation(pool,session.buyerId,scope,{...input(),creationKey:(await pool.query("SELECT creation_key FROM nopique.checkout_orders WHERE id=$1",[order.id])).rows[0].creation_key});assert.equal(again.id,order.id);assert.equal(again.status,"expired");
  });
  test("preço/versão alterados, indisponibilidade, pausa e dados inválidos não reservam",async()=>{
    const session=await buyer();const before=(await pool.query("SELECT reserved FROM nopique.product_inventory WHERE product_id=$1",[product])).rows[0].reserved;
    await assert.rejects(createCheckoutReservation(pool,session.buyerId,scope,{...input(),items:[{...input().items[0],expectedUnitPriceCents:1}]}),{code:"CATALOG_CHANGED"});
    await pool.query("UPDATE nopique.events SET is_open=false WHERE id=$1",[scope.eventId]);await assert.rejects(createCheckoutReservation(pool,session.buyerId,scope,input()),{code:"PAUSED"});await pool.query("UPDATE nopique.events SET is_open=true WHERE id=$1",[scope.eventId]);
    await pool.query("UPDATE nopique.products SET is_available=false WHERE id=$1",[product]);await assert.rejects(createCheckoutReservation(pool,session.buyerId,scope,input()),{code:"PRODUCT"});await pool.query("UPDATE nopique.products SET is_available=true WHERE id=$1",[product]);
    for(const quantity of [0,11,1.5])await assert.rejects(createCheckoutReservation(pool,session.buyerId,scope,input(randomUUID(),quantity)),{code:"INPUT"});
    assert.equal((await pool.query("SELECT reserved FROM nopique.product_inventory WHERE product_id=$1",[product])).rows[0].reserved,before);
  });
  test("consulta isola compradores, snapshots não mudam e limite de três pedidos é aplicado",async()=>{
    const first=await buyer(),second=await buyer();
    const order=await createCheckoutReservation(pool,first.buyerId,scope,input());
    assert.deepEqual(await listCheckoutReservations(pool,second.buyerId,scope),[]);
    await pool.query("UPDATE nopique.products SET name='Outro nome' WHERE id=$1",[product]);
    assert.equal((await listCheckoutReservations(pool,first.buyerId,scope))[0].items[0].name,order.items[0].name);
    await createCheckoutReservation(pool,first.buyerId,scope,input());await createCheckoutReservation(pool,first.buyerId,scope,input());
    await assert.rejects(createCheckoutReservation(pool,first.buyerId,scope,input()),{code:"ORDER_LIMIT"});
  });
});
