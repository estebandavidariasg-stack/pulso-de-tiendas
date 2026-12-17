// Convierte los 201 CSV del reto en un solo archivo que usa la app.
// Uso: npm run data   (lee datos-originales/extraido y escribe src/data/generated/availability.json)
//
// Cada CSV trae una fila: la métrica `synthetic_monitoring_visible_stores` medida cada 10 segundos
// durante una hora. Aquí se unen, se quitan los repetidos y se calculan los resúmenes.
import fs from "node:fs";
import path from "node:path";

const INPUT_DIR = "datos-originales/extraido";
const OUTPUT_FILE = "src/data/generated/availability.json";

const BUCKET_MS = 5 * 60_000;
const COLOMBIA_OFFSET_MS = -5 * 3_600_000; // Colombia no cambia de hora en el año.

// Reglas para detectar una caída. Se explican igual en la pantalla.
const BASELINE_WINDOW_MS = 10 * 60_000; // se compara contra la mediana de los 10 minutos anteriores
const DROP_THRESHOLD = 0.8; // caída: menos del 80 % de esa mediana
const RECOVERY_THRESHOLD = 0.9; // recuperada: vuelve al 90 % del nivel previo
const MIN_BASELINE = 300_000; // se ignoran las horas con muy pocas tiendas
const OPERATING_HOURS = [7, 23]; // 07:00 a 22:59. Fuera de ahí hay cierres programados cada noche.
const MERGE_GAP_MS = 30 * 60_000;
const MAX_RECOVERY_MS = 3 * 3_600_000;

const local = (t) => new Date(t + COLOMBIA_OFFSET_MS);
const dayKey = (t) => local(t).toISOString().slice(0, 10);
const hourOf = (t) => local(t).getUTCHours();
const mean = (values) => values.reduce((a, b) => a + b, 0) / values.length;
const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

// 1. Leer y unir
const files = fs.readdirSync(INPUT_DIR).filter((name) => name.endsWith(".csv"));
const raw = new Map();
let metric = "";
for (const name of files) {
  const [header, row] = fs
    .readFileSync(path.join(INPUT_DIR, name), "utf8")
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/)
    .map((line) => line.split(","));
  metric = row[1];
  for (let i = 4; i < header.length; i++) {
    if (row[i] === "" || row[i] === undefined) continue;
    // "Sun Feb 01 2026 06:11:20 GMT-0500 (hora estándar de Colombia)"
    const t = Date.parse(header[i].replace(/\s*\(.*$/, ""));
    raw.set(t, Number(row[i]));
  }
}
const points = [...raw.entries()].sort((a, b) => a[0] - b[0]).map(([t, v]) => ({ t, v }));

// 2. Serie en intervalos de 5 minutos
const buckets = new Map();
for (const { t, v } of points) {
  const key = Math.floor(t / BUCKET_MS) * BUCKET_MS;
  if (!buckets.has(key)) buckets.set(key, []);
  buckets.get(key).push(v);
}
const series = [...buckets.entries()].map(([t, values]) => [
  t,
  Math.round(mean(values)),
  Math.min(...values),
  Math.max(...values),
]);

// 3. Caídas
const [openHour, closeHour] = OPERATING_HOURS;
const flagged = [];
let windowStart = 0;
for (let i = 0; i < points.length; i++) {
  const { t, v } = points[i];
  while (points[windowStart].t < t - BASELINE_WINDOW_MS) windowStart++;
  const hour = hourOf(t);
  if (hour < openHour || hour >= closeHour) continue;
  const previous = points.slice(windowStart, i).map((p) => p.v);
  if (previous.length < 30) continue;
  const baseline = median(previous);
  if (baseline >= MIN_BASELINE && v < baseline * DROP_THRESHOLD) flagged.push({ i, baseline });
}
const episodes = [];
for (const item of flagged) {
  const last = episodes.at(-1);
  if (last && points[item.i].t - points[last.lastIndex].t <= MERGE_GAP_MS) {
    last.lastIndex = item.i;
    last.count++;
  } else {
    episodes.push({ firstIndex: item.i, lastIndex: item.i, baseline: item.baseline, count: 1 });
  }
}
const incidents = episodes
  .filter((episode) => episode.count >= 3)
  .map((episode, index) => {
    const start = points[episode.firstIndex].t;
    const baseline = Math.round(episode.baseline);
    let lowestIndex = episode.firstIndex;
    for (let i = episode.firstIndex; i <= episode.lastIndex; i++) {
      if (points[i].v < points[lowestIndex].v) lowestIndex = i;
    }
    // Termina cuando vuelve al 90 % del nivel previo. Si no vuelve, en el último punto anómalo.
    let endIndex = episode.lastIndex;
    let recovered = false;
    for (let i = lowestIndex; i < points.length && points[i].t - start <= MAX_RECOVERY_MS; i++) {
      if (points[i].v >= baseline * RECOVERY_THRESHOLD) {
        endIndex = i;
        recovered = true;
        break;
      }
    }
    const end = points[endIndex].t;
    const lowest = points[lowestIndex].v;
    const dropPct = Math.round((1 - lowest / baseline) * 1000) / 10;
    // Minuto a minuto, desde 15 minutos antes hasta 15 después, para dibujar la caída.
    const detail = new Map();
    for (const { t, v } of points) {
      if (t < start - 15 * 60_000 || t > end + 15 * 60_000) continue;
      const key = Math.floor(t / 60_000) * 60_000;
      if (!detail.has(key)) detail.set(key, []);
      detail.get(key).push(v);
    }
    return {
      id: `caida-${index + 1}`,
      day: dayKey(start),
      start,
      end,
      recovered,
      durationMinutes: Math.round((end - start) / 60_000),
      baseline,
      lowest,
      lowestAt: points[lowestIndex].t,
      dropPct,
      severity: dropPct >= 40 ? "alta" : "media",
      detail: [...detail.entries()].map(([t, values]) => [t, Math.round(mean(values))]),
    };
  });

