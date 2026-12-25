import "server-only";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, describe, test } from "node:test";
import type { Pool } from "pg";
import { assertTestDatabase, databasePool, inTransaction } from "../../server/database";
import { migrateDatabase, seedDatabase } from "../../server/migrations";
import { collectInternalOrder, createInternalOrder, getInternalOrder, getInternalPickup, type InternalContext } from "../../server/orders";

describe("núcleo interno em PostgreSQL REAL (sem mocks)", { concurrency: false }, () => {
  let pool: Pool;
  const org = randomUUID(), otherOrg = randomUUID(), event = randomUUID(), otherEvent = randomUUID(), foreignEvent = randomUUID();
  const counter = randomUUID(), otherCounter = randomUUID(), counterOtherEvent = randomUUID(), counterOtherOrg = randomUUID();
  const water = randomUUID(), soda = randomUUID(), unavailable = randomUUID(), foreignProduct = randomUUID();
  const context: InternalContext = { organizationId: org, eventId: event, counterId: counter, actorId: randomUUID() };
  let fixturesCreated = false;
  const create = (creationKey = randomUUID()) => createInternalOrder(pool, context, { creationKey, items: [{ productId: water, quantity: 2 }, { productId: soda, quantity: 1 }] });
  const makeEligible = (id: string) => pool.query("UPDATE nopique.orders SET financial_status='simulated_confirmed',service_status='available',simulated_paid_at=clock_timestamp() WHERE id=$1 AND organization_id=$2", [id, org]);
  const pickupCount = async (id: string) => Number((await pool.query("SELECT count(*) AS count FROM nopique.pickups WHERE order_id=$1", [id])).rows[0].count);

  before(async () => {
    pool = databasePool("test");
    await assertTestDatabase(pool); // falha em vez de pular se banco real/guarda não estiverem disponíveis
    const version = await pool.query("SHOW server_version");
    console.log(`PostgreSQL real de teste: ${version.rows[0].server_version}`);
    await migrateDatabase(pool);
    await seedDatabase(pool);
    await inTransaction(pool, async (client) => {
      await client.query("INSERT INTO nopique.organizations VALUES($1,'Fixture A fictícia'),($2,'Fixture B fictícia')", [org, otherOrg]);
      await client.query("INSERT INTO nopique.events(id,organization_id,name) VALUES($1,$2,'Evento A fictício'),($3,$2,'Outro evento fictício'),($4,$5,'Evento B fictício')", [event, org, otherEvent, foreignEvent, otherOrg]);
      await client.query("INSERT INTO nopique.counters VALUES($1,$2,$3,'Balcão A'),($4,$2,$3,'Outro balcão A'),($5,$6,$3,'Balcão outro evento'),($7,$8,$9,'Balcão B')", [counter, event, org, otherCounter, counterOtherEvent, otherEvent, counterOtherOrg, foreignEvent, otherOrg]);
      await client.query("INSERT INTO nopique.products VALUES($1,$2,$3,'Água fictícia',500,true),($4,$2,$3,'Refrigerante fictício',700,true),($5,$2,$3,'Indisponível',800,false),($6,$7,$8,'Produto B',900,true)", [water, event, org, soda, unavailable, foreignProduct, foreignEvent, otherOrg]);
    });
    fixturesCreated = true;
  });
  after(async () => {
    if (!pool) return;
    try {
      if (fixturesCreated) {
        await assertTestDatabase(pool);
        // Somente os UUIDs de fixtures gerados por esta execução; nenhum DROP/TRUNCATE/reset de banco.
        await inTransaction(pool, async (client) => {
          for (const table of ["orders", "products", "counters", "events"]) await client.query(`DELETE FROM nopique.${table} WHERE organization_id=ANY($1::uuid[])`, [[org, otherOrg]]);
          await client.query("DELETE FROM nopique.organizations WHERE id=ANY($1::uuid[])", [[org, otherOrg]]);
        });
      }
    } finally { await pool.end(); }
  });

  test("migração e seed são repetíveis sem recriar/reabrir dados", async () => {
    const before = (await pool.query("SELECT id,service_status,total_cents FROM nopique.orders WHERE organization_id='10000000-0000-4000-8000-000000000001' ORDER BY id")).rows;
    await migrateDatabase(pool); await seedDatabase(pool); await seedDatabase(pool);
    assert.deepEqual((await pool.query("SELECT id,service_status,total_cents FROM nopique.orders WHERE organization_id='10000000-0000-4000-8000-000000000001' ORDER BY id")).rows, before);
    assert.deepEqual((await pool.query("SELECT version FROM nopique.schema_migrations ORDER BY version")).rows.map(r => r.version), ["001_core.sql","002_staff.sql","003_catalog.sql","004_reservations.sql","005_seed_metadata.sql"]);
  });
  test("total usa catálogo no servidor e snapshots sobrevivem à alteração de catálogo", async () => {
    const altered = { creationKey: randomUUID(), totalCents: 1, items: [{ productId: water, quantity: 2, priceCents: 1 }, { productId: soda, quantity: 1, totalCents: 1 }] };
    const order = await createInternalOrder(pool, context, altered);
    assert.equal(order.totalCents, 1700);
    await pool.query("UPDATE nopique.products SET price_cents=999,name='Nome novo fictício' WHERE id=$1", [water]);
    const snapshot = await getInternalOrder(pool, context, order.id);
    assert.deepEqual(snapshot.items, order.items);
    assert.equal(snapshot.totalCents, 1700);
    await pool.query("UPDATE nopique.products SET price_cents=500,name='Água fictícia' WHERE id=$1", [water]);
  });
  test("criação repetida, inclusive concorrente, mantém um pedido", async () => {
    const key = randomUUID();
    const [a, b] = await Promise.all([create(key), create(key)]);
    assert.equal(a.id, b.id);
    assert.equal(Number((await pool.query("SELECT count(*) FROM nopique.orders WHERE organization_id=$1 AND creation_key=$2", [org, key])).rows[0].count), 1);
    await assert.rejects(createInternalOrder(pool, context, { creationKey: key, items: [{ productId: water, quantity: 1 }] }), { code: "IDEMPOTENCY_CONFLICT" });
  });
  test("pausa, indisponibilidade e quantidades inválidas bloqueiam novas criações", async () => {
    await pool.query("UPDATE nopique.events SET is_open=false WHERE id=$1", [event]);
    await assert.rejects(create(), { code: "PAUSED" });
    await pool.query("UPDATE nopique.events SET is_open=true WHERE id=$1", [event]);
    for (const productId of [unavailable, foreignProduct]) await assert.rejects(createInternalOrder(pool, context, { creationKey: randomUUID(), items: [{ productId, quantity: 1 }] }), { code: "PRODUCT" });
    for (const quantity of [0, -1, 0.5, 11]) await assert.rejects(createInternalOrder(pool, context, { creationKey: randomUUID(), items: [{ productId: water, quantity }] }), { code: "INPUT" });
  });
  test("pendente não retira e não deixa registro parcial", async () => {
    const order = await create();
    await assert.rejects(collectInternalOrder(pool, context, order.id, randomUUID()), { code: "NOT_ELIGIBLE" });
    assert.equal(await pickupCount(order.id), 0);
    assert.equal((await getInternalOrder(pool, context, order.id)).serviceStatus, "awaiting_payment");
  });
  test("duas confirmações com locks concorrentes persistem exatamente uma retirada integral", async () => {
    const order = await create(); await makeEligible(order.id);
    const held = await pool.connect();
    let committed = false;
    let pending: Promise<{ newlyRecorded: boolean; pickup: { orderId: string } }[]> | undefined;
    try {
      await held.query("BEGIN");
      await held.query("SELECT id FROM nopique.orders WHERE id=$1 FOR UPDATE", [order.id]);
      pending = Promise.all([collectInternalOrder(pool, context, order.id, randomUUID()), collectInternalOrder(pool, { ...context, actorId: randomUUID() }, order.id, randomUUID())]);
      void pending.catch(() => {}); // observa rejeição antecipada; o resultado será checado depois de liberar o lock
      let blocked = 0;
      for (let attempt = 0; attempt < 100; attempt++) {
        blocked = Number((await pool.query("SELECT count(*) FROM pg_stat_activity WHERE datname=current_database() AND application_name='nopique-internal-development' AND wait_event_type='Lock' AND query LIKE 'UPDATE nopique.orders SET service_status=%'")).rows[0].count);
        if (blocked >= 2) break;
        await new Promise((resolve) => setTimeout(resolve, 15));
      }
      assert.ok(blocked >= 2, "duas conexões precisam estar esperando o lock real do pedido");
      await held.query("COMMIT");
      committed = true;
    } finally { if (!committed) await held.query("ROLLBACK"); held.release(); }
    const results = await pending!;
    assert.equal(results.filter((result) => result.newlyRecorded).length, 1);
    assert.deepEqual(results[0].pickup, results[1].pickup);
    assert.equal(await pickupCount(order.id), 1);
    const final = await getInternalOrder(pool, context, order.id);
    assert.equal(final.serviceStatus, "collected");
    assert.equal(final.items.length, 2);
    assert.equal(final.items.reduce((sum, item) => sum + item.quantity, 0), 3);
  });
  test("repetição e consulta após resposta perdida retornam o mesmo registro e horário", async () => {
    const order = await create(); await makeEligible(order.id);
    const operation = randomUUID();
    const first = await collectInternalOrder(pool, context, order.id, operation);
    const repeat = await collectInternalOrder(pool, context, order.id, operation);
    assert.equal(first.newlyRecorded, true); assert.equal(repeat.newlyRecorded, false);
    assert.deepEqual(repeat.pickup, first.pickup);
    assert.deepEqual(await getInternalPickup(pool, context, order.id), first.pickup);
    assert.deepEqual((await collectInternalOrder(pool, { ...context, actorId: randomUUID() }, order.id, randomUUID())).pickup, first.pickup);
    assert.equal(await pickupCount(order.id), 1);
  });
  test("organização/evento/balcão incorretos não consultam nem retiram; código público não é credencial", async () => {
    const order = await create(); await makeEligible(order.id);
    for (const changed of [{ organizationId: otherOrg, eventId: foreignEvent, counterId: counterOtherOrg }, { eventId: otherEvent, counterId: counterOtherEvent }, { counterId: otherCounter }]) {
      const denied = { ...context, ...changed };
      await assert.rejects(getInternalOrder(pool, denied, order.id), { code: "NOT_FOUND" });
      await assert.rejects(collectInternalOrder(pool, denied, order.id, randomUUID()), { code: "NOT_FOUND" });
    }
    await assert.rejects(getInternalOrder(pool, context, order.publicCode), { code: "INPUT" });
    await assert.rejects(createInternalOrder(pool, { ...context, organizationId: otherOrg }, { creationKey: randomUUID(), items: [{ productId: water, quantity: 1 }] }), { code: "CONTEXT" });
    assert.equal(await pickupCount(order.id), 0);
  });
  test("restrições do banco negam contexto misturado, total incoerente e retirada parcial/inconsistente", async () => {
    const order = await create();
    await assert.rejects(pool.query("INSERT INTO nopique.counters VALUES($1,$2,$3,'Inválido')", [randomUUID(), event, otherOrg]), { code: "23503" });
    await assert.rejects(pool.query("UPDATE nopique.order_items SET quantity=0 WHERE order_id=$1", [order.id]), { code: "23514" });
    await assert.rejects(pool.query("UPDATE nopique.orders SET total_cents=1 WHERE id=$1", [order.id]), { code: "23514" });
    await assert.rejects(pool.query("INSERT INTO nopique.pickups VALUES($1,$2,$3,$4,$5,$6,clock_timestamp())", [order.id, counter, event, org, randomUUID(), context.actorId]), { code: "23514" });
    await makeEligible(order.id);
    await assert.rejects(pool.query("UPDATE nopique.orders SET service_status='collected' WHERE id=$1", [order.id]), { code: "23514" });
    await collectInternalOrder(pool, context, order.id, randomUUID());
    await assert.rejects(pool.query("INSERT INTO nopique.pickups VALUES($1,$2,$3,$4,$5,$6,clock_timestamp())", [order.id, counter, event, org, randomUUID(), context.actorId]), { code: "23505" });
    assert.equal(await pickupCount(order.id), 1);
  });
  test("chave de retirada reutilizada em outro pedido faz rollback da atualização", async () => {
    const a = await create(), b = await create(); await makeEligible(a.id); await makeEligible(b.id);
    const key = randomUUID(); await collectInternalOrder(pool, context, a.id, key);
    await assert.rejects(collectInternalOrder(pool, context, b.id, key), { code: "23505" });
    assert.equal((await getInternalOrder(pool, context, b.id)).serviceStatus, "available");
    assert.equal(await pickupCount(b.id), 0);
  });
  test("guardas recusam alvo de desenvolvimento e limpeza sem opt-in", async () => {
    const previousUrl = process.env.TEST_DATABASE_URL;
    const previousFlag = process.env.NOPIQUE_ALLOW_TEST_CLEANUP;
    try {
      process.env.TEST_DATABASE_URL = process.env.DATABASE_URL;
      assert.throws(() => databasePool("test"), { code: "DB_TARGET" });
      process.env.TEST_DATABASE_URL = previousUrl;
      process.env.NOPIQUE_ALLOW_TEST_CLEANUP = "0";
      await assert.rejects(assertTestDatabase(pool), { code: "TEST_GUARD" });
    } finally {
      process.env.TEST_DATABASE_URL = previousUrl;
      process.env.NOPIQUE_ALLOW_TEST_CLEANUP = previousFlag;
    }
  });
  test("pausa e indisponibilidade não apagam ou bloqueiam retirada de pedido já elegível", async () => {
    const order = await create(); await makeEligible(order.id);
    try {
      await pool.query("UPDATE nopique.events SET is_open=false WHERE id=$1", [event]);
      await pool.query("UPDATE nopique.products SET is_available=false WHERE id=$1", [water]);
      const result = await collectInternalOrder(pool, context, order.id, randomUUID());
      assert.equal(result.newlyRecorded, true);
      assert.equal((await getInternalOrder(pool, context, order.id)).totalCents, 1700);
    } finally {
      await pool.query("UPDATE nopique.events SET is_open=true WHERE id=$1", [event]);
      await pool.query("UPDATE nopique.products SET is_available=true WHERE id=$1", [water]);
    }
  });
});
