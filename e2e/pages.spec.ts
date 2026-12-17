import { expect, test } from "@playwright/test";

// Agrega aquí cada pantalla nueva.
const pages = ["/", "/pitch"];

for (const path of pages) {
  test(`${path} carga sin errores, desbordes ni recursos externos`, async ({ page, baseURL }) => {
    const problems: string[] = [];
    const external: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("request", (request) => {
      const url = request.url();
      if (/^https?:/.test(url) && !url.startsWith(baseURL!)) external.push(url);
    });

    await page.goto(path, { waitUntil: "networkidle" });

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
    expect(external).toEqual([]);
  });
}

test("la presentación recuerda la diapositiva y no se pasa del final", async ({ page }) => {
  await page.goto("/pitch#3");
  await page.locator("[data-ready]").waitFor();
  await page.reload();
  await page.locator("[data-ready]").waitFor();
  await expect(page).toHaveURL(/#3$/);
  const total = await page.locator("[data-slide]").count();
  await page.keyboard.press("End");
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(new RegExp(`#${total}$`));
});
