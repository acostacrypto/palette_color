export type RGB = { r: number; g: number; b: number }; // 0–255
export type HSL = { h: number; s: number; l: number }; // 0–360, 0–100, 0–100
export type OKLab = { L: number; a: number; b: number };
export type OKLCH = { L: number; C: number; h: number };

export const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
export const vuelta = (h: number) => ((h % 360) + 360) % 360;

/** Acepta "#abc", "abc", "#aabbcc". Devuelve "#aabbcc" o null. */
export function normalizarHex(entrada: string): string | null {
  const m = entrada.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(m)) return "#" + [...m].map((c) => c + c).join("");
  return /^[0-9a-f]{6}$/.test(m) ? "#" + m : null;
}

export function hexARgb(hex: string): RGB {
  const n = parseInt((normalizarHex(hex) ?? "#000000").slice(1), 16);
  return { r: n >> 16, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbAHex({ r, g, b }: RGB): string {
  return "#" + [r, g, b].map((v) => Math.round(limitar(v, 0, 255)).toString(16).padStart(2, "0")).join("");
}

export function rgbAHsl({ r, g, b }: RGB): HSL {
  const [x, y, z] = [r / 255, g / 255, b / 255];
  const max = Math.max(x, y, z);
  const min = Math.min(x, y, z);
  const d = max - min;
  const l = (max + min) / 2;
  if (d === 0) return { h: 0, s: 0, l: l * 100 };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === x ? (y - z) / d : max === y ? (z - x) / d + 2 : (x - y) / d + 4;
  return { h: vuelta(h * 60), s: s * 100, l: l * 100 };
}

export function hslARgb({ h, s, l }: HSL): RGB {
  const S = limitar(s, 0, 100) / 100;
  const L = limitar(l, 0, 100) / 100;
  const a = S * Math.min(L, 1 - L);
  const f = (n: number) => {
    const k = (n + vuelta(h) / 30) % 12;
    return Math.round((L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255);
  };
  return { r: f(0), g: f(8), b: f(4) };
}

export const hexAHsl = (hex: string) => rgbAHsl(hexARgb(hex));
export const hslAHex = (hsl: HSL) => rgbAHex(hslARgb(hsl));

export const lineal = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gamma = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

export function rgbAOklab({ r, g, b }: RGB): OKLab {
  const R = lineal(r / 255), G = lineal(g / 255), B = lineal(b / 255);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

function oklabALineal({ L, a, b }: OKLab) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export function hexAOklch(hex: string): OKLCH {
  const { L, a, b } = rgbAOklab(hexARgb(hex));
  return { L, C: Math.hypot(a, b), h: vuelta((Math.atan2(b, a) * 180) / Math.PI) };
}

/** Si el color cae fuera de sRGB reduce el croma, conservando luminosidad y tono. */
export function oklchAHex({ L, C, h }: OKLCH): string {
  const rad = (h * Math.PI) / 180;
  const probar = (c: number) => oklabALineal({ L, a: c * Math.cos(rad), b: c * Math.sin(rad) });
  const dentro = (v: number[]) => v.every((x) => x >= -0.0001 && x <= 1.0001);
  let rgb = probar(C);
  if (!dentro(rgb)) {
    let lo = 0, hi = C;
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      if (dentro(probar(mid))) lo = mid;
      else hi = mid;
    }
    rgb = probar(lo);
  }
  const [r, g, b] = rgb.map((v) => gamma(limitar(v, 0, 1)) * 255);
  return rgbAHex({ r, g, b });
}
