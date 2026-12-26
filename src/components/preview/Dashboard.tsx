import { motion } from "framer-motion";
import { useState } from "react";

const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago"];
const SERIES = [
  { nombre: "Web", relleno: "bg-pv-primario", datos: [42, 51, 48, 63, 70, 66, 81, 92] },
  { nombre: "App", relleno: "bg-pv-secundario", datos: [24, 29, 35, 38, 46, 52, 55, 64] },
];
const CANALES = [
  { nombre: "Directo", valor: 38, color: "var(--m-primario)" },
  { nombre: "Búsqueda", valor: 27, color: "var(--m-secundario)" },
  { nombre: "Redes", valor: 18, color: "var(--m-acento)" },
  { nombre: "Email", valor: 11, color: "var(--m-apoyo-1)" },
  { nombre: "Otros", valor: 6, color: "var(--m-apoyo-2)" },
];
const KPIS = [
  { titulo: "Ingresos", valor: "48 250 €", cambio: "+12,4 %", puntos: [3, 5, 4, 7, 6, 9, 11] },
  { titulo: "Usuarios activos", valor: "3 842", cambio: "+8,1 %", puntos: [6, 5, 7, 7, 9, 8, 10] },
  { titulo: "Conversión", valor: "4,7 %", cambio: "+0,6 pt", puntos: [4, 4, 5, 4, 6, 7, 7] },
];
const PEDIDOS = [
  ["Lucía Ferrer", "Plan Equipo", "108 €", "Pagado", "bg-pv-primario-suave text-pv-sobre-primario-suave"],
  ["Marcos Gil", "Plan Anual", "960 €", "Pendiente", "bg-pv-acento text-pv-sobre-acento"],
  ["Ana Prieto", "Plan Equipo", "54 €", "Pagado", "bg-pv-primario-suave text-pv-sobre-primario-suave"],
  ["Iker Sanz", "Complemento", "18 €", "Revisión", "bg-pv-superficie-2 text-pv-texto"],
];
const tarjeta = "rounded-2xl border border-pv-borde bg-pv-superficie p-4";

function Chispa({ puntos }: { puntos: number[] }) {
  const max = Math.max(...puntos), min = Math.min(...puntos);
  const d = puntos.map((p, i) => `${i ? "L" : "M"}${(i / (puntos.length - 1)) * 100} ${28 - ((p - min) / (max - min)) * 24}`).join(" ");
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="mt-2 h-8 w-full" aria-hidden>
      <motion.path d={d} fill="none" stroke="var(--m-primario)" strokeWidth="2" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2 }} />
    </svg>
  );
}

