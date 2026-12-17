// Capturas de las pantallas en computador y celular, en claro y oscuro.
// Uso: npm run shots                  → inicio y pitch
//      npm run shots -- pedidos ayuda → /pedidos y /ayuda ("inicio" es /)
// Necesita la app corriendo. Con SHOTS_URL se apunta a otra dirección.
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const base = process.env.SHOTS_URL ?? "http://localhost:3000";
const out = "capturas";
const names = process.argv.slice(2);
const pages = names.length > 0 ? names : ["inicio", "pitch"];

const sizes = [
  ["pc", { viewport: { width: 1280, height: 800 } }],
  ["cel", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
];

try {
  await fetch(base);
} catch {
  console.error(`No hay nada en ${base}. Inicia la app con "npm run dev" y vuelve a intentarlo.`);
  process.exit(1);
}

await mkdir(out, { recursive: true });
const browser = await chromium.launch();
let failed = false;

for (const [size, options] of sizes) {
  for (const theme of ["light", "dark"]) {
    const context = await browser.newContext(options);
    await context.addInitScript((value) => localStorage.setItem("theme", value), theme);
    for (const name of pages) {
      const page = await context.newPage();
      const problems = [];
      page.on("console", (message) => {
        if (message.type() === "error") problems.push(message.text());
      });
      page.on("pageerror", (error) => problems.push(error.message));

      const response = await page.goto(`${base}/${name === "inicio" ? "" : name}`, {
        waitUntil: "networkidle",
      });
      if (!response?.ok()) problems.push(`respondió ${response?.status()}`);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      if (overflow > 0) problems.push(`se desborda ${overflow} px hacia la derecha`);

      const file = `${out}/${name.replaceAll("/", "-")}-${size}-${theme === "dark" ? "oscuro" : "claro"}.png`;
      // Las gráficas se dibujan al entrar: se espera a que terminen.
      await page.waitForTimeout(1500);
      await page.screenshot({ path: file, fullPage: true });
      console.log(problems.length > 0 ? `✗ ${file}` : `✓ ${file}`);
      for (const problem of problems) console.log(`    ${problem}`);
      failed ||= problems.length > 0;
      await page.close();
    }
    await context.close();
  }
}

await browser.close();
process.exitCode = failed ? 1 : 0;
