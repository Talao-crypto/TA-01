import "server-only";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { before, after, describe, test } from "node:test";
import type { Pool } from "pg";
import { databasePool, assertTestDatabase } from "../../server/database";
import { migrateDatabase } from "../../server/migrations";
import { ensureBuyerSession, createCheckoutReservation } from "../../server/checkout-reservations";
import { organizerReservations } from "../../server/operations-reservations";
import { staffFixture } from "./staff-fixtures";

describe("visão autorizada de reservas — PostgreSQL real", { concurrency: false }, () => {
  let pool: Pool, f: Awaited<ReturnType<typeof staffFixture>>, headers: Headers, buyerId: string, orderId: string;
  const productId = randomUUID();
  before(async () => {
    pool = databasePool("test"); await assertTestDatabase(pool); await migrateDatabase(pool); f = await staffFixture(pool);
    const response = await f.auth.api.signInEmail({ body: { email: f.email, password: f.password }, asResponse: true }); assert.equal(response.status, 200);
    headers = new Headers({ cookie: response.headers.getSetCookie().map(value => value.split(";")[0]).join("; ") });
    await pool.query("INSERT INTO nopique.products(id,event_id,organization_id,name,price_cents) VALUES($1,$2,$3,'Água do snapshot',500)", [productId, f.scope.eventId, f.scope.organizationId]);
    await pool.query("INSERT INTO nopique.product_inventory(product_id,event_id,organization_id,total) VALUES($1,$2,$3,20)", [productId, f.scope.eventId, f.scope.organizationId]);
    const buyer = await ensureBuyerSession(pool); buyerId = buyer.buyerId;
    const order = await createCheckoutReservation(pool, buyerId, f.scope, { creationKey: randomUUID(), items: [{ productId, quantity: 2, expectedUnitPriceCents: 500, expectedVersion: 1 }] }); orderId = order.id;
  });
  after(async () => { try { if (f) { await pool.query("DELETE FROM nopique.checkout_orders WHERE organization_id=$1", [f.scope.organizationId]); await f.cleanup(); } if (buyerId) await pool.query("DELETE FROM nopique.buyer_sessions WHERE id=$1", [buyerId]); } finally { await pool?.end(); } });
  test("somente organizador vinculado consulta; anônimo/atendente/contexto cruzado são negados", async () => {
    await assert.rejects(organizerReservations(pool, f.auth, new Headers(), f.scope), { code: "UNAUTHENTICATED" });
    await assert.rejects(organizerReservations(pool, f.auth, headers, f.scope), { code: "FORBIDDEN" });
    await pool.query("UPDATE nopique.staff_memberships SET role='organizer' WHERE id=$1", [f.membershipId]);
    await assert.rejects(organizerReservations(pool, f.auth, headers, f.otherScopes[0]), { code: "FORBIDDEN" });
    await assert.rejects(organizerReservations(pool, f.auth, headers, f.otherScopes[2]), { code: "FORBIDDEN" });
  });
  test("DTO conserva snapshot e omite identificadores privados e tentativas", async () => {
    await pool.query("UPDATE nopique.products SET name='Nome novo',price_cents=999 WHERE id=$1", [productId]);
    const data = await organizerReservations(pool, f.auth, headers, f.scope);
    assert.equal(data.orders.length, 1); assert.equal(data.orders[0].id, orderId);
    assert.deepEqual(data.orders[0].items, [{ name: "Água do snapshot", quantity: 2, lineTotalCents: 1000 }]);
    assert.deepEqual(data.summary, { reservedCount: 1, expiredCount: 0, reservedTotalCents: 1000 });
    assert.deepEqual(Object.keys(data.orders[0]).sort(), ["id", "code", "status", "totalCents", "createdAt", "expiresAt", "items"].sort());
    assert.doesNotMatch(JSON.stringify(data), /buyerId|buyer_id|token|creationKey|creation_key|request_hash/);
  });
  test("expiração usa relógio do banco sem liberar estoque em leitura e revogação bloqueia cookie", async () => {
    await pool.query("UPDATE nopique.checkout_orders SET created_at=clock_timestamp()-interval '20 minutes',expires_at=clock_timestamp()-interval '1 minute' WHERE id=$1", [orderId]);
    const before = (await pool.query("SELECT reserved FROM nopique.product_inventory WHERE product_id=$1", [productId])).rows[0].reserved;
    const data = await organizerReservations(pool, f.auth, headers, f.scope);
    assert.equal(data.orders[0].status, "expired"); assert.deepEqual(data.summary, { reservedCount: 0, expiredCount: 1, reservedTotalCents: 0 });
    assert.equal((await pool.query("SELECT reserved FROM nopique.product_inventory WHERE product_id=$1", [productId])).rows[0].reserved, before);
    assert.equal((await pool.query("SELECT status FROM nopique.checkout_orders WHERE id=$1", [orderId])).rows[0].status, "reserved");
    await pool.query("UPDATE nopique.staff_memberships SET revoked_at=clock_timestamp() WHERE id=$1", [f.membershipId]);
    await assert.rejects(organizerReservations(pool, f.auth, headers, f.scope), { code: "FORBIDDEN" });
  });
});
