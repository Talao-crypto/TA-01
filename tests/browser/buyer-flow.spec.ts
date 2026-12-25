import { expect, test, type Page } from "@playwright/test";
import { CART_STORAGE_KEY } from "../../lib/cart";
import { DEMO_ORDERS_KEY } from "../../lib/demo-orders";

const menu = "/f/festa-do-campus";
const buyer = `${menu}/pedido`;

async function newOrder(page: Page) {
  await page.goto(menu);
  await page.getByRole("button", { name: "Adicionar Água mineral ao carrinho", exact: true }).click();
  await page.getByRole("button", { name: "Revisar pedido", exact: true }).click();
  await page.getByRole("button", { name: "Continuar para pagamento simulado", exact: true }).click();
  await expect(page.getByRole("button", { name: "Confirmar pagamento simulado", exact: true })).toBeVisible();
  return page.getByTestId("demo-order-code").innerText();
}

test("categorias preservam carrinho e navegação separa pedidos dos controles de teste", async ({ page }) => {
  await page.goto(menu);
  const nav = page.getByRole("navigation", { name: "Navegação do comprador" });
  await expect(page.getByRole("link", { name: "Área do balcão — demonstração", exact: true })).toBeHidden();
  await page.getByRole("button", { name: "Sem álcool", exact: true }).click();
  await expect(page.getByRole("button", { name: "Adicionar Cerveja ao carrinho", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Adicionar Água mineral ao carrinho", exact: true }).click();
  await page.getByRole("button", { name: "Com álcool · 18+", exact: true }).click();
  await expect(page.getByRole("button", { name: "Adicionar Água mineral ao carrinho", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Adicionar Cerveja ao carrinho", exact: true }).click();
  await expect(page.getByTestId("cart-total")).toHaveText(/15,00/);
  await page.getByRole("button", { name: "Todas", exact: true }).click();
  await expect(page.getByRole("button", { name: "Suco de uva indisponível", exact: true })).toBeDisabled();
  await expect.poll(() => page.evaluate(key => localStorage.getItem(key), CART_STORAGE_KEY)).toBe('{"agua":1,"cerveja":1}');
  await nav.getByRole("link", { name: "Meus pedidos", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Seu próximo pedido começa aqui.", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Abrir cardápio", exact: true }).click();
  await expect(page.getByTestId("cart-total")).toHaveText(/15,00/);
});

test("revisão não cria pedido, mantém ações visíveis em tela baixa e permite editar", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(menu);
  await page.getByRole("button", { name: "Adicionar Água mineral ao carrinho", exact: true }).click();
  const review = page.getByRole("button", { name: "Revisar pedido", exact: true });
  await review.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "Confira seu pedido" })).toBeFocused();
  expect(await page.evaluate(key => localStorage.getItem(key), DEMO_ORDERS_KEY)).toBeNull();
  const proceed = dialog.getByRole("button", { name: "Continuar para pagamento simulado", exact: true });
  const edit = dialog.getByRole("button", { name: "Editar carrinho", exact: true });
  for (const action of [proceed, edit]) {
    const box = await action.boundingBox();
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(568);
  }
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => !!document.activeElement?.closest("dialog"))).toBe(true);
  await dialog.locator(".review-dialog-content").evaluate(el => { el.scrollTop = el.scrollHeight; });
  await edit.click();
  await expect(review).toBeFocused();
  await page.getByRole("button", { name: "Aumentar Água mineral no carrinho", exact: true }).click();
  await review.click();
  await expect(dialog.getByRole("heading", { name: "Confira seu pedido" })).toBeInViewport();
  await expect(dialog.getByText("2 × Água mineral", { exact: true })).toBeVisible();
  await proceed.click();
  await expect(page.getByRole("button", { name: "Confirmar pagamento simulado", exact: true })).toBeVisible();
  await expect(page.locator(".buyer-payment-total")).toContainText("10,00");
  expect(await page.evaluate(key => localStorage.getItem(key), CART_STORAGE_KEY)).toBe("{}");
});

test("falha no pagamento simulado mantém pendência e repetição recupera o mesmo pedido", async ({ page }) => {
  const code = await newOrder(page);
  await page.evaluate(key => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key && sessionStorage.getItem("block-demo-transition") === "1") throw new DOMException("Sem espaço", "QuotaExceededError");
      original.call(this, name, value);
    };
    sessionStorage.setItem("block-demo-transition", "1");
  }, DEMO_ORDERS_KEY);
  const pay = page.getByRole("button", { name: "Confirmar pagamento simulado", exact: true });
  await pay.click();
  await expect(page.locator(".order-next-action").getByRole("alert")).toContainText("Não foi possível atualizar o pedido");
  await expect(page.locator(".buyer-order-identity")).toContainText("Aguardando pagamento simulado");
  await expect(page.getByRole("link", { name: "Ir ao balcão de demonstração", exact: true })).toHaveCount(0);
  await page.evaluate(() => sessionStorage.removeItem("block-demo-transition"));
  await pay.click();
  await expect(page.locator(".buyer-order-identity")).toContainText("Disponível para retirada simulada");
  await expect(page.getByTestId("demo-order-code")).toHaveText(code);
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).orders.length, DEMO_ORDERS_KEY)).toBe(1);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Próxima parada: Balcão 01", exact: true })).toBeVisible();
});

test("pedido em andamento é encontrável sem perder um novo carrinho", async ({ page }) => {
  const code = await newOrder(page);
  await page.getByRole("link", { name: "Montar novo pedido", exact: true }).click();
  await page.getByRole("button", { name: "Adicionar Refrigerante ao carrinho", exact: true }).click();
  await expect(page.locator(".active-order-note")).toContainText(code);
  await page.getByRole("link", { name: "Acompanhar pedido", exact: true }).click();
  await expect(page.getByTestId("demo-order-code")).toHaveText(code);
  await page.getByRole("button", { name: "Confirmar pagamento simulado", exact: true }).click();
  await page.getByRole("link", { name: "Montar novo pedido", exact: true }).click();
  await expect(page.locator(".active-order-note")).toContainText("Você tem um pedido para retirar");
  await expect(page.getByTestId("cart-total")).toHaveText(/7,00/);
  await page.getByRole("navigation", { name: "Navegação do comprador" }).getByRole("link", { name: /Meus pedidos/ }).click();
  await expect(page).toHaveURL(new RegExp(`${buyer}#historico$`));
  await expect(page.getByRole("heading", { name: "Meus pedidos", exact: true })).toBeVisible();
});
