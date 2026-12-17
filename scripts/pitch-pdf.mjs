// Guarda la presentación en pitch.pdf, una página 16:9 por diapositiva.
//   npm run pitch:pdf
// Para otra dirección: define PITCH_URL, por ejemplo la de la app publicada.
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const url = process.env.PITCH_URL || "http://localhost:3000/pitch";
const output = fileURLToPath(new URL("../pitch.pdf", import.meta.url));

try {
  const { pages, warnings } = await createPdf();
  for (const warning of new Set(warnings)) console.warn(`Aviso: ${warning}`);
  console.log(`Listo: ${output} (${pages} páginas)`);
} catch (error) {
  console.error(`No se pudo crear el PDF. ${explain(error)}`);
  process.exitCode = 1;
}

async function createPdf() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 720 },
      colorScheme: "light",
    });
    const warnings = [];
    page.on("response", (response) => {
      if (response.request().resourceType() === "image" && response.status() >= 400) {
        warnings.push(`no se encontró la imagen ${new URL(response.url()).pathname}.`);
      }
    });

    // El PDF va siempre en claro, aunque la app use el tema oscuro.
    await page.addInitScript(() => localStorage.setItem("theme", "light"));
    const response = await page.goto(url, { waitUntil: "load" });
    if (!response?.ok()) {
      throw new Error(`${url} respondió con el error ${response?.status()}.`);
    }

    const slides = page.locator("[data-slide]");
    const total = await slides.count();
    if (total === 0) throw new Error(`En ${url} no hay diapositivas.`);

    await page.locator("[data-ready]").waitFor();
    await page.emulateMedia({ media: "print" });
    await page.evaluate(async () => {
      document.documentElement.classList.remove("dark");
      await document.fonts.ready;
      await Promise.allSettled([...document.images].map((image) => image.decode()));
    });

    const overflowing = await slides.evaluateAll((elements) =>
      elements.flatMap((element, i) =>
        element.scrollHeight > element.clientHeight + 1 ||
        element.scrollWidth > element.clientWidth + 1
          ? [i + 1]
          : [],
      ),
    );
    for (const number of overflowing) {
      warnings.push(`la diapositiva ${number} tiene demasiado texto y se corta. Acórtalo.`);
    }

    const unfinished = await slides.evaluateAll((elements) =>
      elements.flatMap((element, i) => (/\[[^\]]+\]/.test(element.textContent ?? "") ? [i + 1] : [])),
    );
    if (unfinished.length > 0) {
      warnings.push(`quedan textos entre [corchetes] en: ${unfinished.join(", ")}.`);
    }

    const pdf = await page.pdf({ printBackground: true, preferCSSPageSize: true });
    const pages = pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length ?? 0;
    if (pages !== total) {
      warnings.push(`hay ${total} diapositivas, pero el PDF tiene ${pages} páginas.`);
    }

    await writeFile(output, pdf);
    return { pages, warnings };
  } finally {
    await browser.close();
  }
}

function explain(error) {
  const message = error instanceof Error ? error.message : String(error);

  if (/ERR_CONNECTION|ERR_NAME_NOT_RESOLVED|ERR_ADDRESS|ERR_INTERNET/.test(message)) {
    return `Nadie responde en ${url}. Abre otra terminal, ejecuta "npm run dev" y vuelve a intentarlo.`;
  }
  if (error?.name === "TimeoutError") {
    return `${url} tardó demasiado en responder. Ábrela en el navegador y, cuando cargue, vuelve a intentarlo.`;
  }
  if (message.includes("Executable doesn't exist")) {
    return 'Falta el navegador de Playwright. Ejecuta "npx playwright install chromium".';
  }
  if (error?.code === "EBUSY" || error?.code === "EPERM") {
    return "El archivo pitch.pdf está abierto en otro programa. Ciérralo y vuelve a intentarlo.";
  }
  return message;
}
