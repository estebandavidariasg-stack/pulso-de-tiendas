import { expect, test, type Page } from "@playwright/test";

// El recorrido que se muestra al jurado. Las pruebas corren sin clave de IA,
// así que el asistente responde con el motor de reglas, marcado como "Sin IA".

const kpi = (page: Page, name: string) => page.getByRole("group", { name, exact: true });
const dayFilter = (page: Page) => page.getByRole("group", { name: "Filtrar por día" });

test("el tablero abre con los números de todo el periodo", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1, name: "Disponibilidad de tiendas" })).toBeVisible();
  await expect(kpi(page, "Pico")).toContainText("6.198.472");
  await expect(kpi(page, "Pico")).toContainText("vie 6 feb, 16:01");
  await expect(kpi(page, "Promedio")).toContainText("3.208.767");
  await expect(kpi(page, "Hora más fuerte")).toContainText("17:00");
  await expect(kpi(page, "Caídas detectadas")).toContainText("3");
  await expect(page.getByRole("article", { name: /^Caída del/ })).toHaveCount(3);
});

test("recorrido de la demo: filtrar el 10 de febrero y preguntar", async ({ page }) => {
  await page.goto("/");

  // 1. Filtrar el día de la caída más grande.
  await dayFilter(page).getByRole("button", { name: "mar 10 feb, con caída" }).click();
  await expect(kpi(page, "Pico")).toContainText("5.767.000");
  await expect(kpi(page, "Promedio")).toContainText("3.209.286");
  await expect(kpi(page, "Caídas detectadas")).toContainText("1");

  const incident = page.getByRole("article", { name: "Caída del mar 10 feb, 15:25" });
  await expect(incident).toContainText("72,1 %");
  await expect(incident).toContainText("5.739.458");
  await expect(incident).toContainText("1.600.223");
  await expect(incident).toContainText("1 h 16 min");

  // 2. El asistente vive detrás del botón del bigote; conoce el filtro y responde con los mismos números.
  await page.getByRole("button", { name: "Abrir asistente" }).click();
  const chat = page.getByRole("region", { name: "Asistente" });
  await expect(chat).toContainText("Viendo: mar 10 feb");
  await chat.getByRole("button", { name: "¿Qué pasó el 10 de febrero?" }).click();

  const conversation = chat.getByRole("log", { name: "Conversación" });
  await expect(conversation).toContainText("1.600.223");
  await expect(conversation).toContainText("72,1 %");
  await expect(conversation).toContainText("Sin IA: calculada con reglas");
  await expect(conversation).toContainText("Consultó:");

  // 3. Cerrar el chat, volver a todo el periodo, abrirlo de nuevo: la conversación sigue ahí.
  await page.getByRole("button", { name: "Cerrar asistente" }).click();
  await expect(page.getByRole("region", { name: "Asistente" })).toHaveCount(0);
  await dayFilter(page).getByRole("button", { name: "Todo el periodo" }).click();
  await expect(kpi(page, "Pico")).toContainText("6.198.472");
  await page.getByRole("button", { name: "Abrir asistente" }).click();
  await expect(conversation).toContainText("1.600.223");

  await chat.getByLabel("Tu pregunta").fill("¿A qué hora hay más tiendas visibles?");
  await chat.getByLabel("Tu pregunta").press("Enter");
  await expect(conversation).toContainText("17:00");
  await expect(conversation).toContainText("5.247.763");
});

test("un día sin caídas lo dice y permite volver", async ({ page }) => {
  await page.goto("/");
  await dayFilter(page).getByRole("button", { name: "dom 1 feb" }).click();
  await expect(page.getByText("Sin caídas este día")).toBeVisible();
  await page.getByRole("button", { name: "Ver todo el periodo" }).click();
  await expect(kpi(page, "Caídas detectadas")).toContainText("3");
});

test("el asistente dice lo que la muestra no trae", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Abrir asistente" }).click();
  const chat = page.getByRole("region", { name: "Asistente" });
  await chat.getByLabel("Tu pregunta").fill("¿Qué ciudad tuvo más tiendas?");
  await chat.getByRole("button", { name: "Enviar" }).click();
  await expect(chat.getByRole("log", { name: "Conversación" })).toContainText("Sin IA: calculada con reglas");
  await expect(chat.getByRole("log", { name: "Conversación" })).toContainText(/ciudad/i);
});
