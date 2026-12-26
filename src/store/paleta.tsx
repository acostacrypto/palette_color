"use client";

import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ARMONIAS, Armonia, Casilla, regenerar } from "@/lib/color/armonias";
import { normalizarHex } from "@/lib/color/convertir";
import type { Modo } from "@/lib/color/tokens";

export type Guardada = { id: string; nombre: string };
type Estado = {
  casillas: Casilla[];
  armonia: Armonia;
  modo: Modo;
  seleccionado: number;
  guardada: Guardada | null;
};

const CLAVE = "matiz-estado";
const INICIAL: Estado = {
  casillas: ["#4f46e5", "#0f766e", "#f59e0b", "#db2777", "#0ea5e9"].map((hex) => ({ hex, bloqueado: false })),
  armonia: "analogas",
  modo: "claro",
  seleccionado: 0,
  guardada: null,
};

function leer(): Estado | null {
  try {
    const e = JSON.parse(localStorage.getItem(CLAVE) ?? "null") as Estado | null;
    const valido =
      e?.casillas?.length === 5 && e.casillas.every((c) => normalizarHex(c.hex) === c.hex) && e.armonia in ARMONIAS;
    return valido ? e : null;
  } catch {
    return null;
  }
}

function useCrearPaleta() {
  const [estado, setEstado] = useState<Estado>(INICIAL);
  const [listo, setListo] = useState(false);

  // localStorage solo existe en el navegador: se lee después de hidratar.
  useEffect(() => {
    const previo = leer();
    if (previo) setEstado(previo);
    setListo(true);
  }, []);
  useEffect(() => {
    if (listo) localStorage.setItem(CLAVE, JSON.stringify(estado));
  }, [estado, listo]);

  const acciones = useMemo(
    () => ({
      editar: (i: number, hex: string) =>
        setEstado((e) => ({ ...e, casillas: e.casillas.map((c, j) => (j === i ? { ...c, hex } : c)) })),
      bloquear: (i: number) =>
        setEstado((e) => ({
          ...e,
          casillas: e.casillas.map((c, j) => (j === i ? { ...c, bloqueado: !c.bloqueado } : c)),
        })),
      mover: (i: number, d: -1 | 1) =>
        setEstado((e) => {
          const j = i + d;
          if (j < 0 || j > 4) return e;
          const casillas = [...e.casillas];
          [casillas[i], casillas[j]] = [casillas[j], casillas[i]];
          const seleccionado = e.seleccionado === i ? j : e.seleccionado === j ? i : e.seleccionado;
          return { ...e, casillas, seleccionado };
        }),
      regenerar: () => setEstado((e) => ({ ...e, casillas: regenerar(e.casillas, e.armonia) })),
      armonizar: (armonia: Armonia, base?: string) =>
        setEstado((e) => ({ ...e, armonia, casillas: regenerar(e.casillas, armonia, Math.random, base) })),
      /** Reparte los colores entre las casillas sin bloquear. */
      aplicar: (colores: string[]) =>
        setEstado((e) => {
          const cola = [...colores];
          return { ...e, casillas: e.casillas.map((c) => (c.bloqueado ? c : { ...c, hex: cola.shift() ?? c.hex })) };
        }),
      abrir: (colores: string[], guardada: Guardada) =>
        setEstado((e) => ({ ...e, guardada, casillas: colores.map((hex) => ({ hex, bloqueado: false })) })),
      marcarGuardada: (guardada: Guardada | null) => setEstado((e) => ({ ...e, guardada })),
      seleccionar: (seleccionado: number) => setEstado((e) => ({ ...e, seleccionado })),
      cambiarModo: (modo: Modo) => setEstado((e) => ({ ...e, modo })),
    }),
    [],
  );

  const clave = estado.casillas.map((c) => c.hex).join();
  const colores = useMemo(() => clave.split(","), [clave]);
  return { ...estado, ...acciones, colores, listo };
}

const Contexto = createContext<ReturnType<typeof useCrearPaleta> | null>(null);

export function ProveedorPaleta({ children }: { children: ReactNode }) {
  const valor = useCrearPaleta();
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function usePaleta() {
  const v = useContext(Contexto);
  if (!v) throw new Error("Falta ProveedorPaleta");
  return v;
}

export function useCopiar() {
  const [copiado, setCopiado] = useState<string | null>(null);
  const copiar = useCallback(async (texto: string, id = texto) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(id);
      setTimeout(() => setCopiado((c) => (c === id ? null : c)), 1500);
    } catch {
      window.prompt("No se pudo usar el portapapeles. Copia manualmente:", texto);
    }
  }, []);
  return { copiado, copiar };
}
