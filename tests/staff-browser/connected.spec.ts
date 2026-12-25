import { expect, test } from "@playwright/test";
import { createRequire } from "node:module";
import { randomUUID, createHash } from "node:crypto";
import path from "node:path";
import type { Pool } from "pg";
import type { staffFixture } from "../integration/staff-fixtures";
const localRequire = createRequire(path.join(process.cwd(), "tests/staff-browser/connected.spec.ts"));
const { databasePool, assertTestDatabase } = localRequire("../../.server-build/server/database.js");
const { seedDatabase } = localRequire("../../.server-build/server/migrations.js");
const { staffEnvironment } = localRequire("../../.server-build/server/staff-runtime.js");
const { staffFixture: createFixture } = localRequire("../../.server-build/tests/integration/staff-fixtures.js");
const scope = { organizationId: "10000000-0000-4000-8000-000000000001", eventId: "20000000-0000-4000-8000-000000000001", counterId: "30000000-0000-4000-8000-000000000001" };
const origin = "http://127.0.0.1:3101";
let pool: Pool, f: Awaited<ReturnType<typeof staffFixture>>, productId: string;
const buyerIds: string[] = [];
test.beforeAll(async () => {
  pool = databasePool("test"); await assertTestDatabase(pool); await seedDatabase(pool);
  f = await createFixture(pool, origin, staffEnvironment().secret);
  await pool.query("INSERT INTO nopique.staff_memberships(id,user_id,organization_id,event_id,counter_id,role) VALUES($1,$2,$3,$4,$5,'organizer')", [randomUUID(), f.userId, scope.organizationId, scope.eventId, scope.counterId]);
  productId = randomUUID();
  await pool.query("INSERT INTO nopique.products(id,event_id,organization_id,name,price_cents,description) VALUES($1,$2,$3,'Bebida conectada de teste',625,'500 ml')", [productId,scope.eventId,scope.organizationId]);
  await pool.query("INSERT INTO nopique.product_inventory(product_id,event_id,organization_id,total) VALUES($1,$2,$3,10)", [productId,scope.eventId,scope.organizationId]);
});
test.beforeEach(async () => { await f.resetThrottle(); });
test.afterAll(async () => {
  try {
    await assertTestDatabase(pool);
    const ownOrders = await pool.query("SELECT DISTINCT order_id FROM nopique.checkout_items WHERE product_id=$1",[productId]);
    for (const row of ownOrders.rows) { const buyer = await pool.query("DELETE FROM nopique.checkout_orders WHERE id=$1 RETURNING buyer_id",[row.order_id]); if(buyer.rowCount)buyerIds.push(buyer.rows[0].buyer_id); }
    await pool.query("DELETE FROM nopique.products WHERE id=$1",[productId]);
    await pool.query("DELETE FROM nopique.buyer_sessions WHERE id=ANY($1::uuid[])",[buyerIds]);
    await f.resetThrottle(); await f.cleanup();
  } finally { await pool?.end(); }
});

