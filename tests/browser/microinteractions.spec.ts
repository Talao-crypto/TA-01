import { expect, test } from "@playwright/test";
import { CART_STORAGE_KEY } from "../../lib/cart";

declare global {
  interface Window { nopiqueQuantityFeedback?: string[]; }
}

function controlGeometry(el: HTMLElement) {
  const button = el.getBoundingClientRect();
  const group = el.closest(".quantity-control")!.getBoundingClientRect();
  return { x: button.x - group.x, y: button.y - group.y, width: button.width, height: button.height, groupWidth: group.width, groupHeight: group.height };
}

test.beforeEach(async ({ page }, info) => {
  if (info.project.name === "mobile") await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    window.nopiqueQuantityFeedback = [];
    const original = Element.prototype.animate;
    Element.prototype.animate = function (this: Element, keyframes, options) {
      if (this.classList.contains("quantity-value")) window.nopiqueQuantityFeedback?.push(this.textContent ?? "");
      return original.call(this, keyframes, options);
    };
  });
});

test("limite tem explicação, feedback só acompanha mudança aplicada e alvos ficam estáveis", async ({ page }, info) => {
  await page.addInitScript(key => localStorage.setItem(key, '{"agua":9}'), CART_STORAGE_KEY);
  await page.goto("/f/festa-do-campus");
  const group = page.getByRole("group", { name: "Quantidade de Água mineral no cardápio", exact: true });
  const increase = group.getByRole("button", { name: "Aumentar Água mineral no cardápio", exact: true });
  const decrease = group.getByRole("button", { name: "Diminuir Água mineral no cardápio", exact: true });
  await expect(group.getByLabel("9 unidades", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => window.nopiqueQuantityFeedback ?? [])).toEqual([]);
  await increase.scrollIntoViewIfNeeded();
  await increase.focus();
  const before = await increase.evaluate(controlGeometry);
  expect(before.width).toBeGreaterThanOrEqual(44);
  expect(before.height).toBeGreaterThanOrEqual(44);
  await expect(increase).toBeFocused();
  expect(await increase.evaluate(el => getComputedStyle(el).outlineStyle)).not.toBe("none");
  await page.keyboard.press("Enter");
  await expect(increase).toBeDisabled();
  await expect(group.getByText("Limite", { exact: true })).toBeVisible();
  await expect(group).toHaveAccessibleDescription("Limite de 10 unidades por produto nesta demonstração.");
  await expect(page.getByRole("status").filter({ hasText: "Água mineral: 10 unidades no pedido." })).toHaveText(/Limite de 10 unidades/);
  await expect(page.getByTestId("cart-total")).toHaveText(/50,00/);
  await expect.poll(() => page.evaluate(() => window.nopiqueQuantityFeedback?.length ?? 0)).toBeGreaterThan(0);
  const applied = await page.evaluate(() => window.nopiqueQuantityFeedback ?? []);
  expect(applied.every(value => value === "10")).toBe(true);
  await increase.evaluate((el: HTMLButtonElement) => el.click()); // click nativo em desabilitado não confirma ação
  expect(await page.evaluate(() => window.nopiqueQuantityFeedback ?? [])).toEqual(applied);
  await expect(page.getByTestId("cart-total")).toHaveText(/50,00/);
  const after = await increase.evaluate(controlGeometry);
  // O reveal existente move o cartão inteiro; a quantidade não deve deslocar seus controles.
  expect(after.x).toBeCloseTo(before.x, 0);
  expect(after.y).toBeCloseTo(before.y, 0);
  expect(after.width).toBe(before.width);
  expect(after.groupWidth).toBe(before.groupWidth);
  expect(after.groupHeight).toBe(before.groupHeight);
  const remove = page.getByRole("button", { name: "Remover Água mineral do carrinho", exact: true });
  const target = await remove.boundingBox();
  expect(target!.width).toBeGreaterThanOrEqual(44);
  expect(target!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await group.locator("xpath=ancestor::article").screenshot({ path: info.outputPath("produto-limite.png"), scale: "css" });
  await page.locator("#pedido").screenshot({ path: info.outputPath("carrinho-limite.png"), scale: "css" });
  await decrease.focus(); await page.keyboard.press("Enter");
  await expect(increase).toBeEnabled();
  await expect(group.getByText("Limite", { exact: true })).toHaveCount(0);
  await page.keyboard.press("Tab"); await expect(increase).toBeFocused();
  await expect(page.getByTestId("cart-total")).toHaveText(/45,00/);
});

test("resumo abre sem atraso de ação, fecha por Escape e devolve foco", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/f/festa-do-campus");
  const unavailable = page.getByRole("button", { name: "Suco de uva indisponível", exact: true });
  await expect(unavailable).toBeDisabled();
  await expect(unavailable).toHaveText("Indisponível");
  await page.getByRole("button", { name: "Adicionar Água mineral ao carrinho", exact: true }).click();
  await page.getByRole("button", { name: "Aumentar Água mineral no cardápio", exact: true }).click();
  const simulate = page.getByRole("button", { name: "Revisar pedido", exact: true });
  await simulate.focus(); await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("2 × Água mineral", { exact: true })).toBeVisible();
  const duration = await dialog.evaluate(el => parseFloat(getComputedStyle(el).animationDuration));
  expect(duration).toBeGreaterThanOrEqual(.15);
  expect(duration).toBeLessThanOrEqual(.24);
  await dialog.screenshot({ path: info.outputPath("resumo.png"), scale: "css" });
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible(); await expect(simulate).toBeFocused();
  await page.keyboard.press("Enter"); await expect(dialog).toBeVisible();
  await page.getByRole("button", { name: "Editar carrinho", exact: true }).click();
  await expect(dialog).not.toBeVisible(); await expect(simulate).toBeFocused();
  expect(errors).toEqual([]);
});

test("movimento reduzido mantém alterações, anúncio e resumo sem animações", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/f/festa-do-campus");
  await page.getByRole("button", { name: "Adicionar Água mineral ao carrinho", exact: true }).click();
  const increase = page.getByRole("button", { name: "Aumentar Água mineral no cardápio", exact: true });
  await increase.click();
  await expect(page.getByTestId("cart-total")).toHaveText(/10,00/);
  await expect(page.getByRole("status").filter({ hasText: "Água mineral: 2 unidades no pedido." })).toBeAttached();
  expect(await page.evaluate(() => window.nopiqueQuantityFeedback ?? [])).toEqual([]);
  expect(await increase.evaluate(el => getComputedStyle(el).transitionDuration)).toBe("0s");
  await page.getByRole("button", { name: "Revisar pedido", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate(el => getComputedStyle(el).animationName)).toBe("none");
  expect(await dialog.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await dialog.screenshot({ path: info.outputPath("resumo-reduced-motion.png"), scale: "css" });
  await page.keyboard.press("Escape"); await expect(dialog).not.toBeVisible();
});
