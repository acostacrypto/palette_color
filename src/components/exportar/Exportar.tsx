"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { FORMATOS } from "@/lib/exportar";
import { useCopiar, usePaleta } from "@/store/paleta";

export function Exportar({ onCerrar }: { onCerrar: () => void }) {
  const { colores } = usePaleta();
  const [id, setId] = useState<(typeof FORMATOS)[number]["id"]>("css");
  const { copiado, copiar } = useCopiar();
  const formato = FORMATOS.find((f) => f.id === id)!;
  const codigo = formato.generar(colores);

  return (
    <Modal titulo="Exportar design system" onCerrar={onCerrar} ancho="max-w-3xl">
      <div role="tablist" className="mb-3 flex flex-wrap gap-1 text-sm font-medium">
        {FORMATOS.map((f) => (
          <button key={f.id} role="tab" aria-selected={id === f.id} onClick={() => setId(f.id)} className={`rounded-full px-3 py-1.5 ${id === f.id ? "bg-zinc-900 text-white" : "bg-zinc-100"}`}>
            {f.nombre}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between rounded-t-xl bg-zinc-800 px-4 py-2 text-xs text-zinc-300">
        <span className="font-mono">{formato.archivo}</span>
        <button onClick={() => copiar(codigo, id)} className="rounded-full bg-white px-4 py-1 font-semibold text-zinc-900">
          {copiado === id ? "✓ Copiado" : "Copiar"}
        </button>
      </div>
      <pre tabIndex={0} data-testid="codigo" className="max-h-[55vh] overflow-auto rounded-b-xl bg-zinc-900 p-4 text-xs leading-relaxed text-zinc-100">
        {codigo}
      </pre>
    </Modal>
  );
}
