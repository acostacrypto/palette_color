"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { usePaleta } from "@/store/paleta";

export function Guardar({ conSesion, onCerrar }: { conSesion: boolean; onCerrar: () => void }) {
  const { colores, guardada, marcarGuardada } = usePaleta();
  const [nombre, setNombre] = useState(guardada?.nombre ?? "");
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function guardar(como: "nueva" | "actualizar") {
    setOcupado(true);
    setError("");
    const actualizar = como === "actualizar" && guardada;
    try {
      const r = await fetch(actualizar ? `/api/paletas/${guardada.id}` : "/api/paletas", {
        method: actualizar ? "PUT" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ nombre, colores }),
      });
      const datos = await r.json();
      if (!r.ok) {
        if (r.status === 404) marcarGuardada(null);
        return setError(datos.error);
      }
      marcarGuardada({ id: datos.id, nombre: datos.nombre });
      onCerrar();
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setOcupado(false);
    }
  }

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    guardar(guardada ? "actualizar" : "nueva");
  };

  return (
    <Modal titulo="Guardar paleta" onCerrar={onCerrar}>
      {!conSesion ? (
        <p className="text-sm text-zinc-600">
          Para guardar necesitas una cuenta. Tu paleta se conserva mientras entras.{" "}
          <Link href="/entrar" className="font-semibold underline">Iniciar sesión</Link> o{" "}
          <Link href="/registro" className="font-semibold underline">crear cuenta</Link>.
        </p>
      ) : (
        <form onSubmit={enviar} className="space-y-4">
          <div className="flex h-12 overflow-hidden rounded-xl">
            {colores.map((c, i) => <span key={i} className="flex-1" style={{ background: c }} />)}
          </div>
          <label className="block text-sm font-medium">
            Nombre
            <input
              autoFocus
              required
              maxLength={60}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2"
            />
          </label>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <div className="flex justify-end gap-2 text-sm font-medium">
            {guardada && (
              <button type="button" disabled={ocupado || !nombre.trim()} onClick={() => guardar("nueva")} className="rounded-full border border-zinc-300 px-4 py-2">
                Guardar como nueva
              </button>
            )}
            <button disabled={ocupado} className="rounded-full bg-zinc-900 px-4 py-2 text-white disabled:opacity-50">
              {guardada ? "Actualizar" : "Guardar"}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
