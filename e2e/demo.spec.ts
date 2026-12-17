import { expect, test } from "@playwright/test";

// El recorrido que se muestra al jurado. Mañana se reescribe con la demo real.
test("recorrido de la demo", async ({ page }) => {
  await page.goto("/");

  const title = `Elemento de prueba ${Date.now()}`;
  await page.getByLabel("Título").fill(title);
  await page.getByLabel("Valor en pesos").fill("250000");
  await page.getByRole("button", { name: "Agregar" }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();

  await page.getByLabel("Tu pregunta").fill("¿Qué debería atender primero?");
  await page.getByRole("button", { name: "Preguntar" }).click();
  await expect(page.getByText("Respuesta de ejemplo")).toBeVisible();
});

test("un título vacío se explica y no se guarda", async ({ page }) => {
  await page.goto("/");
  const before = await page.getByRole("listitem").count();
  await page.getByRole("button", { name: "Agregar" }).click();
  await expect(page.getByText("Escribe un título.")).toBeVisible();
  expect(await page.getByRole("listitem").count()).toBe(before);
});

test("borrar se puede deshacer", async ({ page }) => {
  await page.goto("/");
  const first = page.getByRole("listitem").first().getByRole("heading");
  const title = await first.innerText();
  await page.getByRole("button", { name: `Eliminar ${title}` }).click();
  await expect(page.getByRole("heading", { name: title, exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Deshacer" }).click();
  await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
});
