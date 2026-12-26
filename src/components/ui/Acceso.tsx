"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export function Acceso({ modo }: { modo: "entrar" | "registro" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const entrar = modo === "entrar";

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setOcupado(true);
    setError("");
    try {
      const r = await fetch(`/api/auth/${modo}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!r.ok) {
        setError((await r.json()).error);
        return setOcupado(false);
      }
      router.push("/paletas");
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servidor.");
      setOcupado(false);
    }
  }

  const campo = "mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2";
  return (
    <main className="mx-auto max-w-sm px-4 py-12">
      <form onSubmit={enviar} className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6">
        <h1 className="text-2xl font-bold">{entrar ? "Iniciar sesión" : "Crear cuenta"}</h1>
        <label className="block text-sm font-medium">
          Email
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={campo} />
        </label>
        <label className="block text-sm font-medium">
          Contraseña
          <input type="password" required minLength={entrar ? undefined : 8} autoComplete={entrar ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} className={campo} />
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button disabled={ocupado} className="w-full rounded-full bg-zinc-900 py-2.5 font-semibold text-white disabled:opacity-50">
          {entrar ? "Entrar" : "Registrarme"}
        </button>
        {entrar && (
          <button type="button" onClick={() => { setEmail("diseno@matiz.test"); setPassword("diseno1234"); }} className="w-full text-sm text-zinc-500 underline">
            Rellenar con la cuenta de prueba
          </button>
        )}
        <p className="text-center text-sm text-zinc-500">
          {entrar ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
          <Link href={entrar ? "/registro" : "/entrar"} className="font-semibold text-zinc-900 underline">
            {entrar ? "Regístrate" : "Inicia sesión"}
          </Link>
        </p>
      </form>
    </main>
  );
}
