import { motion } from "framer-motion";

const sube = (i: number) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { delay: i * 0.08, type: "spring" as const, stiffness: 120, damping: 18 },
});

const MANCHAS = [
  { clase: "bg-pv-primario -left-10 top-0 size-64", x: [0, 40, 0], y: [0, 30, 0] },
  { clase: "bg-pv-acento right-0 top-10 size-56", x: [0, -50, 0], y: [0, 40, 0] },
  { clase: "bg-pv-secundario left-1/3 top-40 size-60", x: [0, 30, 0], y: [0, -40, 0] },
];

const FUNCIONES = [
  { titulo: "Rutas que se adaptan", texto: "Reordena tu semana cuando cambia el plan, sin rehacerlo.", color: "bg-pv-primario text-pv-sobre-primario", icono: "↗" },
  { titulo: "Equipo en sintonía", texto: "Cada persona ve lo que le toca y lo que viene después.", color: "bg-pv-secundario text-pv-sobre-secundario", icono: "◎" },
  { titulo: "Avisos con criterio", texto: "Solo te interrumpe cuando de verdad hace falta.", color: "bg-pv-acento text-pv-sobre-acento", icono: "✦" },
];

export function Landing() {
  return (
    <div>
      <nav className="flex items-center justify-between px-6 py-4 @3xl:px-10">
        <span className="flex items-center gap-2 font-bold">
          <span className="size-7 rounded-lg bg-pv-primario" /> Órbita
        </span>
        <span className="hidden gap-6 text-sm text-pv-texto-suave @2xl:flex">
          <span>Producto</span><span>Precios</span><span>Historias</span>
        </span>
        <span className="rounded-full border border-pv-borde bg-pv-superficie px-4 py-1.5 text-sm font-medium">Acceder</span>
      </nav>

      <header className="relative overflow-hidden px-6 pb-16 pt-12 text-center">
        {MANCHAS.map((m, i) => (
          <motion.div
            key={i}
            aria-hidden
            className={`absolute rounded-full opacity-30 blur-3xl ${m.clase}`}
            animate={{ x: m.x, y: m.y }}
            transition={{ duration: 9 + i * 2, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
        <div className="relative mx-auto max-w-2xl">
          <motion.p {...sube(0)} className="mx-auto mb-5 w-fit rounded-full bg-pv-primario-suave px-4 py-1 text-sm font-medium text-pv-sobre-primario-suave">
            Novedad · Planificación en vivo
          </motion.p>
          <motion.h2 {...sube(1)} className="text-4xl font-extrabold leading-[1.05] tracking-tight @3xl:text-6xl">
            Tu semana, <span className="text-pv-enlace">en órbita</span> y sin fricción
          </motion.h2>
          <motion.p {...sube(2)} className="mx-auto mt-5 max-w-lg text-pv-texto-suave @3xl:text-lg">
            Órbita reúne tareas, calendario y decisiones en un solo lugar que tu equipo sí quiere abrir.
          </motion.p>
          <motion.div {...sube(3)} className="mt-8 flex flex-wrap justify-center gap-3">
            <motion.span whileHover={{ scale: 1.05 }} className="rounded-full bg-pv-primario px-6 py-3 font-semibold text-pv-sobre-primario shadow-lg">
              Empezar gratis
            </motion.span>
            <motion.span whileHover={{ scale: 1.05 }} className="rounded-full border border-pv-borde bg-pv-superficie px-6 py-3 font-semibold">
              Ver demo
            </motion.span>
          </motion.div>
        </div>
      </header>

      <div className="grid gap-4 px-6 @2xl:grid-cols-3 @3xl:px-10">
        {FUNCIONES.map((f, i) => (
          <motion.article key={f.titulo} {...sube(i)} whileHover={{ y: -6 }} className="rounded-2xl border border-pv-borde bg-pv-superficie p-5">
            <span className={`mb-4 grid size-11 place-items-center rounded-xl text-xl ${f.color}`}>{f.icono}</span>
            <h3 className="font-semibold">{f.titulo}</h3>
            <p className="mt-1 text-sm text-pv-texto-suave">{f.texto}</p>
          </motion.article>
        ))}
      </div>

      <motion.section {...sube(0)} className="mx-6 my-10 grid gap-6 rounded-3xl bg-pv-primario p-8 text-pv-sobre-primario @2xl:grid-cols-3 @3xl:mx-10">
        {[["12 000", "equipos activos"], ["4,9 / 5", "valoración media"], ["6 h", "ahorradas por semana"]].map(([n, t]) => (
          <div key={t} className="text-center">
            <p className="text-4xl font-extrabold">{n}</p>
            <p className="text-sm">{t}</p>
          </div>
        ))}
      </motion.section>

      <section className="px-6 pb-10 @3xl:px-10">
        <h3 className="mb-4 text-2xl font-bold">Un precio para cada etapa</h3>
        <div className="grid gap-4 @2xl:grid-cols-2">
          {[
            { plan: "Libre", precio: "0 €", nota: "Hasta 3 personas", destacado: false },
            { plan: "Equipo", precio: "9 €", nota: "Por persona al mes", destacado: true },
          ].map((p, i) => (
            <motion.div key={p.plan} {...sube(i)} className={`rounded-2xl border-2 bg-pv-superficie p-6 ${p.destacado ? "border-pv-primario" : "border-pv-borde"}`}>
              <p className="flex items-center justify-between font-semibold">
                {p.plan}
                {p.destacado && <span className="rounded-full bg-pv-acento px-3 py-0.5 text-xs text-pv-sobre-acento">Popular</span>}
              </p>
              <p className="my-2 text-4xl font-extrabold">{p.precio}</p>
              <p className="text-sm text-pv-texto-suave">{p.nota}</p>
              <p className="mt-4 text-sm font-semibold text-pv-enlace">Ver lo que incluye →</p>
            </motion.div>
          ))}
        </div>
      </section>
      <footer className="border-t border-pv-borde px-6 py-6 text-sm text-pv-texto-suave @3xl:px-10">© Órbita · Producto de ejemplo</footer>
    </div>
  );
}
