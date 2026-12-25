import "server-only";
import assert from "node:assert/strict";
import { before, after, describe, test } from "node:test";
import type { Pool } from "pg";
import { randomUUID } from "node:crypto";
import { assertTestDatabase, databasePool } from "../../server/database";
import { migrateDatabase } from "../../server/migrations";
import { organizerCatalog, updateCatalog, parseOperation, publicCatalog } from "../../server/operations-catalog";
import { operationBody, operationError } from "../../server/operations-http";
import { staffFixture } from "./staff-fixtures";

describe("catálogo operacional — PostgreSQL real e autorização", { concurrency: false }, () => {
  let pool: Pool, f: Awaited<ReturnType<typeof staffFixture>>, headers: Headers;
  const fields = { name: "Água de teste", description: "500 ml", priceCents: 500, isAvailable: true, alcoholic: false, stockTotal: 10 };
  const create = () => updateCatalog(pool, f.auth, headers, { action: "createProduct", scope: f.scope, ...fields });
  before(async () => {
    pool = databasePool("test"); await assertTestDatabase(pool); await migrateDatabase(pool); f = await staffFixture(pool);
    const response = await f.auth.api.signInEmail({ body: { email: f.email, password: f.password }, asResponse: true });
    assert.equal(response.status, 200);
    headers = new Headers({ cookie: response.headers.getSetCookie().map(v => v.split(";")[0]).join("; ") });
  });
  after(async () => { try { await f?.cleanup(); } finally { await pool?.end(); } });
  test("nega anônimo, atendente e contexto cruzado", async () => {
    await assert.rejects(organizerCatalog(pool, f.auth, new Headers(), f.scope), { code: "UNAUTHENTICATED" });
    await assert.rejects(create(), { code: "FORBIDDEN" });
    await pool.query("UPDATE nopique.staff_memberships SET role='organizer' WHERE id=$1", [f.membershipId]);
    await assert.rejects(organizerCatalog(pool, f.auth, headers, f.otherScopes[0]), { code: "FORBIDDEN" });
  });
  test("criação e atualização persistem preço em centavos e incrementam versão", async () => {
    const initial = await create(); const product = initial.products[0];
    assert.equal(product.priceCents, 500); assert.equal(product.stockTotal, 10); assert.equal(product.stockReserved, 0);
    const next = await updateCatalog(pool, f.auth, headers, { action: "product", scope: f.scope, productId: product.id, version: product.version, ...fields, name: "Água atualizada", priceCents: 625 });
    assert.equal(next.products[0].name, "Água atualizada"); assert.equal(next.products[0].priceCents, 625); assert.equal(next.products[0].version, product.version + 1);
  });
  test("atualizações concorrentes da mesma versão têm um único vencedor", async () => {
    const product = (await organizerCatalog(pool, f.auth, headers, f.scope)).products[0];
    const update = (name: string) => updateCatalog(pool, f.auth, headers, { action: "product", scope: f.scope, productId: product.id, version: product.version, ...fields, name });
    const results = await Promise.allSettled([update("Nome A"), update("Nome B")]);
    assert.equal(results.filter(r => r.status === "fulfilled").length, 1);
    const failed = results.find(r => r.status === "rejected") as PromiseRejectedResult;
    assert.equal(failed.reason.code, "VERSION_CONFLICT");
  });
  test("não reduz estoque abaixo das reservas e banco também impõe a restrição", async () => {
    const p = (await organizerCatalog(pool, f.auth, headers, f.scope)).products[0];
    await pool.query("UPDATE nopique.product_inventory SET reserved=4 WHERE product_id=$1", [p.id]);
    await assert.rejects(updateCatalog(pool, f.auth, headers, { action: "product", scope: f.scope, productId: p.id, version: p.version, ...fields, stockTotal: 3 }), { code: "STOCK_CONFLICT" });
    await assert.rejects(pool.query("UPDATE nopique.product_inventory SET total=2 WHERE product_id=$1", [p.id]), { code: "23514" });
    await pool.query("UPDATE nopique.product_inventory SET reserved=0 WHERE product_id=$1", [p.id]);
  });
  test("pausa e balcão são persistidos e alteração obsoleta é rejeitada", async () => {
    const event = (await organizerCatalog(pool, f.auth, headers, f.scope)).event;
    const operation = { action: "event", scope: f.scope, version: event.version, name: "Evento revisado", counterName: "Balcão do palco", counterLocation: "À direita", isOpen: false };
    const saved = await updateCatalog(pool, f.auth, headers, operation);
    assert.equal(saved.event.isOpen, false); assert.equal(saved.event.counterLocation, "À direita");
    await assert.rejects(updateCatalog(pool, f.auth, headers, operation), { code: "VERSION_CONFLICT" });
  });
  test("validação recusa preço fracionário, negativos, desconhecidos e produto de outro evento", async () => {
    for (const invalid of [{ priceCents: 2.5 }, { stockTotal: -1 }, { priceCents: "500" }, { name: "" }, { role: "organizer" }, { isAvailable: "true" }]) assert.throws(() => parseOperation({ action: "createProduct", scope: f.scope, ...fields, ...invalid }), { code: "INPUT" });
    await assert.rejects(updateCatalog(pool, f.auth, headers, { action: "product", scope: f.scope, productId: randomUUID(), version: 1, ...fields }), { code: "NOT_FOUND" });
    await assert.rejects(publicCatalog(pool, "outro-evento"), { code: "NOT_FOUND" });
  });
  test("origem, formato e tamanho limitam a entrada HTTP sem expor erros internos", async () => {
    const req = (origin: string, body = "{}", type = "application/json") => new Request(`${f.origin}/api/equipe/operacao`, { method: "PATCH", headers: { origin, "content-type": type }, body });
    await assert.rejects(operationBody(req("https://externo.example"), f.origin), { code: "FORBIDDEN" });
    await assert.rejects(operationBody(req(f.origin, "{}", "text/plain"), f.origin), { code: "FORBIDDEN" });
    await assert.rejects(operationBody(req(f.origin, "x".repeat(9000)), f.origin), { code: "BODY_LIMIT" });
    await assert.rejects(operationBody(req(f.origin, "inválido"), f.origin), { code: "INPUT" });
    const response = operationError(new Error("segredo não deve sair")); assert.equal(response.status, 503); assert.doesNotMatch(await response.text(), /segredo/);
  });
  test("revogação impede leitura e mutação mesmo com cookie válido", async () => {
    await pool.query("UPDATE nopique.staff_memberships SET revoked_at=clock_timestamp() WHERE id=$1", [f.membershipId]);
    await assert.rejects(organizerCatalog(pool, f.auth, headers, f.scope), { code: "FORBIDDEN" });
    await assert.rejects(create(), { code: "FORBIDDEN" });
  });
});
