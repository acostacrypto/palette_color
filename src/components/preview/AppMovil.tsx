import { motion } from "framer-motion";
import { ReactNode, useState } from "react";

const HABITOS = [
  { nombre: "Caminar 30 min", hora: "08:00", color: "bg-pv-primario text-pv-sobre-primario" },
  { nombre: "Leer 20 páginas", hora: "13:30", color: "bg-pv-secundario text-pv-sobre-secundario" },
  { nombre: "Meditar", hora: "19:00", color: "bg-pv-acento text-pv-sobre-acento" },
  { nombre: "Sin pantallas", hora: "22:00", color: "bg-pv-apoyo-1 text-pv-sobre-apoyo-1" },
];

function Telefono({ children, retraso }: { children: ReactNode; retraso: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotate: retraso ? 3 : -3 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ delay: retraso, type: "spring", stiffness: 90, damping: 15 }}
      className="relative flex h-[640px] w-[300px] shrink-0 flex-col overflow-hidden rounded-[44px] border-[10px] border-zinc-900 bg-pv-fondo shadow-2xl"
    >
      <div aria-hidden className="absolute left-1/2 top-2 h-5 w-24 -translate-x-1/2 rounded-full bg-zinc-900" />
      <div className="flex justify-between px-6 pt-2 text-xs font-semibold"><span>9:41</span><span>●●●</span></div>
      {children}
    </motion.div>
  );
}

function Hoy() {
  const [hechos, setHechos] = useState([true, true, false, false]);
  const total = hechos.filter(Boolean).length;
  return (
    <Telefono retraso={0}>
      <div className="flex-1 space-y-4 px-5 pt-6">
        <div>
          <p className="text-sm text-pv-texto-suave">Sábado</p>
          <h2 className="text-2xl font-bold">Hola, Noa 👋</h2>
        </div>
        <div className="rounded-3xl bg-pv-primario p-4 text-pv-sobre-primario">
          <p className="text-sm">Progreso de hoy</p>
          <p className="text-3xl font-extrabold">{total} de {HABITOS.length}</p>
          <div className="mt-2 h-2 rounded-full bg-current/25">
            <motion.div className="h-full rounded-full bg-current" animate={{ width: `${(total / HABITOS.length) * 100}%` }} />
          </div>
        </div>
        <ul className="space-y-2">
          {HABITOS.map((h, i) => (
            <li key={h.nombre}>
              <button
                aria-pressed={hechos[i]}
                onClick={() => setHechos(hechos.map((v, j) => (j === i ? !v : v)))}
                className="flex w-full items-center gap-3 rounded-2xl border border-pv-borde bg-pv-superficie p-3 text-left"
              >
                <span className={`grid size-9 place-items-center rounded-xl font-bold ${h.color}`}>{h.nombre[0]}</span>
                <span className="flex-1">
                  <span className={`block text-sm font-semibold ${hechos[i] ? "line-through" : ""}`}>{h.nombre}</span>
                  <span className="text-xs text-pv-texto-suave">{h.hora}</span>
                </span>
                <motion.span
                  animate={{ scale: hechos[i] ? [1, 1.35, 1] : 1 }}
                  className={`grid size-6 place-items-center rounded-full border-2 text-xs ${hechos[i] ? "border-pv-primario bg-pv-primario text-pv-sobre-primario" : "border-pv-borde"}`}
                >
                  {hechos[i] ? "✓" : ""}
                </motion.span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex items-center justify-around border-t border-pv-borde bg-pv-superficie py-3 text-xs">
        <span className="rounded-full bg-pv-primario-suave px-4 py-1 font-semibold text-pv-sobre-primario-suave">Hoy</span>
        <span className="text-pv-texto-suave">Rachas</span>
        <span className="text-pv-texto-suave">Perfil</span>
      </div>
    </Telefono>
  );
}

function Racha() {
  return (
    <Telefono retraso={0.15}>
      <div className="flex-1 space-y-4 px-5 pt-6">
        <p className="text-sm font-semibold text-pv-enlace">← Volver</p>
        <h2 className="text-2xl font-bold">Tu racha</h2>
        <div className="relative mx-auto size-40">
          <svg viewBox="0 0 42 42" className="size-full -rotate-90" aria-hidden>
            <circle cx="21" cy="21" r="15.915" fill="none" strokeWidth="4" stroke="var(--m-superficie-2)" />
            <motion.circle cx="21" cy="21" r="15.915" fill="none" strokeWidth="4" strokeLinecap="round" stroke="var(--m-acento)" initial={{ strokeDasharray: "0 100" }} animate={{ strokeDasharray: "72 28" }} transition={{ delay: 0.4, duration: 1.1 }} />
          </svg>
          <div className="absolute inset-0 grid place-content-center text-center">
            <span className="text-4xl font-extrabold">18</span>
            <span className="text-xs text-pv-texto-suave">días seguidos</span>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1.5 rounded-2xl border border-pv-borde bg-pv-superficie p-3">
          {Array.from({ length: 28 }, (_, i) => (
            <motion.span
              key={i}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3 + i * 0.015 }}
              className={`aspect-square rounded-md ${i < 18 ? (i % 5 === 4 ? "bg-pv-secundario" : "bg-pv-primario") : "bg-pv-superficie-2"}`}
            />
          ))}
        </div>
        <div className="rounded-2xl bg-pv-secundario p-4 text-sm text-pv-sobre-secundario">
          <p className="font-bold">¡Vas muy bien!</p>
          <p>Dos días más y superas tu récord.</p>
        </div>
        <span className="block rounded-2xl bg-pv-primario py-3 text-center text-sm font-semibold text-pv-sobre-primario">Compartir logro</span>
      </div>
    </Telefono>
  );
}

export function AppMovil() {
  return (
    <div className="flex min-h-[758px] flex-wrap items-center justify-center gap-8 bg-pv-superficie-2 p-6">
      <Hoy />
      <Racha />
    </div>
  );
}