function Barras() {
  const [mes, setMes] = useState<number | null>(null);
  return (
    <div className={tarjeta}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold">Visitas (miles)</h3>
        <div className="flex gap-3 text-xs text-pv-texto-suave">
          {SERIES.map((s) => (
            <span key={s.nombre} className="flex items-center gap-1"><i className={`size-2.5 rounded-sm ${s.relleno}`} />{s.nombre}</span>
          ))}
        </div>
      </div>
      <p className="h-5 text-xs text-pv-texto-suave">
        {mes === null ? "Pasa el cursor para ver cada mes" : `${MESES[mes]}: ${SERIES.map((s) => `${s.nombre} ${s.datos[mes]}`).join(" · ")}`}
      </p>
      <div className="flex h-44 items-end gap-2 border-b border-pv-borde" onMouseLeave={() => setMes(null)}>
        {MESES.map((m, i) => (
          <div key={m} onMouseEnter={() => setMes(i)} className={`flex h-full flex-1 items-end justify-center gap-0.5 rounded-t-md ${mes === i ? "bg-pv-superficie-2" : ""}`}>
            {SERIES.map((s, j) => (
              <motion.div
                key={s.nombre}
                className={`w-3 rounded-t ${s.relleno}`}
                initial={{ height: 0 }}
                animate={{ height: `${s.datos[i]}%` }}
                transition={{ delay: i * 0.05 + j * 0.03, type: "spring", stiffness: 90, damping: 16 }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-2 text-center text-xs text-pv-texto-suave">
        {MESES.map((m) => <span key={m} className="flex-1">{m}</span>)}
      </div>
    </div>
  );
}

function Dona() {
  let acumulado = 0;
  return (
    <div className={tarjeta}>
      <h3 className="mb-3 font-semibold">Canales</h3>
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 42 42" className="size-32 shrink-0 -rotate-90" role="img" aria-label="Reparto de visitas por canal">
          {CANALES.map((c, i) => {
            const inicio = acumulado;
            acumulado += c.valor;
            return (
              <motion.circle
                key={c.nombre}
                cx="21" cy="21" r="15.915" fill="none" strokeWidth="6" stroke={c.color}
                strokeDashoffset={-inicio}
                initial={{ strokeDasharray: "0 100" }}
                animate={{ strokeDasharray: `${c.valor - 0.8} ${100 - c.valor + 0.8}` }}
                transition={{ delay: 0.2 + i * 0.1, duration: 0.6 }}
              >
                <title>{`${c.nombre}: ${c.valor}%`}</title>
              </motion.circle>
            );
          })}
        </svg>
        <ul className="flex-1 space-y-1 text-sm">
          {CANALES.map((c) => (
            <li key={c.nombre} className="flex items-center gap-2">
              <i className="size-2.5 rounded-sm" style={{ background: c.color }} />
              {c.nombre}
              <span className="ml-auto tabular-nums text-pv-texto-suave">{c.valor}%</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Dashboard() {
  return (
    <div className="flex min-h-[758px]">
      <aside className="hidden w-48 shrink-0 flex-col gap-1 border-r border-pv-borde bg-pv-superficie p-4 text-sm @3xl:flex">
        <p className="mb-4 flex items-center gap-2 font-bold"><span className="size-6 rounded-md bg-pv-primario" /> Órbita</p>
        {["Resumen", "Ventas", "Clientes", "Productos", "Ajustes"].map((t, i) => (
          <span key={t} className={`rounded-lg px-3 py-2 ${i === 0 ? "bg-pv-primario-suave font-semibold text-pv-sobre-primario-suave" : "text-pv-texto-suave"}`}>{t}</span>
        ))}
        <div className="mt-auto rounded-xl bg-pv-secundario p-3 text-pv-sobre-secundario">
          <p className="font-semibold">Plan Pro</p>
          <p className="text-xs">Informes sin límite.</p>
        </div>
      </aside>

      <div className="min-w-0 flex-1 space-y-4 p-4 @3xl:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Buenos días, Noa</h2>
            <p className="text-sm text-pv-texto-suave">Esto ha pasado desde ayer.</p>
          </div>
          <span className="rounded-lg bg-pv-primario px-4 py-2 text-sm font-semibold text-pv-sobre-primario">+ Nuevo informe</span>
        </div>

        <div className="grid gap-3 @xl:grid-cols-3">
          {KPIS.map((k, i) => (
            <motion.div key={k.titulo} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className={tarjeta}>
              <p className="text-sm text-pv-texto-suave">{k.titulo}</p>
              <p className="text-2xl font-bold">{k.valor}</p>
              <p className="text-xs font-semibold text-pv-enlace">▲ {k.cambio}</p>
              <Chispa puntos={k.puntos} />
            </motion.div>
          ))}
        </div>

        <div className="grid gap-4 @4xl:grid-cols-[3fr_2fr]">
          <Barras />
          <Dona />
        </div>

        <div className={`${tarjeta} overflow-x-auto`}>
          <h3 className="mb-2 font-semibold">Pedidos recientes</h3>
          <table className="w-full text-left text-sm">
            <thead className="text-pv-texto-suave">
              <tr>{["Cliente", "Concepto", "Importe", "Estado"].map((c) => <th key={c} className="py-1.5 pr-3 font-medium">{c}</th>)}</tr>
            </thead>
            <tbody>
              {PEDIDOS.map(([cliente, concepto, importe, estado, clase]) => (
                <tr key={cliente} className="border-t border-pv-borde">
                  <td className="py-2 pr-3 font-medium">{cliente}</td>
                  <td className="pr-3 text-pv-texto-suave">{concepto}</td>
                  <td className="pr-3 tabular-nums">{importe}</td>
                  <td><span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${clase}`}>{estado}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
