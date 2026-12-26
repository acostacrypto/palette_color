"use client";

import { useState } from "react";
import { ARMONIAS, Armonia } from "@/lib/color/armonias";
import { normalizarHex } from "@/lib/color/convertir";
import { usePaleta } from "@/store/paleta";

export function Generador() {
  const { colores, armonia, armonizar, regenerar } = usePaleta();
  // null = seguir al color primario; texto = lo que escribió el usuario.
  const [texto, setTexto] = useState<string | null>(null);
  const base = normalizarHex(texto ?? colores[0]);

  return (
    <div className="my-3 flex flex-wrap items-center gap-2 text-sm">
      <label className="flex items-center gap-2 rounded-full border border-zinc-300 bg-white py-1 pl-1 pr-3">
        <input
          type="color"
          aria-label="Color de partida"
          value={base ?? colores[0]}
          onChange={(e) => setTexto(e.target.value)}
          className="size-7 cursor-pointer rounded-full border-0 bg-transparent p-0"
        />
        <span className="text-zinc-500">Partir de</span>
        <input
          aria-label="HEX de partida"
          value={texto ?? colores[0]}
          onChange={(e) => setTexto(e.target.value)}
          spellCheck={false}
          className={`w-20 font-mono uppercase outline-none ${base ? "" : "text-red-600"}`}
        />
      </label>
      <div className="flex flex-wrap gap-1">
        {(Object.keys(ARMONIAS) as Armonia[]).map((id) => (
          <button
            key={id}
            disabled={!base}
            aria-pressed={armonia === id}
            onClick={() => { armonizar(id, base!); setTexto(null); }}
            className={`rounded-full px-3 py-1.5 font-medium transition-colors ${
              armonia === id ? "bg-zinc-900 text-white" : "bg-white text-zinc-600 hover:bg-zinc-200"
            }`}
          >
            {ARMONIAS[id]}
          </button>
        ))}
      </div>
      <button onClick={regenerar} className="ml-auto flex items-center gap-2 rounded-full px-3 py-1.5 font-medium text-zinc-600 hover:bg-zinc-200">
        Regenerar
        <kbd className="rounded-md border border-zinc-300 bg-white px-2 text-xs">espacio</kbd>
      </button>
    </div>
  );
}
