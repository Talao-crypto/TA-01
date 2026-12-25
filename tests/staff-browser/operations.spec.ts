import { expect, test, type Page } from "@playwright/test";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import path from "node:path";
import type { Pool } from "pg";
import type { staffFixture } from "../integration/staff-fixtures";

const localRequire = createRequire(path.join(process.cwd(), "tests/staff-browser/operations.spec.ts"));
const { databasePool, assertTestDatabase } = localRequire("../../.server-build/server/database.js");
const { staffEnvironment } = localRequire("../../.server-build/server/staff-runtime.js");
const { staffFixture: createFixture } = localRequire("../../.server-build/tests/integration/staff-fixtures.js");
let pool: Pool, fixture: Awaited<ReturnType<typeof staffFixture>>, productId: string;
const origin = "http://127.0.0.1:3101";

test.beforeEach(async () => {
  pool = databasePool("test"); await assertTestDatabase(pool);
  fixture = await createFixture(pool, origin, staffEnvironment().secret);
  await fixture.resetThrottle();
  await pool.query("UPDATE nopique.staff_memberships SET role='organizer' WHERE id=$1", [fixture.membershipId]);
  productId = randomUUID();
  await pool.query("INSERT INTO nopique.products(id,event_id,organization_id,name,price_cents,description) VALUES($1,$2,$3,'Água de teste',500,'500 ml')", [productId, fixture.scope.eventId, fixture.scope.organizationId]);
  await pool.query("INSERT INTO nopique.product_inventory(product_id,event_id,organization_id,total) VALUES($1,$2,$3,10)", [productId, fixture.scope.eventId, fixture.scope.organizationId]);
});
test.afterEach(async () => { try { if (fixture) { await fixture.resetThrottle(); await fixture.cleanup(); } } finally { await pool?.end(); } });

async function enter(page: Page) {
  await page.goto("/equipe/login");
  await page.getByLabel("E-mail da equipe").fill(fixture.email);
  await page.getByLabel("Senha", { exact: true }).fill(fixture.password);
  await page.getByRole("button", { name: "Entrar na área da equipe" }).click();
  await expect(page).toHaveURL(/\/equipe$/);
  await page.goto("/equipe/operacao");
}
function productCard(page: Page) { return page.locator(".ops-product").filter({ has: page.getByRole("heading", { name: "Água de teste", exact: true }) }); }

