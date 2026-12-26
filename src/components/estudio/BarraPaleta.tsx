"use client";

import { motion } from "framer-motion";
import { contraste } from "@/lib/color/contraste";
import { NOMBRE_ROL, ROLES } from "@/lib/color/tokens";
import { useCopiar, usePaleta } from "@/store/paleta";

function Candado({ cerrado }: { cerrado: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d={cerrado ? "M8 11V8a4 4 0 0 1 8 0v3" : "M8 11V8a4 4 0 0 1 7.5-2"} />
    </svg>
  );
}

export function BarraPaleta({ onEditar }: { onEditar: () => void }) {
  const { casillas, seleccionado, seleccionar, bloquear, mover } = usePaleta();
  const { copiado, copiar } = useCopiar();
  const boton = "rounded-lg p-1.5 hover:bg-current/15 disabled:opacity-25";

  return (
    <ul className="grid h-auto overflow-hidden rounded-2xl sm:h-44 sm:grid-cols-5">
      {casillas.map((c, i) => {
        const tinta = contraste("#ffffff", c.hex) > contraste("#000000", c.hex) ? "#ffffff" : "#000000";
        const rol = NOMBRE_ROL[ROLES[i]];
        return (
          <li
            key={ROLES[i]}
            data-casilla={i}
            data-hex={c.hex}
            className="relative flex items-center justify-between gap-2 p-3 transition-colors duration-500 sm:flex-col sm:items-stretch"
            style={{ background: c.hex, color: tinta }}
          >
            <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider">
              {rol}
              <motion.button
                whileTap={{ scale: 0.8 }}
                onClick={() => bloquear(i)}
                aria-pressed={c.bloqueado}
                aria-label={`${c.bloqueado ? "Desbloquear" : "Bloquear"} ${rol}`}
                className={`${boton} ${c.bloqueado ? "bg-current/20" : "opacity-60"}`}
              >
                <Candado cerrado={c.bloqueado} />
              </motion.button>
            </div>
            <div className="flex items-end justify-between gap-1">
              <button
                onClick={() => copiar(c.hex, ROLES[i])}
                title="Copiar HEX"
                className="rounded font-mono text-lg font-semibold uppercase"
              >
                {copiado === ROLES[i] ? "¡Copiado!" : c.hex}
              </button>
              <div className="flex text-sm">
                <button className={boton} onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Mover ${rol} a la izquierda`}>←</button>
                <button className={boton} onClick={() => mover(i, 1)} disabled={i === 4} aria-label={`Mover ${rol} a la derecha`}>→</button>
                <button className={boton} onClick={() => { seleccionar(i); onEditar(); }} aria-label={`Editar ${rol}`}>✎</button>
              </div>
            </div>
            {seleccionado === i && (
              <motion.span layoutId="elegida" className="absolute inset-x-3 bottom-0 h-1 rounded-t-full bg-current" />
            )}
          </li>
        );
      })}
    </ul>
  );
}
