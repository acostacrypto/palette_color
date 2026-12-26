import { hexAOklch, hexARgb, lineal, oklchAHex } from "./convertir";

export function luminancia(hex: string): number {
  const { r, g, b } = hexARgb(hex);
  return 0.2126 * lineal(r / 255) + 0.7152 * lineal(g / 255) + 0.0722 * lineal(b / 255);
}

/** Relación de contraste WCAG 2.x, entre 1 y 21. */
export function contraste(a: string, b: string): number {
  const [x, y] = [luminancia(a), luminancia(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export function evaluar(ratio: number) {
  return { aa: ratio >= 4.5, aaGrande: ratio >= 3, aaa: ratio >= 7, aaaGrande: ratio >= 4.5 };
}

/** Sin redondear hacia arriba: 4.497 no debe mostrarse como 4.50. */
export const formatear = (ratio: number) => (Math.floor(ratio * 100) / 100).toFixed(2);

/** El color de texto más cercano al original (mismo tono) que alcanza `objetivo` sobre `fondo`. */
export function sugerir(texto: string, fondo: string, objetivo = 4.5): string | null {
  if (contraste(texto, fondo) >= objetivo) return texto;
  const { L, C, h } = hexAOklch(texto);
  for (let d = 0.005; d <= 1; d += 0.005) {
    for (const nueva of [L - d, L + d]) {
      if (nueva < 0 || nueva > 1) continue;
      const hex = oklchAHex({ L: nueva, C, h });
      if (contraste(hex, fondo) >= objetivo) return hex;
    }
  }
  return ["#000000", "#ffffff"].find((c) => contraste(c, fondo) >= objetivo) ?? null;
}
