import { expect, test } from "@playwright/test";
import { CART_STORAGE_KEY } from "../../lib/cart";

test("monta, persiste, simula e esvazia o pedido", async ({ page }, testInfo) => {
  const runtimeErrors: string[] = [];
  page.on("pageerror", (error) => runtimeErrors.push(error.message));
  await page.goto("/f/festa-do-campus");
  const simulate = page.getByRole("button", { name: "Simular pedido", exact: true });
  await expect(simulate).toBeDisabled();
  await expect(page.getByText("Demonstração — sem cobrança real", { exact: true }).first()).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("cardapio-vazio.png"), fullPage: true, scale: "css" });
  await page.getByRole("button", { name: "Adicionar Água mineral ao pedido", exact: true }).click();
  await page.getByRole("button", { name: "Aumentar Água mineral no cardápio", exact: true }).click();
  await page.getByRole("button", { name: "Adicionar Refrigerante ao pedido", exact: true }).click();
  await page.getByRole("button", { name: "Adicionar Cerveja ao pedido", exact: true }).click();
  await expect(page.getByTestId("cart-total")).toHaveText(/27,00/);
  await expect(page.getByLabel("4 itens no pedido", { exact: true })).toBeVisible();
  // Espera a gravação antes de recarregar, sem usar um atraso arbitrário.
  await expect.poll(() => page.evaluate((key) => localStorage.getItem(key), CART_STORAGE_KEY)).toBe('{"agua":2,"refrigerante":1,"cerveja":1}');
  await page.reload();
  await expect(page.getByTestId("cart-total")).toHaveText(/27,00/);
  if (testInfo.project.name === "mobile") {
    await page.getByRole("link", { name: /Ver pedido/ }).click();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("pedido-montado.png"), fullPage: true, scale: "css" });
  await simulate.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("2 × Água mineral", { exact: true })).toBeVisible();
  await expect(dialog.getByText("Este resumo é fictício e não permite retirada no balcão.", { exact: true })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("simulacao.png"), fullPage: true, scale: "css" });
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(simulate).toBeFocused();
  await page.getByRole("button", { name: "Remover Água mineral do pedido", exact: true }).click();
  await expect(page.getByTestId("cart-total")).toHaveText(/17,00/);
  await page.getByRole("button", { name: "Diminuir Refrigerante no resumo", exact: true }).click();
  await expect(page.getByTestId("cart-total")).toHaveText(/10,00/);
  await page.getByRole("button", { name: "Remover Cerveja do pedido", exact: true }).click();
  await expect(page.getByTestId("cart-total")).toHaveText(/0,00/);
  await expect(simulate).toBeDisabled();
  if (testInfo.project.name === "mobile") {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto("/f/festa-do-campus");
    await expect(page.getByRole("button", { name: "Adicionar Água mineral ao pedido", exact: true })).toBeEnabled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath("tela-estreita.png"), scale: "css" });
  }
  expect(runtimeErrors).toEqual([]);
});

test("limita a quantidade no cardápio e no resumo", async ({ page }) => {
  await page.goto("/f/festa-do-campus");
  await page.getByRole("button", { name: "Adicionar Água mineral ao pedido", exact: true }).click();
  const increase = page.getByRole("button", { name: "Aumentar Água mineral no cardápio", exact: true });
  for (let i = 1; i < 10; i++) await increase.click();
  await expect(increase).toBeDisabled();
  await expect(page.getByRole("button", { name: "Aumentar Água mineral no resumo", exact: true })).toBeDisabled();
  await expect(page.getByTestId("cart-total")).toHaveText(/50,00/);
});

test("tolera JSON local corrompido", async ({ page }) => {
  await page.addInitScript((key) => localStorage.setItem(key, "json inválido"), CART_STORAGE_KEY);
  await page.goto("/f/festa-do-campus");
  await expect(page.getByTestId("cart-total")).toHaveText(/0,00/);
  await page.getByRole("button", { name: "Adicionar Refrigerante ao pedido", exact: true }).click();
  await expect(page.getByTestId("cart-total")).toHaveText(/7,00/);
});

