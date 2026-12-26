"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePaleta } from "@/store/paleta";

type Item = { id: string; nombre: string; colores: string[] };

export function Lista({ paletas }: { paletas: Item[] }) {
  const router = useRouter();
  const { abrir, guardada, marcarGuardada } = usePaleta();
  const [confirmar, setConfirmar] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function borrar(id: string) {
    const r = await fetch(`/api/paletas/${id}`, { method: "DELETE" });
    if (!r.ok) return setError((await r.json()).error);
    if (guardada?.id === id) marcarGuardada(null);
    setConfirmar(null);
    router.refresh();
  }

  if (!paletas.length)
    return (
      <p className="text-zinc-500">
        Todavía no tienes paletas. <Link href="/" className="font-semibold underline">Crea la primera</Link>.
      </p>
    );

  return (
    <>
      {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence>
          {paletas.map((p) => (
            <motion.li key={p.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} whileHover={{ y: -4 }} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
              <div className="flex h-28">
                {p.colores.map((c, i) => <span key={i} className="flex-1 transition-[flex] hover:flex-[2]" style={{ background: c }} title={c} />)}
              </div>
              <div className="flex items-center gap-2 p-3 text-sm">
                <h2 className="mr-auto truncate font-semibold">{p.nombre}</h2>
                {confirmar === p.id ? (
                  <>
                    <button onClick={() => borrar(p.id)} className="font-semibold text-red-700">Sí, eliminar</button>
                    <button onClick={() => setConfirmar(null)} className="text-zinc-500">No</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => setConfirmar(p.id)} aria-label={`Eliminar ${p.nombre}`} className="text-zinc-400 hover:text-red-700">Eliminar</button>
                    <button onClick={() => { abrir(p.colores, { id: p.id, nombre: p.nombre }); router.push("/"); }} aria-label={`Abrir ${p.nombre}`} className="rounded-full bg-zinc-900 px-3 py-1 font-medium text-white">
                      Abrir
                    </button>
                  </>
                )}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
