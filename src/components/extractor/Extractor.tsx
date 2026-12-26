"use client";

import { AnimatePresence, motion } from "framer-motion";
import { DragEvent, useEffect, useRef, useState } from "react";
import { generarArmonia } from "@/lib/color/armonias";
import { NOMBRE_ROL, ROLES } from "@/lib/color/tokens";
import type { Muestra } from "@/lib/extraccion/kmeans";
import { usePaleta } from "@/store/paleta";

const LADO = 200; // los píxeles de una miniatura bastan para k-means

async function leerPixeles(archivo: File) {
  const bitmap = await createImageBitmap(archivo);
  const escala = Math.min(1, LADO / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * escala));
  canvas.height = Math.max(1, Math.round(bitmap.height * escala));
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

export function Extractor() {
  const { aplicar, casillas } = usePaleta();
  const [imagen, setImagen] = useState<string | null>(null);
  const [muestras, setMuestras] = useState<Muestra[]>([]);
  const [estado, setEstado] = useState<"" | "trabajando" | "error">("");
  const [encima, setEncima] = useState(false);
  const [activa, setActiva] = useState<number | null>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const worker = useRef<Worker | null>(null);
  const turno = useRef(0);

  useEffect(() => () => worker.current?.terminate(), []);
  useEffect(() => () => { if (imagen) URL.revokeObjectURL(imagen); }, [imagen]);

  async function procesar(archivo?: File) {
    if (!archivo) return;
    const mio = ++turno.current;
    worker.current?.terminate();
    setMuestras([]);
    setEstado("trabajando");
    try {
      const pixeles = await leerPixeles(archivo);
      if (mio !== turno.current) return;
      setImagen(URL.createObjectURL(archivo));
      const w = new Worker(new URL("../../lib/extraccion/worker.ts", import.meta.url));
      worker.current = w;
      w.onerror = () => setEstado("error");
      w.onmessage = (e: MessageEvent<Muestra[]>) => {
        w.terminate();
        const nuevas = e.data;
        if (!nuevas.length) return setEstado("error");
        setMuestras(nuevas);
        setEstado("");
        const colores = nuevas.map((m) => m.hex);
        // Si la imagen tiene menos de 5 colores, se completa con tonos del principal.
        const extra = generarArmonia(colores[0], "monocromaticas").slice(1);
        aplicar([...colores, ...extra].slice(0, 5));
      };
      w.postMessage({ datos: pixeles.data, ancho: pixeles.width }, [pixeles.data.buffer]);
    } catch {
      if (mio === turno.current) setEstado("error");
    }
  }

  const soltar = (e: DragEvent) => {
    e.preventDefault();
    setEncima(false);
    procesar(e.dataTransfer.files[0]);
  };

  // Casilla que recibió cada muestra: las bloqueadas se saltan.
  const libres = casillas.map((c, i) => (c.bloqueado ? -1 : i)).filter((i) => i >= 0);

  return (
    <div className="space-y-3">
      <div
        data-testid="zona-imagen"
        onDragOver={(e) => { e.preventDefault(); setEncima(true); }}
        onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setEncima(false)}
        onDrop={soltar}
        className={`rounded-xl border-2 border-dashed p-3 text-center transition-colors ${encima ? "border-zinc-900 bg-zinc-100" : "border-zinc-300"}`}
      >
        {imagen && (
          <div className="relative mx-auto mb-3 w-fit">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imagen} alt="Imagen subida" className="max-h-80 max-w-full rounded-lg" />
            <AnimatePresence>
              {muestras.map((m, i) => (
                <motion.button
                  key={`${imagen}-${i}`}
                  data-testid="marcador"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: activa === i ? 1.5 : 1, opacity: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ type: "spring", stiffness: 350, damping: 22, delay: activa === null ? i * 0.08 : 0 }}
                  onMouseEnter={() => setActiva(i)}
                  onMouseLeave={() => setActiva(null)}
                  onFocus={() => setActiva(i)}
                  onBlur={() => setActiva(null)}
                  aria-label={`Color ${i + 1}: ${m.hex}`}
                  title={m.hex}
                  className="absolute -ml-3 -mt-3 grid size-6 place-items-center rounded-full border-2 border-white text-[11px] font-bold text-white shadow-[0_0_0_1.5px_rgba(0,0,0,.6)]"
                  style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%`, background: m.hex, textShadow: "0 0 3px #000" }}
                >
                  {i + 1}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        )}
        <p className="mb-2 text-sm text-zinc-500">{imagen ? "Arrastra otra imagen o" : "Arrastra una imagen aquí o"}</p>
        <button onClick={() => entrada.current?.click()} className="rounded-full bg-zinc-900 px-4 py-1.5 text-sm font-medium text-white">
          Subir imagen
        </button>
        <input
          ref={entrada}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => { procesar(e.target.files?.[0]); e.target.value = ""; }}
        />
      </div>

      <p aria-live="polite" className="text-sm text-zinc-500">
        {estado === "trabajando" && "Analizando píxeles…"}
        {estado === "error" && <span className="text-red-700">No se pudo leer esa imagen. Prueba con un PNG, JPG o WebP.</span>}
        {muestras.length > 0 && muestras.length < 5 && `La imagen solo tiene ${muestras.length} colores distintos; el resto se completó con tonos del principal.`}
      </p>

      <ol className="space-y-1">
        {muestras.map((m, i) => (
          <li
            key={i}
            onMouseEnter={() => setActiva(i)}
            onMouseLeave={() => setActiva(null)}
            className={`flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm ${activa === i ? "bg-zinc-100" : ""}`}
          >
            <span className="w-4 text-zinc-400">{i + 1}</span>
            <span className="size-6 rounded-md" style={{ background: m.hex }} />
            <span className="font-mono uppercase">{m.hex}</span>
            <span className="ml-auto text-zinc-500">
              {Math.round(m.proporcion * 100)}%{libres[i] !== undefined && ` · ${NOMBRE_ROL[ROLES[libres[i]]]}`}
            </span>
          </li>
        ))}
      </ol>
      <p className="text-xs text-zinc-400">La imagen se procesa en tu navegador y no se sube a ningún sitio.</p>
    </div>
  );
}
