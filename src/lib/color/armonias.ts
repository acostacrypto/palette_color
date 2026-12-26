import { HSL, hexAHsl, hslAHex, limitar, vuelta } from "./convertir";

export const ARMONIAS = {
  analogas: "Análogas",
  complementarias: "Complementarias",
  triadicas: "Triádicas",
  monocromaticas: "Monocromáticas",
} as const;
export type Armonia = keyof typeof ARMONIAS;

// Cada receta son 4 variaciones [giro de tono, Δ saturación, Δ luminosidad] sobre la base.
type Receta = [number, number, number][];
const RECETAS: Record<Armonia, Receta> = {
  analogas: [[-30, 0, 4], [30, -4, -6], [-15, -10, 18], [15, 6, -16]],
  complementarias: [[180, 0, 0], [0, -12, 22], [180, -8, 20], [0, 4, -18]],
  triadicas: [[120, 0, 0], [240, 0, 0], [120, -12, 20], [240, -6, -16]],
  monocromaticas: [[0, -6, 16], [0, 0, -16], [0, -16, 30], [0, 8, -28]],
};

/** Mueve la luminosidad y rebota en los límites para que no colapsen dos variantes. */
function desplazar(l: number, delta: number) {
  const v = l + delta;
  return v > 90 ? l - Math.abs(delta) * 0.6 : v < 14 ? l + Math.abs(delta) * 0.6 : v;
}

/**
 * Cinco colores; el primero es siempre la base, sin modificar.
 * Con `azar`, las otras cuatro variaciones se mueven un poco en cada llamada.
 */
export function generarArmonia(base: string, tipo: Armonia, azar?: () => number): string[] {
  const hsl = hexAHsl(base);
  const ruido = (amplitud: number) => (azar ? (azar() * 2 - 1) * amplitud : 0);
  const resto = RECETAS[tipo].map(([dh, ds, dl]) => {
    const color: HSL = {
      h: vuelta(hsl.h + dh + ruido(tipo === "monocromaticas" ? 3 : 10)),
      s: hsl.s < 5 ? hsl.s : limitar(hsl.s + ds + ruido(10), 8, 100),
      l: limitar(desplazar(hsl.l, dl) + ruido(8), 8, 94),
    };
    return hslAHex(color);
  });
  return [base, ...resto];
}

export function colorAleatorio(azar: () => number = Math.random): string {
  return hslAHex({ h: azar() * 360, s: 48 + azar() * 37, l: 36 + azar() * 22 });
}

export type Casilla = { hex: string; bloqueado: boolean };

/** Regenera los colores sin bloquear; la base es el primer bloqueado, si lo hay. */
export function regenerar(casillas: Casilla[], tipo: Armonia, azar: () => number = Math.random, baseFija?: string): Casilla[] {
  const primero = casillas.findIndex((c) => c.bloqueado);
  const base = baseFija ?? (primero >= 0 ? casillas[primero].hex : colorAleatorio(azar));
  const [propia, ...resto] = generarArmonia(base, tipo, azar);
  // Si la base ya ocupa una casilla bloqueada no hace falta repetirla.
  const baseUsada = casillas.some((c) => c.bloqueado && c.hex === base);
  const cola = baseUsada ? resto : [propia, ...resto];
  return casillas.map((c) => (c.bloqueado ? c : { hex: cola.shift()!, bloqueado: false }));
}
