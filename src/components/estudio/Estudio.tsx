"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Contraste } from "@/components/contraste/Contraste";
import { Editor } from "@/components/editor/Editor";
import { Exportar } from "@/components/exportar/Exportar";
import { Extractor } from "@/components/extractor/Extractor";
import { VistaPrevia } from "@/components/preview/VistaPrevia";
import { contraste } from "@/lib/color/contraste";
import { paresDeContraste } from "@/lib/color/tokens";
import { usePaleta } from "@/store/paleta";
import { BarraPaleta } from "./BarraPaleta";
import { Generador } from "./Generador";
import { Guardar } from "./Guardar";
import { useEspacio } from "./useEspacio";

const PANELES = { editor: "Editar", imagen: "Imagen", contraste: "Contraste" } as const;
type Panel = keyof typeof PANELES;

export function Estudio({ conSesion }: { conSesion: boolean }) {
  const { colores, regenerar, guardada } = usePaleta();
  const [panel, setPanel] = useState<Panel>("editor");
  const [modal, setModal] = useState<"exportar" | "guardar" | null>(null);
  useEspacio(regenerar);

  const fallos = (["claro", "oscuro"] as const)
    .flatMap((m) => paresDeContraste(colores, m))
    .filter((p) => contraste(p.texto, p.fondo) < 4.5).length;

  return (
    <main className="mx-auto max-w-[1600px] px-4 pb-10 sm:px-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold tracking-tight">{guardada?.nombre ?? "Paleta sin guardar"}</h1>
        <div className="flex gap-2 text-sm font-medium">
          <button onClick={() => setModal("guardar")} className="rounded-full border border-zinc-300 bg-white px-4 py-1.5 hover:bg-zinc-50">
            Guardar
          </button>
          <button onClick={() => setModal("exportar")} className="rounded-full bg-zinc-900 px-4 py-1.5 text-white hover:bg-zinc-700">
            Exportar
          </button>
        </div>
      </div>

      <BarraPaleta onEditar={() => setPanel("editor")} />
      <Generador />

      <div className="grid items-start gap-4 lg:grid-cols-[390px_minmax(0,1fr)]">
        <section className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div role="tablist" aria-label="Herramientas" className="isolate mb-4 grid grid-cols-3 rounded-xl bg-zinc-100 p-1 text-sm font-medium">
            {(Object.keys(PANELES) as Panel[]).map((id) => (
              <button
                key={id}
                role="tab"
                aria-selected={panel === id}
                onClick={() => setPanel(id)}
                className={`relative rounded-lg py-1.5 ${panel === id ? "text-zinc-950" : "text-zinc-500"}`}
              >
                {panel === id && <motion.span layoutId="panel" className="absolute inset-0 -z-10 rounded-lg bg-white shadow-sm" />}
                <span className="relative">
                  {PANELES[id]}
                  {id === "contraste" && fallos > 0 && (
                    <span title={`${fallos} pares no pasan AA`} className="ml-1.5 rounded-full bg-amber-200 px-1.5 text-xs text-amber-900">
                      {fallos}
                    </span>
                  )}
                </span>
              </button>
            ))}
          </div>
          {/* Los tres siguen montados para no perder la imagen ni el par elegido. */}
          <div hidden={panel !== "editor"}><Editor /></div>
          <div hidden={panel !== "imagen"}><Extractor /></div>
          <div hidden={panel !== "contraste"}><Contraste /></div>
        </section>
        <VistaPrevia />
      </div>

      {modal === "exportar" && <Exportar onCerrar={() => setModal(null)} />}
      {modal === "guardar" && <Guardar conSesion={conSesion} onCerrar={() => setModal(null)} />}
    </main>
  );
}
