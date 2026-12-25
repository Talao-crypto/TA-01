import { expect, test, type Page } from "@playwright/test";
import { CART_STORAGE_KEY } from "../../lib/cart";
import { DEMO_ORDERS_KEY } from "../../lib/demo-orders";

const menu = "/f/festa-do-campus";
const buyer = `${menu}/pedido`;
const counter = "/balcao/festa-do-campus";

async function createOrder(page: Page, doubleClick = false) {
  await page.goto(menu);
  await page.getByRole("button", { name: "Adicionar Água mineral ao carrinho", exact: true }).click();
  await page.getByRole("button", { name: "Aumentar Água mineral no cardápio", exact: true }).click();
  await page.getByRole("button", { name: "Adicionar Refrigerante ao carrinho", exact: true }).click();
  await page.getByRole("button", { name: "Adicionar Cerveja ao carrinho", exact: true }).click();
  await page.getByRole("button", { name: "Revisar pedido", exact: true }).click();
  const create = page.getByRole("button", { name: "Continuar para pagamento simulado", exact: true });
  if (doubleClick) await create.evaluate((button) => { (button as HTMLButtonElement).click(); (button as HTMLButtonElement).click(); });
  else await create.click();
  await expect(page).toHaveURL(/\/pedido\/DEMO-[A-F0-9]{8}$/);
  const code = await page.getByTestId("demo-order-code").innerText();
  expect(code).toMatch(/^DEMO-[A-F0-9]{8}$/);
  return code;
}

test("pedido ao balcão sincroniza entre abas e bloqueia retirada repetida", async ({ page, context }, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  const bar = await context.newPage();
  bar.on("pageerror", (error) => errors.push(error.message));
  await bar.emulateMedia({ reducedMotion: "reduce" });
  if (testInfo.project.name === "mobile") {
    await page.setViewportSize({ width: 320, height: 740 });
    await bar.setViewportSize({ width: 320, height: 740 });
  }
  await bar.goto(counter);
  await expect(bar.getByRole("heading", { name: "O balcão está pronto para o teste." })).toBeVisible();
  const code = await createOrder(page, true);
  await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).orders.length, DEMO_ORDERS_KEY)).toBe(1);
  expect(await page.evaluate((key) => localStorage.getItem(key), CART_STORAGE_KEY)).toBe("{}");
  await expect(page.getByText("Aguardando pagamento simulado", { exact: true }).first()).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("demo-order-code")).toHaveText(code);
  const listedOrder = bar.getByRole("button", { name: `Conferir ${code}`, exact: true });
  await expect(listedOrder).toContainText("Aguardando pagamento simulado");
  await listedOrder.click();
  await expect(bar.getByRole("button", { name: "Retirada simulada bloqueada", exact: true })).toBeDisabled();
  await expect(bar.getByText("2 × Água mineral", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Confirmar pagamento simulado", exact: true }).click();
  await expect(listedOrder).toContainText("Disponível para retirada simulada");
  await page.screenshot({ path: testInfo.outputPath("comprador-disponivel.png"), fullPage: true, scale: "css" });
  await bar.screenshot({ path: testInfo.outputPath("balcao-conferencia.png"), fullPage: true, scale: "css" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await bar.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await bar.getByRole("button", { name: "Revisar retirada integral", exact: true }).click();
  const dialog = bar.getByRole("dialog");
  await expect(dialog.getByText("2 × Água mineral", { exact: true })).toBeVisible();
  const confirm = dialog.getByRole("button", { name: "Confirmar retirada simulada", exact: true });
  await expect(confirm).toBeDisabled();
  await dialog.getByRole("checkbox", { name: "Conferi todos os itens e quantidades deste pedido.", exact: true }).check();
  await bar.screenshot({ path: testInfo.outputPath("balcao-confirmacao.png"), scale: "css" });
  await confirm.click();
  await expect(page.getByText("Retirada simulada concluída", { exact: true }).first()).toBeVisible();
  await expect(bar.getByRole("button", { name: "Retirada já simulada", exact: true })).toBeDisabled();
  const collectedAt = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).orders[0].collectedAt, DEMO_ORDERS_KEY);
  await bar.reload();
  await bar.getByRole("button", { name: `Conferir ${code}`, exact: true }).click();
  await expect(bar.getByText(/Este pedido já teve a retirada simulada concluída em/)).toBeVisible();
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).orders[0].collectedAt, DEMO_ORDERS_KEY)).toBe(collectedAt);
  await page.reload();
  await expect(page.getByText("Retirada simulada concluída", { exact: true }).first()).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("comprador-concluido.png"), fullPage: true, scale: "css" });
  await page.getByText("Reiniciar pedidos da demonstração", { exact: true }).click();
  await page.getByRole("button", { name: "Reiniciar pedidos DEMO", exact: true }).click();
  await page.getByRole("button", { name: "Apagar pedidos DEMO", exact: true }).click();
  await expect(bar.getByRole("heading", { name: "O balcão está pronto para o teste.", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
  await bar.close();
});

test("novo carrinho não altera snapshot e nova compra preserva histórico", async ({ page }) => {
  const first = await createOrder(page);
  await page.getByRole("link", { name: "Montar novo pedido", exact: true }).click();
  await expect(page.getByTestId("cart-total")).toHaveText(/0,00/);
  await page.getByRole("button", { name: "Adicionar Água mineral ao carrinho", exact: true }).click();
  await page.getByText("Ferramentas da demonstração", { exact: true }).click();
  await page.getByText("Controles da demonstração", { exact: false }).click();
  await page.getByRole("checkbox", { name: "Pausar novos pedidos simulados", exact: true }).check();
  await expect(page.getByRole("button", { name: "Revisar pedido", exact: true })).toBeDisabled();
  await page.getByRole("link", { name: "Acompanhar pedido", exact: true }).click();
  await expect(page.getByText("2 × Água mineral", { exact: true })).toBeVisible();
  await expect(page.getByText(/27,00/).first()).toBeVisible();
  await page.getByRole("button", { name: "Confirmar pagamento simulado", exact: true }).click();
  await page.getByRole("link", { name: "Montar novo pedido", exact: true }).click();
  await expect(page.getByTestId("cart-total")).toHaveText(/5,00/);
  await page.getByRole("button", { name: "Revisar pedido", exact: true }).click();
  await page.getByRole("button", { name: "Continuar para pagamento simulado", exact: true }).click();
  await expect(page).toHaveURL(/\/pedido\/DEMO-[A-F0-9]{8}$/);
  await expect(page.getByTestId("demo-order-code")).not.toHaveText(first);
  await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).orders.length, DEMO_ORDERS_KEY)).toBe(2);
  await page.goto(`${buyer}/${first}`);
  await expect(page.getByText("2 × Água mineral", { exact: true })).toBeVisible();
  await expect(page.getByText("Disponível para retirada simulada", { exact: true }).first()).toBeVisible();
});

