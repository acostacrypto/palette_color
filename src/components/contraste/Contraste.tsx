"use client";

import { useState } from "react";
import { contraste, evaluar, formatear, sugerir } from "@/lib/color/contraste";
import { normalizarHex } from "@/lib/color/convertir";
import { Par, paresDeContraste } from "@/lib/color/tokens";
import { usePaleta } from "@/store/paleta";

function Sello({ ok, children }: { ok: boolean; children: string }) {
  return (
    <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${ok ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}>
      {ok ? "✓" : "✕"} {children}
    </span>
  );
}

function Fila({ par, onAplicar }: { par: Par; onAplicar?: (hex: string) => void }) {
  const ratio = contraste(par.texto, par.fondo);
  const r = evaluar(ratio);
  const alternativa = r.aa ? null : sugerir(par.texto, par.fondo);
  return (
    <li className={`rounded-xl border p-2 ${r.aa ? "border-zinc-200" : "border-amber-400 bg-amber-50"}`}>
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg border border-black/10 text-lg font-semibold" style={{ color: par.texto, background: par.fondo }}>
          Aa
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{par.nombre}</p>
          <div className="mt-1 flex gap-1"><Sello ok={r.aa}>AA</Sello><Sello ok={r.aaa}>AAA</Sello></div>
        </div>
        <span className="font-mono text-sm tabular-nums">{formatear(ratio)}:1</span>
      </div>
      {!r.aa && (
        <p className="mt-2 text-xs text-amber-900">
          ⚠ No pasa AA para texto normal{r.aaGrande ? " (sí para texto grande)" : ""}.
          {alternativa && <> Para texto usa <span className="font-mono uppercase">{alternativa}</span>.</>}
          {alternativa && onAplicar && (
            <button onClick={() => onAplicar(alternativa)} className="ml-1 font-semibold underline">Aplicar a la paleta</button>
          )}
        </p>
      )}
    </li>
  );
}

function ParLibre() {
  const { colores } = usePaleta();
  const [texto, setTexto] = useState("#18181b");
  const [fondo, setFondo] = useState<string | null>(null);
  const bg = fondo ?? colores[2];
  const t = normalizarHex(texto), f = normalizarHex(bg);
  const ratio = t && f ? contraste(t, f) : null;
  const r = ratio ? evaluar(ratio) : null;
  const opciones = [...colores, "#ffffff", "#000000"];
  const lados = [["Texto", texto, setTexto, t], ["Fondo", bg, setFondo, f]] as const;

  return (
    <div className="space-y-2 rounded-xl border border-zinc-200 p-3">
      <h3 className="text-sm font-semibold">Comprobar cualquier par</h3>
      {lados.map(([nombre, valor, cambiar, ok]) => (
        <div key={nombre} className="flex items-center gap-2 text-sm">
          <span className="w-12 text-zinc-500">{nombre}</span>
          <input
            aria-label={`HEX de ${nombre.toLowerCase()}`}
            value={valor}
            onChange={(e) => cambiar(e.target.value)}
            className={`w-20 rounded-md border px-1.5 py-1 font-mono text-xs uppercase ${ok ? "border-zinc-300" : "border-red-500"}`}
          />
          {opciones.map((c, i) => (
            <button key={i} aria-label={`${nombre} ${c}`} onClick={() => cambiar(c)} className="size-5 rounded-full border border-black/15" style={{ background: c }} />
          ))}
        </div>
      ))}
      {ratio && r && (
        <div data-testid="par-libre">
          <div className="rounded-lg p-3" style={{ color: t!, background: f! }}>
            <p className="text-2xl font-bold">Texto grande</p>
            <p className="text-sm">Texto normal de ejemplo para leer con calma.</p>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1">
            <span className="mr-auto font-mono text-sm">{formatear(ratio)}:1</span>
            <Sello ok={r.aa}>AA</Sello><Sello ok={r.aaa}>AAA</Sello>
            <Sello ok={r.aaGrande}>AA grande</Sello><Sello ok={r.aaaGrande}>AAA grande</Sello>
          </div>
          {!r.aa && <p className="mt-1 text-xs text-amber-900">⚠ No pasa AA. Para texto usa <span className="font-mono uppercase">{sugerir(t!, f!)}</span>.</p>}
        </div>
      )}
    </div>
  );
}

export function Contraste() {
  const { colores, modo, cambiarModo, editar } = usePaleta();
  const pares = paresDeContraste(colores, modo);
  const fallan = pares.filter((p) => contraste(p.texto, p.fondo) < 4.5).length;

  return (
    <div className="space-y-3">
      <div className="flex gap-1 text-sm" role="group" aria-label="Modo revisado">
        {(["claro", "oscuro"] as const).map((m) => (
          <button key={m} aria-pressed={modo === m} onClick={() => cambiarModo(m)} className={`rounded-full px-3 py-1 capitalize ${modo === m ? "bg-zinc-900 text-white" : "bg-zinc-100"}`}>
            {m}
          </button>
        ))}
      </div>
      <p role="status" className={`rounded-lg px-3 py-2 text-sm ${fallan ? "bg-amber-100 text-amber-900" : "bg-emerald-50 text-emerald-800"}`}>
        {fallan
          ? `⚠ ${fallan} ${fallan === 1 ? "par no pasa" : "pares no pasan"} WCAG AA en modo ${modo}.`
          : `✓ Todos los pares pasan WCAG AA en modo ${modo}.`}
      </p>
      <ul className="space-y-2">
        {pares.map((p) => (
          <Fila
            key={p.id}
            par={p}
            // En oscuro el color se deriva de la escala: solo en claro equivale a la casilla.
            onAplicar={p.rol !== undefined && modo === "claro" ? (hex) => editar(p.rol!, hex) : undefined}
          />
        ))}
      </ul>
      <ParLibre />
    </div>
  );
}
