import { expect, test } from "@playwright/test";

test("apresentação abre o cardápio e permite voltar para a marca", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Entra no pique.");
  const logo = page.getByRole("link", { name: "NoPique, página inicial", exact: true }).getByRole("img");
  await expect.poll(() => logo.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("inicio.png"), fullPage: true, scale: "css" });
  await page.screenshot({ path: testInfo.outputPath("abertura.png"), scale: "css" });
  await page.getByRole("link", { name: "Experimentar demonstração", exact: false }).click();
  await expect(page).toHaveURL(/\/f\/festa-do-campus$/);
  await expect(page.getByRole("button", { name: "Adicionar Água mineral ao pedido", exact: true })).toBeEnabled();
  await page.getByRole("button", { name: "Adicionar Água mineral ao pedido", exact: true }).click();
  await expect(page.getByTestId("cart-total")).toHaveText(/5,00/);
  const returnHome = page.getByRole("link", { name: "Voltar ao início", exact: true });
  await expect(returnHome).toBeVisible();
  await expect(returnHome).toHaveAttribute("href", "/");
  await returnHome.click();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("link", { name: "Experimentar demonstração", exact: false }).click();
  await expect(page.getByTestId("cart-total")).toHaveText(/5,00/);
  await page.getByRole("link", { name: "NoPique, início", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  expect(errors).toEqual([]);
});

test("dúvidas e contato demonstrativo são claros, também em tela estreita", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByText("Já posso pagar uma bebida de verdade?", { exact: true }).click();
  await expect(page.getByText(/Ainda não\. A versão atual/)).toBeVisible();
  await expect(page.getByRole("link", { name: /contato@nopique\.example/ })).toHaveAttribute("href", "mailto:contato@nopique.example");
  await expect(page.getByText(/Contato de exemplo · endereço demonstrativo/)).toBeVisible();
  if (testInfo.project.name === "mobile") {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath("inicio-320.png"), fullPage: true, scale: "css" });
  }
});