test("dados inválidos exigem reinício seletivo e código inexistente é claro", async ({ page, context }) => {
  await page.addInitScript(({ ordersKey, cartKey }) => { localStorage.setItem(ordersKey, "inválido"); localStorage.setItem(cartKey, '{"agua":1}'); localStorage.setItem("outro-projeto", "preservar"); }, { ordersKey: DEMO_ORDERS_KEY, cartKey: CART_STORAGE_KEY });
  await page.goto(buyer);
  await expect(page.getByRole("alert").filter({ hasText: "Os pedidos locais estão inválidos" })).toContainText("Nada foi apagado");
  await page.getByText("Reiniciar pedidos da demonstração", { exact: true }).click();
  await page.getByRole("button", { name: "Reiniciar pedidos DEMO", exact: true }).click();
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  expect(await page.evaluate((key) => localStorage.getItem(key), DEMO_ORDERS_KEY)).toBe("inválido");
  await page.getByRole("button", { name: "Reiniciar pedidos DEMO", exact: true }).click();
  await page.getByRole("button", { name: "Apagar pedidos DEMO", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Seu próximo pedido começa aqui.", exact: true })).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), CART_STORAGE_KEY)).toBe('{"agua":1}');
  expect(await page.evaluate(() => localStorage.getItem("outro-projeto"))).toBe("preservar");
  const bar = await context.newPage();
  await bar.goto(counter);
  await bar.getByLabel("Buscar pedido DEMO", { exact: true }).fill("demo-00000000");
  await bar.getByRole("button", { name: "Buscar pedido", exact: true }).click();
  await expect(bar.getByRole("heading", { name: "Pedido DEMO não encontrado", exact: true })).toBeVisible();
  await bar.close();
});

test("armazenamento bloqueado mantém carrinho e não cria pedido", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new DOMException("Bloqueado", "SecurityError"); } }));
  await page.goto(menu);
  await page.getByRole("button", { name: "Adicionar Água mineral ao carrinho", exact: true }).click();
  await page.getByRole("button", { name: "Revisar pedido", exact: true }).click();
  await expect(page.getByRole("button", { name: "Continuar para pagamento simulado", exact: true })).toBeDisabled();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("Não foi possível acessar os pedidos");
  await expect(page.getByRole("link", { name: "Abrir pedidos para resolver" })).toBeVisible();
  await page.getByRole("button", { name: "Editar carrinho", exact: true }).click();
  await expect(page.getByTestId("cart-total")).toHaveText(/5,00/);
  await expect(page).toHaveURL(/\/festa-do-campus$/);
});

test("falha ao gravar pedidos preserva carrinho e código ausente não libera ação", async ({ page }) => {
  await page.addInitScript((ordersKey) => { const original = Storage.prototype.setItem; Storage.prototype.setItem = function (key, value) { if (key === ordersKey) throw new DOMException("Sem espaço", "QuotaExceededError"); original.call(this, key, value); }; }, DEMO_ORDERS_KEY);
  await page.goto(menu);
  await page.getByRole("button", { name: "Adicionar Água mineral ao carrinho", exact: true }).click();
  await page.getByRole("button", { name: "Revisar pedido", exact: true }).click();
  await page.getByRole("button", { name: "Continuar para pagamento simulado", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("Seu carrinho foi mantido");
  expect(await page.evaluate((key) => localStorage.getItem(key), CART_STORAGE_KEY)).toBe('{"agua":1}');
  expect(await page.evaluate((key) => localStorage.getItem(key), DEMO_ORDERS_KEY)).toBeNull();
  await page.goto(`${buyer}/DEMO-00000000`);
  await expect(page.getByRole("heading", { name: "Pedido DEMO não encontrado", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Confirmar pagamento simulado", exact: true })).toHaveCount(0);
});
