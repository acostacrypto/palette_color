"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePaleta } from "@/store/paleta";

export function Cabecera({ email }: { email: string | null }) {
  const router = useRouter();
  const { colores, marcarGuardada } = usePaleta();

  async function salir() {
    await fetch("/api/auth/salir", { method: "POST" });
    marcarGuardada(null);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="mx-auto flex max-w-[1600px] items-center gap-6 px-4 py-3 sm:px-6">
      <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
        <span
          aria-hidden
          className="size-6 rounded-full transition-all duration-500"
          style={{ background: `conic-gradient(${[...colores, colores[0]].join(",")})` }}
        />
        Matiz
      </Link>
      <nav className="flex flex-1 items-center justify-end gap-4 text-sm font-medium text-zinc-600">
        <Link href="/" className="hover:text-zinc-950">Estudio</Link>
        <Link href="/paletas" className="hover:text-zinc-950">Mis paletas</Link>
        {email ? (
          <>
            <span className="hidden text-zinc-400 md:inline">{email}</span>
            <button onClick={salir} className="hover:text-zinc-950">Salir</button>
          </>
        ) : (
          <Link href="/entrar" className="rounded-full bg-zinc-900 px-4 py-1.5 text-white hover:bg-zinc-700">
            Entrar
          </Link>
        )}
      </nav>
    </header>
  );
}
