import { hexAOklch, limitar, oklchAHex } from "./convertir";

export const PASOS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type Paso = (typeof PASOS)[number];
export type Escala = Record<Paso, string>;

const LUZ = [0.971, 0.936, 0.885, 0.808, 0.704, 0.623, 0.546, 0.488, 0.424, 0.379, 0.282];
const CROMA = [0.14, 0.26, 0.47, 0.7, 0.9, 1, 0.98, 0.9, 0.76, 0.63, 0.46];

/** El paso cuya luminosidad de referencia está más cerca de la del color. */
export function pasoBase(hex: string): Paso {
  const { L } = hexAOklch(hex);
  let mejor = 0;
  LUZ.forEach((v, i) => {
    if (Math.abs(v - L) < Math.abs(LUZ[mejor] - L)) mejor = i;
  });
  return PASOS[mejor];
}

/** Escala 50–950. El color de entrada se conserva exacto en `pasoBase(hex)`. */
export function generarEscala(hex: string): Escala {
  const base = hexAOklch(hex);
  const ancla = PASOS.indexOf(pasoBase(hex));
  const techo = Math.max(base.L, 0.977);
  const suelo = Math.min(base.L, 0.24);
  const ultimo = PASOS.length - 1;

  const entradas = PASOS.map((paso, i) => {
    if (i === ancla) return [paso, hex] as const;
    let L: number;
    if (i < ancla) {
      // Reparte entre la base y el extremo claro siguiendo la forma de la referencia.
      const t = (LUZ[i] - LUZ[ancla]) / (LUZ[0] - LUZ[ancla]);
      L = base.L + (techo - base.L) * t;
    } else {
      const t = (LUZ[ancla] - LUZ[i]) / (LUZ[ancla] - LUZ[ultimo]);
      L = base.L - (base.L - suelo) * t;
    }
    const C = limitar((base.C * CROMA[i]) / CROMA[ancla], 0, base.C * 1.15);
    return [paso, oklchAHex({ L, C, h: base.h })] as const;
  });
  return Object.fromEntries(entradas) as Escala;
}

const LUZ_NEUTRA = [0.985, 0.967, 0.928, 0.872, 0.71, 0.552, 0.446, 0.373, 0.274, 0.21, 0.145];

/** Grises teñidos con el tono del color primario. */
export function escalaNeutra(hex: string): Escala {
  const { h, C } = hexAOklch(hex);
  const tinte = Math.min(C * 0.12, 0.016);
  return Object.fromEntries(PASOS.map((p, i) => [p, oklchAHex({ L: LUZ_NEUTRA[i], C: tinte, h })])) as Escala;
}
