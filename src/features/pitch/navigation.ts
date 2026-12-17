/** Índice al que lleva una tecla. Si la tecla no navega, devuelve el actual. */
export function nextIndex(current: number, key: string, total: number): number {
  switch (key) {
    case "ArrowRight":
    case "PageDown":
    case " ":
      return clamp(current + 1, total);
    case "ArrowLeft":
    case "PageUp":
      return clamp(current - 1, total);
    case "Home":
      return 0;
    case "End":
      return clamp(total - 1, total);
    default:
      return current;
  }
}

/** Convierte "#3" en el índice 2. Cualquier valor que no exista da la primera. */
export function parseHash(hash: string, total: number): number {
  const match = /^#(\d+)$/.exec(hash);
  if (!match) return 0;

  const index = Number(match[1]) - 1;
  return index >= 0 && index < total ? index : 0;
}

function clamp(index: number, total: number): number {
  return Math.max(0, Math.min(index, total - 1));
}