// 4. Resumen por día, por hora y por día y hora
const byDay = new Map();
const byHour = new Map();
const byDayHour = new Map();
for (const point of points) {
  const day = dayKey(point.t);
  const hour = hourOf(point.t);
  for (const [map, key] of [
    [byDay, day],
    [byHour, hour],
    [byDayHour, `${day}|${hour}`],
  ]) {
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(point);
  }
}
const stats = (list) => {
  const peak = list.reduce((a, b) => (b.v > a.v ? b : a));
  return { avg: Math.round(mean(list.map((p) => p.v))), max: peak.v, maxAt: peak.t };
};
const days = [...byDay.entries()].map(([day, list]) => ({
  day,
  points: list.length,
  ...stats(list),
  incidents: incidents.filter((incident) => incident.day === day).length,
}));
const hours = [...byHour.entries()]
  .sort((a, b) => a[0] - b[0])
  .map(([hour, list]) => ({ hour, avg: Math.round(mean(list.map((p) => p.v))), max: stats(list).max }));
const heatmap = [...byDayHour.entries()].map(([key, list]) => {
  const [day, hour] = key.split("|");
  return { day, hour: Number(hour), avg: Math.round(mean(list.map((p) => p.v))) };
});

// 5. Huecos sin medición de más de 2 minutos. El de cada madrugada es parte del patrón.
const gaps = [];
for (let i = 1; i < points.length; i++) {
  const minutes = Math.round((points[i].t - points[i - 1].t) / 60_000);
  if (minutes > 2) {
    gaps.push({ start: points[i - 1].t, end: points[i].t, minutes, nightly: minutes > 300 });
  }
}

const peak = points.reduce((a, b) => (b.v > a.v ? b : a));
const dataset = {
  meta: {
    metric,
    files: files.length,
    rawPoints: points.length,
    rawStepSeconds: 10,
    bucketMinutes: BUCKET_MS / 60_000,
    timeZone: "America/Bogota",
    from: points[0].t,
    to: points.at(-1).t,
    avg: Math.round(mean(points.map((p) => p.v))),
    peak: { value: peak.v, at: peak.t },
    rules: {
      baselineWindowMinutes: BASELINE_WINDOW_MS / 60_000,
      dropThresholdPct: (1 - DROP_THRESHOLD) * 100,
      recoveryThresholdPct: RECOVERY_THRESHOLD * 100,
      operatingHours: OPERATING_HOURS,
    },
  },
  series,
  days,
  hours,
  heatmap,
  incidents,
  gaps,
};

fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
fs.writeFileSync(OUTPUT_FILE, JSON.stringify(dataset));

const time = (t) => local(t).toISOString().slice(0, 16).replace("T", " ");
console.log(`${files.length} archivos, ${points.length} mediciones, ${series.length} intervalos de 5 min`);
console.log(`Pico: ${peak.v} el ${time(peak.t)}. Promedio: ${dataset.meta.avg}`);
for (const d of days) console.log(`  ${d.day} prom ${d.avg} max ${d.max} (${time(d.maxAt)}) caídas ${d.incidents}`);
for (const c of incidents)
  console.log(
    `  ${c.id} ${time(c.start)} → ${time(c.end)} ${c.durationMinutes} min, de ${c.baseline} a ${c.lowest} (−${c.dropPct} %, ${c.severity}, recuperada: ${c.recovered})`,
  );
for (const g of gaps.filter((gap) => !gap.nightly)) console.log(`  hueco ${time(g.start)} → ${time(g.end)} ${g.minutes} min`);
console.log(`${OUTPUT_FILE}: ${(fs.statSync(OUTPUT_FILE).size / 1024).toFixed(0)} KB`);
