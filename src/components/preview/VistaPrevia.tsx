"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { CSSProperties, useState } from "react";
import { Modo, crearTokens } from "@/lib/color/tokens";
import { usePaleta } from "@/store/paleta";
import { AppMovil } from "./AppMovil";
import { Dashboard } from "./Dashboard";
import { Landing } from "./Landing";

const VISTAS = { landing: ["Landing", Landing], dashboard: ["Dashboard", Dashboard], movil: ["App móvil", AppMovil] } as const;
type Vista = keyof typeof VISTAS;

export function VistaPrevia() {
  const { colores, modo, cambiarModo } = usePaleta();
  const [vista, setVista] = useState<Vista>("landing");
  const Componente = VISTAS[vista][1];
  const variables = Object.fromEntries(
    Object.entries(crearTokens(colores, modo)).map(([k, v]) => [`--m-${k}`, v]),
  ) as CSSProperties;

  return (
    <MotionConfig reducedMotion="user">
      <section aria-label="Vista previa" className="min-w-0">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm font-medium">
          <div role="tablist" aria-label="Ejemplo" className="isolate flex rounded-full bg-white p-1">
            {(Object.keys(VISTAS) as Vista[]).map((id) => (
              <button key={id} role="tab" aria-selected={vista === id} onClick={() => setVista(id)} className={`relative rounded-full px-4 py-1 ${vista === id ? "text-white" : "text-zinc-600"}`}>
                {vista === id && <motion.span layoutId="vista" className="absolute inset-0 -z-10 rounded-full bg-zinc-900" />}
                <span className="relative">{VISTAS[id][0]}</span>
              </button>
            ))}
          </div>
          <div role="group" aria-label="Modo de color" className="isolate flex rounded-full bg-white p-1">
            {([["claro", "☀ Claro"], ["oscuro", "☾ Oscuro"]] as [Modo, string][]).map(([m, texto]) => (
              <button key={m} aria-pressed={modo === m} onClick={() => cambiarModo(m)} className={`relative rounded-full px-3 py-1 ${modo === m ? "text-white" : "text-zinc-600"}`}>
                {modo === m && <motion.span layoutId="modo" className="absolute inset-0 -z-10 rounded-full bg-zinc-900" />}
                <span className="relative">{texto}</span>
              </button>
            ))}
          </div>
        </div>
        <div data-testid="lienzo" style={variables} className="lienzo @container h-[760px] overflow-auto rounded-2xl border border-zinc-200 bg-pv-fondo text-pv-texto">
          <AnimatePresence mode="wait">
            <motion.div
              key={vista}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="min-h-full"
            >
              <Componente />
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </MotionConfig>
  );
}
