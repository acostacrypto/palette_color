import { rgbAHex, rgbAOklab } from "../color/convertir";

export type Muestra = { hex: string; x: number; y: number; proporcion: number };

/** Generador pseudoaleatorio con semilla: la misma imagen da siempre los mismos colores. */
export function mulberry32(semilla: number) {
  return () => {
    let t = (semilla += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const dist = (p: Float32Array, i: number, c: number[]) =>
  (p[i] - c[0]) ** 2 + (p[i + 1] - c[1]) ** 2 + (p[i + 2] - c[2]) ** 2;

function agrupar(p: Float32Array, k: number, azar: () => number) {
  const n = p.length / 3;
  const punto = (j: number) => [p[j * 3], p[j * 3 + 1], p[j * 3 + 2]];

  // Semillas k-means++: cada nueva se elige con probabilidad proporcional a su distancia.
  const centros = [punto(Math.floor(azar() * n))];
  const d2 = new Float64Array(n).fill(Infinity);
  while (centros.length < k) {
    let total = 0;
    for (let j = 0; j < n; j++) {
      d2[j] = Math.min(d2[j], dist(p, j * 3, centros[centros.length - 1]));
      total += d2[j];
    }
    if (total === 0) break;
    let r = azar() * total;
    let j = 0;
    while (j < n - 1 && (r -= d2[j]) > 0) j++;
    centros.push(punto(j));
  }

  const grupo = new Uint8Array(n);
  let inercia = 0;
  for (let vez = 0; vez < 30; vez++) {
    const suma = centros.map(() => [0, 0, 0, 0]);
    inercia = 0;
    for (let j = 0; j < n; j++) {
      let mejor = 0, md = Infinity;
      for (let c = 0; c < centros.length; c++) {
        const d = dist(p, j * 3, centros[c]);
        if (d < md) { md = d; mejor = c; }
      }
      grupo[j] = mejor;
      inercia += md;
      const s = suma[mejor];
      s[0] += p[j * 3]; s[1] += p[j * 3 + 1]; s[2] += p[j * 3 + 2]; s[3]++;
    }
    let movimiento = 0;
    suma.forEach((s, c) => {
      if (!s[3]) return;
      const nuevo = [s[0] / s[3], s[1] / s[3], s[2] / s[3]];
      movimiento += Math.hypot(nuevo[0] - centros[c][0], nuevo[1] - centros[c][1], nuevo[2] - centros[c][2]);
      centros[c] = nuevo;
    });
    if (movimiento < 1e-4) break;
  }
  return { centros, grupo, inercia };
}

/**
 * k-means en OKLab sobre los píxeles RGBA. Cada color devuelto es un píxel real,
 * con su posición (0–1) en la imagen. Ordenados de más a menos presentes.
 */
export function extraerColores(rgba: Uint8ClampedArray, ancho: number, k = 5, semilla = 7): Muestra[] {
  const alto = rgba.length / 4 / ancho;
  const indices: number[] = [];
  for (let i = 0; i < rgba.length / 4; i++) if (rgba[i * 4 + 3] >= 128) indices.push(i);
  if (!indices.length) return [];

  const p = new Float32Array(indices.length * 3);
  indices.forEach((i, j) => {
    const { L, a, b } = rgbAOklab({ r: rgba[i * 4], g: rgba[i * 4 + 1], b: rgba[i * 4 + 2] });
    p.set([L, a, b], j * 3);
  });

  const azar = mulberry32(semilla);
  let mejor = agrupar(p, k, azar);
  for (let intento = 1; intento < 3; intento++) {
    const otro = agrupar(p, k, azar);
    if (otro.inercia < mejor.inercia) mejor = otro;
  }
  const { centros, grupo } = mejor;

  const muestras: Muestra[] = [];
  centros.forEach((centro, c) => {
    const propios: number[] = [];
    let sx = 0, sy = 0, minima = Infinity;
    for (let j = 0; j < indices.length; j++) {
      if (grupo[j] !== c) continue;
      propios.push(j);
      sx += indices[j] % ancho;
      sy += Math.floor(indices[j] / ancho);
      minima = Math.min(minima, dist(p, j * 3, centro));
    }
    if (!propios.length) return;
    const cx = sx / propios.length, cy = sy / propios.length;
    // Entre los píxeles casi iguales al centroide, el más céntrico de la zona.
    const tolerancia = (Math.sqrt(minima) + 0.02) ** 2;
    let elegido = propios[0], md = Infinity;
    for (const j of propios) {
      if (dist(p, j * 3, centro) > tolerancia) continue;
      const d = (indices[j] % ancho - cx) ** 2 + (Math.floor(indices[j] / ancho) - cy) ** 2;
      if (d < md) { md = d; elegido = j; }
    }
    const i = indices[elegido];
    muestras.push({
      hex: rgbAHex({ r: rgba[i * 4], g: rgba[i * 4 + 1], b: rgba[i * 4 + 2] }),
      x: ((i % ancho) + 0.5) / ancho,
      y: (Math.floor(i / ancho) + 0.5) / alto,
      proporcion: propios.length / indices.length,
    });
  });
  return muestras.sort((a, b) => b.proporcion - a.proporcion);
}
