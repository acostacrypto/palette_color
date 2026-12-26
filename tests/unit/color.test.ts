import { describe, expect, it } from "vitest";
import { generarArmonia, regenerar } from "@/lib/color/armonias";
import { contraste, evaluar, sugerir } from "@/lib/color/contraste";
import { hexAHsl, hexAOklch, hslAHex, normalizarHex, oklchAHex } from "@/lib/color/convertir";
import { PASOS, generarEscala, pasoBase } from "@/lib/color/escala";
import { crearTokens, paresDeContraste } from "@/lib/color/tokens";
import { exportarJson, exportarTailwindV3 } from "@/lib/exportar";
import { extraerColores, mulberry32 } from "@/lib/extraccion/kmeans";

const MUESTRAS = ["#000000", "#ffffff", "#ff0000", "#3b82f6", "#f2a93b", "#2f6b4f", "#808080", "#fefce8", "#0b0b14"];

describe("conversiones", () => {
  it("normaliza HEX", () => {
    expect(normalizarHex("ABC")).toBe("#aabbcc");
    expect(normalizarHex("#12345")).toBeNull();
  });
  it("ida y vuelta por HSL y OKLCH", () => {
    for (const c of MUESTRAS) {
      expect(hslAHex(hexAHsl(c))).toBe(c);
      expect(oklchAHex(hexAOklch(c))).toBe(c);
    }
  });
});

describe("contraste WCAG", () => {
  it("valores de referencia", () => {
    expect(contraste("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contraste("#767676", "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(evaluar(contraste("#777777", "#ffffff")).aa).toBe(false);
  });
  it("la sugerencia cumple el objetivo", () => {
    for (const c of MUESTRAS)
      for (const objetivo of [4.5, 7]) expect(contraste(sugerir(c, "#fafafa", objetivo)!, "#fafafa")).toBeGreaterThanOrEqual(objetivo);
  });
});

describe("escala 50–950", () => {
  it("conserva el color base y oscurece sin saltos hacia atrás", () => {
    for (const c of MUESTRAS) {
      const e = generarEscala(c);
      expect(e[pasoBase(c)]).toBe(c);
      const luces = PASOS.map((p) => hexAOklch(e[p]).L);
      luces.slice(1).forEach((l, i) => expect(l).toBeLessThanOrEqual(luces[i] + 0.004));
    }
  });
});

describe("armonías", () => {
  it("la complementaria gira el tono 180°", () => {
    const [base, comp] = generarArmonia("#3b82f6", "complementarias");
    expect(base).toBe("#3b82f6");
    expect(Math.abs(hexAHsl(comp).h - hexAHsl(base).h)).toBeCloseTo(180, 0);
  });
  it("regenerar respeta los bloqueados", () => {
    const casillas = ["#111111", "#3b82f6", "#333333", "#c2410c", "#555555"].map((hex, i) => ({ hex, bloqueado: i === 1 || i === 3 }));
    const nuevas = regenerar(casillas, "triadicas", mulberry32(1));
    expect(nuevas[1]).toEqual(casillas[1]);
    expect(nuevas[3]).toEqual(casillas[3]);
    expect(nuevas[0].hex).not.toBe("#111111");
  });
});

describe("tokens y exportación", () => {
  it("el texto sobre cada color siempre alcanza AA en ambos modos", () => {
    const azar = mulberry32(3);
    for (let n = 0; n < 40; n++) {
      const colores = generarArmonia(oklchAHex({ L: azar(), C: azar() * 0.25, h: azar() * 360 }), "analogas", azar);
      for (const modo of ["claro", "oscuro"] as const) {
        const t = crearTokens(colores, modo);
        expect(contraste(t.texto, t.fondo)).toBeGreaterThanOrEqual(7);
        for (const p of paresDeContraste(colores, modo).filter((p) => p.rol === undefined))
          expect(contraste(p.texto, p.fondo), `${p.nombre} ${modo} ${colores}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
  it("genera JSON y configuración válidos", () => {
    const c = generarArmonia("#c2410c", "analogas");
    expect(JSON.parse(exportarJson(c)).color.primario["500"].$type).toBe("color");
    expect(exportarTailwindV3(c)).toContain('"950"');
  });
});

describe("k-means", () => {
  it("encuentra los 5 colores y apunta a un píxel de ese color", () => {
    const franjas = [[220, 30, 30], [30, 160, 60], [30, 60, 200], [240, 200, 40], [20, 20, 20]];
    const ancho = 50, alto = 20;
    const rgba = new Uint8ClampedArray(ancho * alto * 4);
    for (let i = 0; i < ancho * alto; i++) rgba.set([...franjas[Math.floor((i % ancho) / 10)], 255], i * 4);
    const r = extraerColores(rgba, ancho);
    expect(r).toHaveLength(5);
    for (const m of r) {
      const i = (Math.floor(m.y * alto) * ancho + Math.floor(m.x * ancho)) * 4;
      expect(m.hex).toBe("#" + [...rgba.slice(i, i + 3)].map((v) => v.toString(16).padStart(2, "0")).join(""));
      expect(m.proporcion).toBeCloseTo(0.2);
    }
  });
  it("no inventa colores si hay menos de 5 e ignora la transparencia", () => {
    const rgba = new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 255, 255, 0, 255, 0, 0, 255, 0, 0, 255]);
    expect(extraerColores(rgba, 2).map((m) => m.hex).sort()).toEqual(["#0000ff", "#ff0000"]);
  });
});
