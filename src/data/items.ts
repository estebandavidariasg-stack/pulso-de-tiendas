import { itemSchema, type Item } from "@/contracts";
import { createStore } from "./store";

// Ejemplo: mejoras de una biblioteca comunitaria. `value` es el costo estimado en pesos colombianos.
// Las horas (UTC) caen en el mismo día en Colombia, para que la fecha no cambie según la zona.
const seed: Item[] = [
  {
    id: "item-1",
    title: "Digitalizar el catálogo de libros",
    description:
      "Pasar las fichas en papel a una hoja de cálculo, con título, autor, categoría y estado de cada ejemplar.",
    status: "active",
    value: 1_850_000,
    createdAt: "2026-12-14T15:30:00.000Z",
  },
  {
    id: "item-2",
    title: "Taller de lectura para niños",
    description: "Cuatro sesiones los sábados por la mañana.",
    status: "pending",
    value: 640_000,
    createdAt: "2026-12-11T14:00:00.000Z",
  },
  {
    id: "item-3",
    title: "Cambiar las lámparas de la sala de estudio por luces de bajo consumo",
    description:
      "Incluye medir la iluminación actual, pedir tres cotizaciones y coordinar la instalación un lunes, que es el día de menor asistencia.",
    status: "pending",
    value: 2_300_000,
    createdAt: "2026-12-09T20:15:00.000Z",
  },
  {
    id: "item-4",
    title: "Señalización",
    description: "Letreros nuevos para las seis secciones y la entrada.",
    status: "done",
    value: 480_000,
    createdAt: "2026-12-04T16:45:00.000Z",
  },
  {
    id: "item-5",
    title: "Encuesta de satisfacción",
    description: "",
    status: "active",
    value: 90_000,
    createdAt: "2026-11-30T18:20:00.000Z",
  },
  {
    id: "item-6",
    title: "Organizar el archivo de fotografías históricas del barrio junto con la junta de vecinos",
    description:
      "Clasificar cerca de 300 fotos por década y lugar, y preparar una muestra abierta al público.",
    status: "active",
    value: 3_200_000,
    createdAt: "2026-11-24T13:10:00.000Z",
  },
  {
    id: "item-7",
    title: "Renovar la conexión a internet",
    description: "El plan actual no alcanza para más de diez equipos a la vez.",
    status: "done",
    value: 1_150_000,
    createdAt: "2026-11-17T19:00:00.000Z",
  },
  {
    id: "item-8",
    title: "Reparar sillas y mesas",
    description: "Catorce sillas y dos mesas necesitan ajuste o pintura.",
    status: "pending",
    value: 725_000,
    createdAt: "2026-11-10T21:30:00.000Z",
  },
];

// Si cambias los datos de ejemplo, sube la versión: si no, el navegador sigue mostrando lo guardado.
export const itemsStore = createStore<Item>({
  key: "hackaton-base:items:v1",
  seed,
  schema: itemSchema,
});
