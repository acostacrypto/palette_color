"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { HSL, hexAHsl, hexARgb, hslAHex, limitar, normalizarHex, rgbAHex } from "@/lib/color/convertir";
import { contraste } from "@/lib/color/contraste";
import { PASOS, generarEscala, pasoBase } from "@/lib/color/escala";
import { NOMBRE_ROL, ROLES } from "@/lib/color/tokens";
import { useCopiar, usePaleta } from "@/store/paleta";

const campo = "w-full rounded-lg border border-zinc-300 px-2 py-1.5 font-mono text-sm";

export function Editor() {
  const { colores, seleccionado: i, seleccionar, editar } = usePaleta();
  const hex = colores[i];
  const rgb = hexARgb(hex);
  const { copiado, copiar } = useCopiar();

  const [texto, setTexto] = useState(hex);
  // El HSL se guarda aparte: pasar por HEX redondea y en los grises pierde el tono.
  const [hsl, setHsl] = useState<HSL>(() => hexAHsl(hex));
  useEffect(() => {
    setTexto((t) => (normalizarHex(t) === hex ? t : hex));
    setHsl((h) => (hslAHex(h) === hex ? h : hexAHsl(hex)));
  }, [hex, i]);

  const cambiarHsl = (parte: Partial<HSL>) => {
    const nuevo = { ...hsl, ...parte };
    setHsl(nuevo);
    editar(i, hslAHex(nuevo));
  };

  const escala = generarEscala(hex);
  const base = pasoBase(hex);
  const rol = NOMBRE_ROL[ROLES[i]];
  const h = Math.round(hsl.h), s = Math.round(hsl.s), l = Math.round(hsl.l);
  const pistas = {
    h: "linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)",
    s: `linear-gradient(90deg,hsl(${h} 0% ${l}%),hsl(${h} 100% ${l}%))`,
    l: `linear-gradient(90deg,#000,hsl(${h} ${s}% 50%),#fff)`,
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2" role="group" aria-label="Color que se edita">
        {colores.map((c, j) => (
          <button
            key={j}
            aria-label={NOMBRE_ROL[ROLES[j]]}
            aria-pressed={i === j}
            onClick={() => seleccionar(j)}
            className={`h-9 flex-1 rounded-lg transition-all ${i === j ? "ring-2 ring-zinc-900 ring-offset-2" : ""}`}
            style={{ background: c }}
          />
        ))}
      </div>

      <div className="grid grid-cols-[auto_1fr] items-end gap-3">
        <input type="color" aria-label={`Selector de ${rol}`} value={hex} onChange={(e) => editar(i, e.target.value)} className="h-10 w-14 cursor-pointer" />
        <label className="text-xs font-medium text-zinc-500">
          HEX
          <input
            value={texto}
            spellCheck={false}
            onChange={(e) => {
              setTexto(e.target.value);
              const v = normalizarHex(e.target.value);
              // Con 3 dígitos se espera a salir del campo para no cortar la escritura.
              if (v && e.target.value.replace("#", "").length === 6) editar(i, v);
            }}
            onBlur={() => {
              const v = normalizarHex(texto);
              if (v) editar(i, v);
              setTexto(v ?? hex);
            }}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            className={`${campo} mt-1 uppercase text-zinc-900`}
          />
        </label>
      </div>

      <fieldset className="grid grid-cols-3 gap-2">
        <legend className="mb-1 text-xs font-medium text-zinc-500">RGB</legend>
        {(["r", "g", "b"] as const).map((k) => (
          <input
            key={k}
            type="number"
            min={0}
            max={255}
            aria-label={k.toUpperCase()}
            value={rgb[k]}
            onChange={(e) => editar(i, rgbAHex({ ...rgb, [k]: limitar(Math.round(+e.target.value || 0), 0, 255) }))}
            className={campo}
          />
        ))}
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="mb-1 text-xs font-medium text-zinc-500">HSL</legend>
        {([["h", "Tono", 360], ["s", "Saturación", 100], ["l", "Luminosidad", 100]] as const).map(([k, nombre, max]) => (
          <div key={k} className="grid grid-cols-[1fr_4.5rem] items-center gap-2">
            <input
              type="range"
              min={0}
              max={max}
              aria-label={nombre}
              value={Math.round(hsl[k])}
              onChange={(e) => cambiarHsl({ [k]: +e.target.value })}
              className="h-3 w-full appearance-none rounded-full [&::-moz-range-thumb]:size-4 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-zinc-900 [&::-webkit-slider-thumb]:shadow"
              style={{ background: pistas[k] }}
            />
            <input
              type="number"
              min={0}
              max={max}
              aria-label={`${nombre} (número)`}
              value={Math.round(hsl[k])}
              onChange={(e) => cambiarHsl({ [k]: limitar(+e.target.value || 0, 0, max) })}
              className={campo}
            />
          </div>
        ))}
      </fieldset>

      <div>
        <h3 className="mb-2 text-xs font-medium text-zinc-500">Escala de {rol.toLowerCase()} · clic para copiar</h3>
        <ul className="overflow-hidden rounded-xl" data-testid="escala">
          {PASOS.map((p, n) => (
            <motion.li key={p} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: n * 0.02 }}>
              <button
                onClick={() => copiar(escala[p], `${p}`)}
                className="flex w-full justify-between px-3 py-1.5 font-mono text-xs uppercase transition-colors duration-500"
                style={{
                  background: escala[p],
                  color: contraste("#ffffff", escala[p]) > contraste("#000000", escala[p]) ? "#fff" : "#000",
                }}
              >
                <span>{p}{p === base && " · base"}</span>
                <span>{copiado === `${p}` ? "¡Copiado!" : escala[p]}</span>
              </button>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}
