import { expect, test } from "@playwright/test";

test("NoPique abre primeiro, navega e respeita movimento reduzido", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/f/festa-do-campus");
  const headerLogo = page.getByRole("link", { name: "NoPique, início", exact: true }).getByRole("img");
  await expect(headerLogo).toHaveAttribute("src", /nopique-contorno-preto-fundo-branco/);
  await expect.poll(() => headerLogo.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const carousel = page.getByRole("region", { name: "Destaques da festa" });
  await expect(carousel.getByRole("button", { name: "Mostrar NoPique" })).toHaveAttribute("aria-current", "true");
  const logo = carousel.getByRole("img", { name: /NoPique: caveirinha/ });
  await expect(logo).toBeVisible();
  await expect.poll(() => logo.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(carousel.getByRole("button", { name: "Pausar rotação automática" })).toBeDisabled();
  await carousel.getByRole("button", { name: "Próximo slide" }).click();
  await expect(carousel.getByRole("heading", { name: "Sua marca também entra no rolê." })).toBeVisible();
  await expect(carousel.getByRole("button", { name: "Mostrar anúncio 1" })).toHaveAttribute("aria-current", "true");
  await carousel.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(carousel.getByRole("button", { name: "Mostrar NoPique" })).toHaveAttribute("aria-current", "true");
  await page.screenshot({ path: testInfo.outputPath("carrossel-nopique.png"), fullPage: true, scale: "css" });
  if (testInfo.project.name === "mobile") {
    await page.setViewportSize({ width: 320, height: 740 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath("carrossel-320.png"), fullPage: true, scale: "css" });
  }
});

test("adiciona arte local e preserva a NoPique ao remover anúncios", async ({ page }) => {
  await page.goto("/f/festa-do-campus");
  await page.getByText("Ferramentas da demonstração", { exact: true }).click();
  await page.getByText("Personalizar anúncios — demonstração local", { exact: true }).click();
  await page.getByLabel("Título do anúncio", { exact: true }).fill("Parceiro da festa");
  await page.getByLabel("Descrição curta", { exact: true }).fill("Uma arte local para testar o espaço.");
  // Imagem local existente e válida; nenhum upload para serviço externo.
  await page.getByLabel("Imagem do anúncio").setInputFiles("public/brand/nopique-contorno-grafite-v1.png");
  await page.getByRole("button", { name: "Adicionar anúncio à prévia" }).click();
  const carousel = page.getByRole("region", { name: "Destaques da festa" });
  await expect(carousel.getByRole("heading", { name: "Parceiro da festa", exact: true })).toBeVisible();
  await expect(carousel.getByRole("button", { name: "Mostrar anúncio 2" })).toHaveAttribute("aria-current", "true");
  const image = carousel.getByRole("img", { name: "Arte do anúncio: Parceiro da festa" });
  await expect.poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Remover anúncios de teste" }).click();
  await expect(carousel.getByRole("button", { name: "Mostrar NoPique" })).toHaveAttribute("aria-current", "true");
  await expect(carousel.getByRole("button", { name: "Mostrar anúncio 2" })).toHaveCount(0);
  await page.getByLabel("Título do anúncio", { exact: true }).fill("Arquivo inválido");
  await page.getByLabel("Imagem do anúncio").setInputFiles({ name: "texto.txt", mimeType: "text/plain", buffer: Buffer.from("texto") });
  await page.getByRole("button", { name: "Adicionar anúncio à prévia" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Escolha uma imagem PNG, JPG ou WebP" })).toBeVisible();
});

test("rotação automática pode ser pausada e retomada", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await page.goto("/f/festa-do-campus");
  const carousel = page.getByRole("region", { name: "Destaques da festa" });
  await expect(carousel.getByRole("button", { name: "Pausar rotação automática" })).toBeEnabled();
  await page.clock.runFor(8300);
  await expect(carousel.getByRole("button", { name: "Mostrar anúncio 1" })).toHaveAttribute("aria-current", "true");
  await carousel.getByRole("button", { name: "Pausar rotação automática" }).click();
  await page.mouse.move(0, 0);
  await page.clock.runFor(16000);
  await expect(carousel.getByRole("button", { name: "Mostrar anúncio 1" })).toHaveAttribute("aria-current", "true");
  await carousel.getByRole("button", { name: "Ativar rotação automática" }).click();
  await page.mouse.move(0, 0);
  await page.clock.runFor(8300);
  await expect(carousel.getByRole("button", { name: "Mostrar NoPique" })).toHaveAttribute("aria-current", "true");
});
