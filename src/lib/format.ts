const LOCALE = "es-CO";
// Zona fija: el servidor y el navegador deben escribir la misma fecha.
const TIME_ZONE = "America/Bogota";

const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: TIME_ZONE,
});

const numberFormat = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });

const currencyFormat = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

/** Acepta "2026-12-18" o una fecha con hora. Sin hora se toma el mediodía, para no correrse un día. */
export const formatDate = (iso: string) =>
  dateFormat.format(new Date(iso.includes("T") ? iso : `${iso}T12:00:00-05:00`));

const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE });

/** Hoy en Colombia, como "2026-12-17". */
export const today = () => dayFormat.format(new Date());

export const formatNumber = (value: number) => numberFormat.format(value);
export const formatCurrency = (value: number) => currencyFormat.format(value);

/** plural(1, "elemento", "elementos") → "1 elemento" */
export const plural = (count: number, one: string, many: string) =>
  `${formatNumber(count)} ${count === 1 ? one : many}`;

// ───────── Tiempo de los datos de disponibilidad ─────────
// Los instantes son milisegundos UTC y se muestran en hora de Colombia (UTC−5, sin cambio de hora).
// Se arman a mano, sin Intl, para que el servidor y el navegador escriban exactamente lo mismo.
const COLOMBIA_OFFSET_MS = -5 * 3_600_000;
const WEEKDAYS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const WEEKDAYS_LONG = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MONTHS_LONG = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

const colombia = (t: number) => new Date(t + COLOMBIA_OFFSET_MS);
const two = (value: number) => String(value).padStart(2, "0");

/** 1770411660000 → "2026-02-06" */
export const dayKey = (t: number) => colombia(t).toISOString().slice(0, 10);
/** Hora del día en Colombia, de 0 a 23. */
export const hourOf = (t: number) => colombia(t).getUTCHours();
/** 1770411660000 → "16:01" */
export const formatClock = (t: number) => {
  const date = colombia(t);
  return `${two(date.getUTCHours())}:${two(date.getUTCMinutes())}`;
};
/** 16 → "16:00" */
export const formatHour = (hour: number) => `${two(hour)}:00`;
/** "2026-02-06" → "vie 6 feb" */
export const formatDay = (day: string) => {
  const date = new Date(`${day}T12:00:00Z`);
  return `${WEEKDAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
};
/** "2026-02-06" → "viernes 6 de febrero" */
export const formatDayLong = (day: string) => {
  const date = new Date(`${day}T12:00:00Z`);
  return `${WEEKDAYS_LONG[date.getUTCDay()]} ${date.getUTCDate()} de ${MONTHS_LONG[date.getUTCMonth()]}`;
};
/** 1770411660000 → "vie 6 feb, 16:01" */
export const formatDateTime = (t: number) => `${formatDay(dayKey(t))}, ${formatClock(t)}`;
/** 6198472 → "6,2 M"; 49512 → "49,5 k"; 361 → "361" */
export const formatCompact = (value: number) => {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(".", ",")} M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(".", ",")} k`;
  return String(Math.round(value));
};
/** 72.1 → "72,1 %" */
export const formatPercent = (value: number) => `${value.toFixed(1).replace(".", ",")} %`;
/** 76 → "1 h 16 min"; 60 → "1 h"; 7 → "7 min" */
export const formatDuration = (minutes: number) => {
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return rest ? `${Math.floor(minutes / 60)} h ${rest} min` : `${Math.floor(minutes / 60)} h`;
};
/** 4.358.030 → "4,4 M"; 144.936 → "145 mil". Para cifras grandes dentro de una frase corta. */
export const formatAmount = (value: number) =>
  value >= 1_000_000
    ? `${(value / 1_000_000).toFixed(1).replace(".", ",")} M`
    : `${Math.round(value / 1000)} mil`;
