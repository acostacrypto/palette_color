import { PASOS } from "../color/escala";
import { ROLES, crearEscalas, crearTokens } from "../color/tokens";

const NOMBRES = [...ROLES, "neutro"] as const;

function variables(colores: string[]) {
  const escalas = crearEscalas(colores);
  const lineasEscala = NOMBRES.flatMap((n) => PASOS.map((p) => `  --color-${n}-${p}: ${escalas[n][p]};`));
  const tokens = (modo: "claro" | "oscuro") =>
    Object.entries(crearTokens(colores, modo)).map(([k, v]) => `  --${k}: ${v};`);
  return { escalas, lineasEscala, claro: tokens("claro"), oscuro: tokens("oscuro") };
}

export function exportarCss(colores: string[]): string {
  const v = variables(colores);
  return [
    "/* Generado con Matiz */",
    ":root {",
    ...v.lineasEscala,
    "",
    ...v.claro,
    "}",
    "",
    ".dark {",
    ...v.oscuro,
    "}",
    "",
  ].join("\n");
}

export function exportarTailwindV4(colores: string[]): string {
  const v = variables(colores);
  return [
    '@import "tailwindcss";',
    "",
    "@custom-variant dark (&:where(.dark, .dark *));",
    "",
    "@theme {",
    ...v.lineasEscala,
    "}",
    "",
    "@theme inline {",
    ...Object.keys(crearTokens(colores, "claro")).map((k) => `  --color-ui-${k}: var(--${k});`),
    "}",
    "",
    ":root {",
    ...v.claro,
    "}",
    "",
    ".dark {",
    ...v.oscuro,
    "}",
    "",
  ].join("\n");
}

export function exportarTailwindV3(colores: string[]): string {
  const escalas = crearEscalas(colores);
  const colors = Object.fromEntries(NOMBRES.map((n) => [n, escalas[n]]));
  return [
    "// tailwind.config.ts",
    'import type { Config } from "tailwindcss";',
    "",
    "const config: Config = {",
    '  darkMode: "class",',
    '  content: ["./src/**/*.{ts,tsx,html}"],',
    "  theme: {",
    "    extend: {",
    `      colors: ${JSON.stringify(colors, null, 2).replace(/\n/g, "\n      ")},`,
    "    },",
    "  },",
    "};",
    "",
    "export default config;",
    "",
  ].join("\n");
}

/** Formato de tokens del W3C Design Tokens Community Group ($type / $value). */
export function exportarJson(colores: string[]): string {
  const escalas = crearEscalas(colores);
  const token = (v: string) => ({ $type: "color", $value: v });
  const grupo = (o: Record<string, string>) =>
    Object.fromEntries(Object.entries(o).map(([k, v]) => [k, token(v)]));
  return JSON.stringify(
    {
      color: Object.fromEntries(NOMBRES.map((n) => [n, grupo(escalas[n])])),
      tema: {
        claro: grupo(crearTokens(colores, "claro")),
        oscuro: grupo(crearTokens(colores, "oscuro")),
      },
    },
    null,
    2,
  );
}

export const FORMATOS = [
  { id: "css", nombre: "Variables CSS", archivo: "matiz.css", generar: exportarCss },
  { id: "tw4", nombre: "Tailwind v4", archivo: "globals.css", generar: exportarTailwindV4 },
  { id: "tw3", nombre: "Tailwind v3", archivo: "tailwind.config.ts", generar: exportarTailwindV3 },
  { id: "json", nombre: "Tokens JSON", archivo: "tokens.json", generar: exportarJson },
] as const;
