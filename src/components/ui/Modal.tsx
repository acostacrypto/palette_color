"use client";

import { ReactNode, useEffect, useRef } from "react";

export function Modal({ titulo, onCerrar, children, ancho = "max-w-md" }: {
  titulo: string;
  onCerrar: () => void;
  children: ReactNode;
  ancho?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={titulo}
      onCancel={(e) => { e.preventDefault(); onCerrar(); }}
      onClick={(e) => e.target === ref.current && onCerrar()}
      className={`m-auto w-[calc(100%-2rem)] ${ancho} rounded-2xl bg-white p-0 text-zinc-900 shadow-2xl`}
    >
      <div className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{titulo}</h2>
          <button onClick={onCerrar} aria-label="Cerrar" className="rounded-lg px-2 text-zinc-500 hover:bg-zinc-100">✕</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
