type Site = {
  name: string;
  description: string;
  /** Puede quedar vacío si la app tiene una sola pantalla. */
  nav: { href: string; label: string }[];
};

/** Nombre, descripción y menú de la app. Es lo primero que se cambia mañana. */
export const site: Site = {
  name: "Pulso de tiendas",
  description: "Disponibilidad de tiendas Rappi: tablero histórico y un asistente que responde con los datos.",
  nav: [],
};
