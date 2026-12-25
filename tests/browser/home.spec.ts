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
  await expect(page.getByRole("button", { name: "Adicionar Água mineral ao carrinho", exact: true })).toBeEnabled();
  await page.getByRole("button", { name: "Adicionar Água mineral ao carrinho", exact: true }).click();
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

test("prévia interativa responde por teclado e adapta a proposta ao evento", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const follow = page.getByRole("button", { name: "02 Acompanhar" });
  await follow.focus();
  await page.keyboard.press("Enter");
  await expect(follow).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".live-ticket-body h3")).toHaveText("Pagamento simulado");
  await page.getByRole("button", { name: "03 Retirar" }).click();
  await expect(page.locator(".live-ticket-body h3")).toHaveText("Retirada simulada");
  await page.getByRole("button", { name: "Repúblicas" }).click();
  await expect(page.locator(".campus-copy h3")).toHaveText("A casa é sua. A experiência também.");
  await page.getByRole("button", { name: "Produtores", exact: false }).click();
  await expect(page.locator(".campus-copy h3")).toHaveText("Detalhes que fazem parte do evento.");
  await expect(page.getByRole("link", { name: "Área da equipe", exact: true }).last()).toHaveAttribute("href", "/equipe/login");
});

test("efeitos podem ser pausados e respeitam movimento reduzido", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const pause = page.getByRole("button", { name: "Pausar efeitos" });
  await pause.click();
  await expect(page.getByRole("button", { name: "Retomar efeitos" })).toHaveAttribute("aria-pressed", "true");
  expect(await page.locator(".ribbon-track").evaluate(el => getComputedStyle(el).animationPlayState)).toBe("paused");
  await page.getByRole("button", { name: "03 Retirar" }).click();
  await expect(page.locator(".live-ticket-body h3")).toHaveText("Retirada simulada");
  expect(await page.locator(".live-ticket").evaluate(el => getComputedStyle(el).opacity)).toBe("1");
  await page.locator(".campus-section").scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { name: /Cabe na sua festa/ })).toBeVisible();
  await page.getByRole("button", { name: "Retomar efeitos" }).click();
  expect(await page.locator(".ribbon-track").evaluate(el => getComputedStyle(el).animationPlayState)).toBe("running");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await page.locator(".ribbon-track").evaluate(el => getComputedStyle(el).animationName)).toBe("none");
  expect(await page.locator(".brand-phone").evaluate(el => getComputedStyle(el).animationName)).toBe("none");
});

test("profundidade responde só no desktop e pode ser desativada", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const scene = page.locator(".brand-stage");
  if (testInfo.project.name === "desktop") {
    // Primeiro conclui uma interação para aguardar a hidratação da página.
    await page.getByRole("button", { name: "02 Acompanhar" }).click();
    await expect(page.locator(".live-ticket-body h3")).toHaveText("Pagamento simulado");
    await scene.hover({ position: { x: 80, y: 100 } });
    await expect(scene).toHaveAttribute("data-pointer", "active");
    expect(await scene.evaluate(el => getComputedStyle(el).transform)).not.toBe("none");
    await page.getByRole("button", { name: "Pausar efeitos" }).click();
    await expect.poll(() => scene.evaluate(el => getComputedStyle(el).transform)).toBe("none");
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await scene.evaluate(el => getComputedStyle(el).transform)).toBe("none");
  await page.locator(".campus-section").scrollIntoViewIfNeeded();
  expect(await page.locator(".poster-art").evaluate(el => getComputedStyle(el).animationName)).toBe("none");
});

test("navegação comercial móvel abre, fecha por Escape e leva ao benefício", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const open = page.getByRole("button", { name: "Abrir navegação" });
  const heroBefore = await page.locator(".brand-hero").boundingBox();
  await open.click();
  const mobileNav = page.getByRole("navigation", { name: "Navegação móvel" });
  await expect(mobileNav).toBeVisible();
  const heroAfter = await page.locator(".brand-hero").boundingBox();
  expect(heroAfter?.y).toBe(heroBefore?.y);
  await expect(page.getByRole("button", { name: "Fechar navegação" })).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(mobileNav).toBeHidden();
  await expect(open).toBeFocused();
  await open.click();
  await mobileNav.getByRole("link", { name: "Por que NoPique?" }).click();
  await expect(page).toHaveURL(/#beneficios$/);
  await expect(mobileNav).toBeHidden();
  await expect(page.getByRole("heading", { name: /Menos dependência de maquininhas/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("comparação comercial é interativa e benefícios distinguem proposta de resultado", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Operação tradicional", exact: true }).click();
  await expect(page.locator(".operation-flow")).toContainText("Encontra o caixa ou vendedor");
  const digital = page.getByRole("button", { name: "Com a proposta NoPique" });
  await digital.focus(); await page.keyboard.press("Enter");
  await expect(digital).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".operation-flow")).toContainText("Escolhe e paga no celular");
  await expect(page.locator(".benefit-main")).toContainText("Aumento de vendas não é garantido");
  await page.getByText("Vai aumentar as vendas da minha festa?", { exact: true }).click();
  await expect(page.getByText(/Ainda não temos resultados de piloto/)).toBeVisible();
});

test("cópia do contato dá feedback e mantém claro que é demonstrativo", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("button", { name: "Copiar e-mail de exemplo" }).click();
  await expect(page.getByRole("button", { name: "E-mail de exemplo copiado" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("contato@nopique.example");
  await expect(page.getByRole("status")).toContainText("Ainda não há atendimento neste e-mail");
});