test("permite usar o carrinho com armazenamento bloqueado", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new DOMException("Bloqueado", "SecurityError"); } });
  });
  await page.goto("/f/festa-do-campus");
  await expect(page.getByRole("status").filter({ hasText: "O navegador não permitiu salvar" })).toBeVisible();
  await page.getByRole("button", { name: "Adicionar Água mineral ao pedido", exact: true }).click();
  await expect(page.getByTestId("cart-total")).toHaveText(/5,00/);
});

test("descarta produto indisponível ao restaurar carrinho antigo", async ({ page }) => {
  await page.addInitScript((key) => localStorage.setItem(key, '{"agua":2,"suco":8}'), CART_STORAGE_KEY);
  await page.goto("/f/festa-do-campus");
  await expect(page.getByRole("button", { name: "Suco de uva indisponível", exact: true })).toBeDisabled();
  await expect(page.getByTestId("cart-total")).toHaveText(/10,00/);
  await expect(page.getByLabel("2 itens no pedido", { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate((key) => localStorage.getItem(key), CART_STORAGE_KEY)).toBe('{"agua":2}');
  await page.getByRole("button", { name: "Simular pedido", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("2 × Água mineral", { exact: true })).toBeVisible();
  await expect(dialog.getByText(/Suco de uva/)).toHaveCount(0);
});

test("carrinho adulterado apenas com indisponível não permite simulação", async ({ page }) => {
  await page.addInitScript((key) => localStorage.setItem(key, '{"suco":10}'), CART_STORAGE_KEY);
  await page.goto("/f/festa-do-campus");
  await expect.poll(() => page.evaluate((key) => localStorage.getItem(key), CART_STORAGE_KEY)).toBe('{}');
  await expect(page.getByTestId("cart-total")).toHaveText(/0,00/);
  await expect(page.getByRole("button", { name: "Simular pedido", exact: true })).toBeDisabled();
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("pausa preserva carrinho, bloqueia simulação e permite retomar", async ({ page }, testInfo) => {
  await page.goto("/f/festa-do-campus");
  await page.getByRole("button", { name: "Adicionar Água mineral ao pedido", exact: true }).click();
  await page.getByRole("button", { name: "Aumentar Água mineral no cardápio", exact: true }).click();
  await expect.poll(() => page.evaluate((key) => localStorage.getItem(key), CART_STORAGE_KEY)).toBe('{"agua":2}');
  await page.getByText("Controles da demonstração", { exact: false }).click();
  const pause = page.getByRole("checkbox", { name: "Pausar novos pedidos simulados", exact: true });
  await pause.check();
  await expect(page.getByRole("status").filter({ hasText: "Novos pedidos simulados estão pausados" })).toBeVisible();
  const simulate = page.getByRole("button", { name: "Simular pedido", exact: true });
  await expect(simulate).toBeDisabled();
  await expect(page.getByTestId("cart-total")).toHaveText(/10,00/);
  expect(await page.evaluate((key) => localStorage.getItem(key), CART_STORAGE_KEY)).toBe('{"agua":2}');
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("pedidos-pausados.png"), fullPage: true, scale: "css" });
  await page.getByRole("button", { name: "Aumentar Água mineral no cardápio", exact: true }).click();
  await expect(page.getByTestId("cart-total")).toHaveText(/15,00/);
  await expect(simulate).toBeDisabled();
  await pause.uncheck();
  await expect(simulate).toBeEnabled();
  await simulate.click();
  await expect(page.getByRole("dialog").getByText("3 × Água mineral", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Voltar ao cardápio", exact: true }).click();
  await pause.check();
  await page.reload();
  await expect(page.getByTestId("cart-total")).toHaveText(/15,00/);
  await expect(simulate).toBeEnabled();
  await page.getByText("Controles da demonstração", { exact: false }).click();
  await expect(pause).not.toBeChecked();
});