test("organizador edita produto/preço/estoque, cria produto e pausa evento com persistência", async ({ page }, info) => {
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" }); await enter(page);
  await expect(page.getByRole("heading", { name: "Central da operação", exact: true })).toBeVisible();
  const product = productCard(page);
  await product.getByText("Editar Água de teste", { exact: true }).click();
  await product.getByLabel("Preço em reais").fill("10,07");
  await product.getByLabel("Estoque total").fill("12");
  await product.getByRole("button", { name: "Salvar Água de teste", exact: true }).click();
  await expect(page.locator(".ops-feedback").getByRole("status")).toContainText("Produto atualizado no servidor");
  expect((await pool.query("SELECT price_cents FROM nopique.products WHERE id=$1", [productId])).rows[0].price_cents).toBe(1007);
  await page.reload(); await expect(product).toContainText("10,07");
  await page.getByLabel("Aceitar novos pedidos", { exact: false }).uncheck();
  await page.getByRole("button", { name: "Salvar evento e balcão" }).click();
  await expect(page.locator(".ops-feedback").getByRole("status")).toContainText("Evento e balcão atualizados");
  expect((await pool.query("SELECT is_open FROM nopique.events WHERE id=$1", [fixture.scope.eventId])).rows[0].is_open).toBe(false);
  const create = page.locator(".ops-create"); await create.getByText("＋ Adicionar produto ao cardápio", { exact: true }).click();
  await create.getByLabel("Nome do produto", { exact: true }).fill("Refrigerante fictício");
  await create.getByLabel("Preço em reais").fill("7,50");
  await create.getByLabel("Estoque total").fill("8");
  await create.getByRole("button", { name: "Criar produto", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Refrigerante fictício", exact: true })).toBeVisible();
  expect((await pool.query("SELECT count(*)::int AS count FROM nopique.products WHERE event_id=$1", [fixture.scope.eventId])).rows[0].count).toBe(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: `docs/previews/nopique-operacao-${info.project.name}-v1.png`, fullPage: true, animations: "disabled" });
  expect(errors).toEqual([]);
});

test("conflito de versão preserva campos e recarga explícita recupera valor do servidor", async ({ page }) => {
  await enter(page); const product = productCard(page);
  await product.getByText("Editar Água de teste", { exact: true }).click();
  await product.getByLabel("Preço em reais").fill("11,80");
  const concurrent = await page.request.patch("/api/equipe/operacao", { headers: { origin }, data: { scope: fixture.scope, action: "product", productId, version: 1, name: "Água de teste", description: "500 ml", priceCents: 650, stockTotal: 10, isAvailable: true, alcoholic: false } });
  expect(concurrent.status()).toBe(200);
  await product.getByRole("button", { name: "Salvar Água de teste", exact: true }).click();
  await expect(page.locator(".ops-feedback").getByRole("alert")).toContainText("As alterações do formulário foram mantidas");
  await expect(product.getByLabel("Preço em reais")).toHaveValue("11,80");
  expect((await pool.query("SELECT price_cents FROM nopique.products WHERE id=$1", [productId])).rows[0].price_cents).toBe(650);
  await page.getByRole("button", { name: "Recarregar dados do servidor", exact: true }).click();
  await expect(product).toContainText("6,50");
  await product.getByText("Editar Água de teste", { exact: true }).click();
  await expect(product.getByLabel("Preço em reais")).toHaveValue("6,50");
});

test("atendente não recebe painel de gestão nem acesso à API do organizador", async ({ page }) => {
  await pool.query("UPDATE nopique.staff_memberships SET role='attendant' WHERE id=$1", [fixture.membershipId]);
  await enter(page);
  await expect(page.getByRole("heading", { name: "Gestão reservada ao organizador", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Salvar evento e balcão" })).toHaveCount(0);
  const response = await page.request.get(`/api/equipe/operacao?${new URLSearchParams(fixture.scope)}`);
  expect(response.status()).toBe(403);
});

test("salvar um produto preserva rascunho e versão-base de outro até recarga explícita", async ({ page }) => {
  const secondId = randomUUID();
  await pool.query("INSERT INTO nopique.products(id,event_id,organization_id,name,price_cents) VALUES($1,$2,$3,'Refrigerante de teste',700)", [secondId, fixture.scope.eventId, fixture.scope.organizationId]);
  await pool.query("INSERT INTO nopique.product_inventory(product_id,event_id,organization_id,total) VALUES($1,$2,$3,10)", [secondId, fixture.scope.eventId, fixture.scope.organizationId]);
  await enter(page);
  const first = productCard(page);
  const second = page.locator(".ops-product").filter({ has: page.getByRole("heading", { name: "Refrigerante de teste", exact: true }) });
  await first.getByText("Editar Água de teste", { exact: true }).click();
  await first.getByLabel("Preço em reais").fill("11,80");
  await second.getByText("Editar Refrigerante de teste", { exact: true }).click();
  await second.getByLabel("Preço em reais").fill("8,90");
  const concurrent = await page.request.patch("/api/equipe/operacao", { headers: { origin }, data: { scope: fixture.scope, action: "product", productId: secondId, version: 1, name: "Refrigerante de teste", description: "", priceCents: 750, stockTotal: 10, isAvailable: true, alcoholic: false } });
  expect(concurrent.status()).toBe(200);
  await first.getByRole("button", { name: "Salvar Água de teste", exact: true }).click();
  await expect(page.locator(".ops-feedback").getByRole("status")).toContainText("Produto atualizado");
  await expect(page.locator(".ops-feedback")).toBeFocused();
  await expect(second.getByLabel("Preço em reais")).toHaveValue("8,90");
  expect((await pool.query("SELECT price_cents FROM nopique.products WHERE id=$1", [productId])).rows[0].price_cents).toBe(1180);
  await second.getByRole("button", { name: "Salvar Refrigerante de teste", exact: true }).click();
  await expect(page.locator(".ops-feedback").getByRole("alert")).toContainText("O produto mudou em outra tela");
  await expect(second.getByLabel("Preço em reais")).toHaveValue("8,90");
  expect((await pool.query("SELECT price_cents FROM nopique.products WHERE id=$1", [secondId])).rows[0].price_cents).toBe(750);
  await page.getByRole("button", { name: "Recarregar dados do servidor", exact: true }).click();
  await expect(second).toContainText("7,50");
  await second.getByText("Editar Refrigerante de teste", { exact: true }).click();
  await expect(second.getByLabel("Preço em reais")).toHaveValue("7,50");
});