test("comprador reserva no servidor, recarrega e não expõe pedido em outro navegador",async({page,browser},info)=>{
  const errors:string[]=[];page.on("pageerror",error=>errors.push(error.message));
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/piloto/festa-do-campus");
  await expect(page.getByRole("heading",{name:"Bebidas do evento",exact:true})).toBeVisible();
  await page.getByRole("button",{name:"Adicionar Bebida conectada de teste",exact:true}).click();
  await page.getByRole("button",{name:"Revisar reserva de teste →",exact:true}).click();
  await expect(page.getByRole("dialog")).toContainText("6,25");
  await page.getByRole("button",{name:"Criar reserva de teste no servidor",exact:true}).click();
  await expect(page.locator(".pilot-order")).toContainText("Bebida conectada de teste");
  const code=await page.locator(".pilot-order code").innerText();
  await page.reload();await expect(page.locator(".pilot-order code")).toHaveText(code);
  expect((await page.context().cookies()).find(c=>c.name==="nopique_buyer")?.httpOnly).toBe(true);
  const other=await browser.newContext();const otherPage=await other.newPage();await otherPage.goto(origin+"/piloto/festa-do-campus");
  await expect(otherPage.getByRole("button",{name:"Atualizar cardápio e pedidos",exact:true})).toBeEnabled();
  await expect(otherPage.locator(".pilot-order")).toHaveCount(0);
  const token=(await other.cookies()).find(cookie=>cookie.name==="nopique_buyer")?.value;
  if(token){const owner=await pool.query("SELECT id FROM nopique.buyer_sessions WHERE token_hash=$1",[createHash("sha256").update(token).digest("hex")]);buyerIds.push(...owner.rows.map(row=>row.id));}
  await other.close();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:`docs/previews/nopique-conectado-${info.project.name}-v1.png`,fullPage:true,animations:"disabled"});
  expect(errors).toEqual([]);
});

test("HTTP recusa origem, sessão ausente e preço adulterado; repetição não duplica",async({request})=>{
  const data={slug:"festa-do-campus",creationKey:randomUUID(),items:[{productId,quantity:1,expectedUnitPriceCents:625,expectedVersion:1}]};
  expect((await request.post("/api/operacao/pedidos",{data,headers:{origin:"https://externo.example"}})).status()).toBe(403);
  expect((await request.post("/api/operacao/pedidos",{data,headers:{origin}})).status()).toBe(401);
  expect((await request.get("/api/operacao/pedidos?slug=festa-do-campus")).status()).toBe(200);
  const changed=await request.post("/api/operacao/pedidos",{data:{...data,items:[{...data.items[0],expectedUnitPriceCents:1}]},headers:{origin}});
  expect(changed.status()).toBe(409);
  const first=await request.post("/api/operacao/pedidos",{data,headers:{origin}});expect(first.status()).toBe(200);
  const order=(await first.json()).order;
  const again=await request.post("/api/operacao/pedidos",{data,headers:{origin}});expect((await again.json()).order.id).toBe(order.id);
  expect((await pool.query("SELECT count(*)::int AS count FROM nopique.checkout_orders WHERE creation_key=$1",[data.creationKey])).rows[0].count).toBe(1);
  expect((await request.get(`/api/equipe/operacao?${new URLSearchParams(scope)}`)).status()).toBe(401);
  expect((await request.post("/api/equipe/auth/sign-in/email",{data:{email:f.email,password:f.password},headers:{origin}})).status()).toBe(200);
  const listing=await request.get(`/api/equipe/reservas?${new URLSearchParams(scope)}`);expect(listing.status()).toBe(200);
  const listingData=await listing.json();expect(listingData.orders.some((item:{id:string})=>item.id===order.id)).toBe(true);
  for(const item of listingData.orders){expect(item.buyerId).toBeUndefined();expect(item.creationKey).toBeUndefined();expect(item.token).toBeUndefined();}
});

test("resposta perdida é recuperada ao recarregar sem duplicar reserva",async({page})=>{
  await page.goto("/piloto/festa-do-campus");
  await page.getByRole("button",{name:"Adicionar Bebida conectada de teste",exact:true}).click();
  await page.getByRole("button",{name:"Revisar reserva de teste →",exact:true}).click();
  await page.route("**/api/operacao/pedidos",async route=>{
    if(route.request().method()==="POST"){await route.fetch();await route.abort("failed");}else await route.continue();
  });
  await page.getByRole("button",{name:"Criar reserva de teste no servidor",exact:true}).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toBeVisible();
  await page.unroute("**/api/operacao/pedidos");await page.reload();
  await expect(page.getByRole("status")).toContainText("pedido existente foi recuperado");
  await expect(page.locator(".pilot-order")).toHaveCount(1);
  await expect(page.locator(".pilot-cart")).toContainText("Escolha as bebidas ao lado");
});
