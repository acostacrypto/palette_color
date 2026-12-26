import { contraste } from "./contraste";
import { Escala, PASOS, escalaNeutra, generarEscala, pasoBase } from "./escala";

export const ROLES = ["primario", "secundario", "acento", "apoyo-1", "apoyo-2"] as const;
export type Rol = (typeof ROLES)[number];
export const NOMBRE_ROL: Record<Rol, string> = {
  primario: "Primario",
  secundario: "Secundario",
  acento: "Acento",
  "apoyo-1": "Apoyo 1",
  "apoyo-2": "Apoyo 2",
};

export type Modo = "claro" | "oscuro";
export type Tokens = Record<string, string>;
export type Escalas = Record<Rol | "neutro", Escala>;

export function crearEscalas(colores: string[]): Escalas {
  const roles = Object.fromEntries(ROLES.map((r, i) => [r, generarEscala(colores[i])]));
  return { ...roles, neutro: escalaNeutra(colores[0]) } as Escalas;
}

/** Texto para colocar encima de `fondo`. Siempre alcanza al menos AA. */
function sobre(fondo: string, neutro: Escala): string {
  const opciones = ["#ffffff", neutro[950]];
  const mejor = opciones.sort((a, b) => contraste(b, fondo) - contraste(a, fondo))[0];
  return contraste(mejor, fondo) >= 4.5 ? mejor : "#000000";
}

/** En modo oscuro los colores muy densos se aclaran para no perderse en el fondo. */
function paraModo(hex: string, escala: Escala, modo: Modo): string {
  if (modo === "claro") return hex;
  return PASOS.indexOf(pasoBase(hex)) >= PASOS.indexOf(500) ? escala[400] : hex;
}

/** El primer paso de la escala que se lee como texto sobre `fondo`. */
function legible(escala: Escala, fondo: string, modo: Modo): string {
  const orden = modo === "claro" ? [500, 600, 700, 800, 900, 950] : [400, 300, 200, 100, 50];
  const paso = orden.find((p) => contraste(escala[p as keyof Escala], fondo) >= 4.5);
  return escala[(paso ?? orden[orden.length - 1]) as keyof Escala];
}

export function crearTokens(colores: string[], modo: Modo): Tokens {
  const e = crearEscalas(colores);
  const n = e.neutro;
  const claro = modo === "claro";
  const fondo = claro ? n[50] : n[950];
  const tokens: Tokens = {
    fondo,
    superficie: claro ? "#ffffff" : n[900],
    "superficie-2": claro ? n[100] : n[800],
    borde: claro ? n[200] : n[800],
    texto: claro ? n[900] : n[50],
    "texto-suave": claro ? n[600] : n[400],
    enlace: legible(e.primario, fondo, modo),
    "primario-suave": claro ? e.primario[100] : e.primario[900],
    "sobre-primario-suave": claro ? e.primario[900] : e.primario[100],
  };
  ROLES.forEach((rol, i) => {
    const color = paraModo(colores[i], e[rol], modo);
    tokens[rol] = color;
    tokens[`sobre-${rol}`] = sobre(color, n);
  });
  return tokens;
}

export type Par = { id: string; nombre: string; texto: string; fondo: string; rol?: number };

/** Los pares texto/fondo que usa la vista previa, más los colores de la paleta usados como texto (tienen `rol`). */
export function paresDeContraste(colores: string[], modo: Modo): Par[] {
  const t = crearTokens(colores, modo);
  const par = (nombre: string, texto: string, fondo: string, rol?: number): Par => ({
    id: nombre, nombre, texto: t[texto] ?? texto, fondo: t[fondo], rol,
  });
  return [
    par("Texto sobre fondo", "texto", "fondo"),
    par("Texto suave sobre fondo", "texto-suave", "fondo"),
    par("Texto suave sobre superficie", "texto-suave", "superficie"),
    par("Enlace sobre fondo", "enlace", "fondo"),
    par("Botón primario", "sobre-primario", "primario"),
    par("Botón secundario", "sobre-secundario", "secundario"),
    par("Etiqueta de acento", "sobre-acento", "acento"),
    ...ROLES.slice(0, 3).map((rol, i) => par(`${NOMBRE_ROL[rol]} como texto`, rol, "fondo", i)),
  ];
}
