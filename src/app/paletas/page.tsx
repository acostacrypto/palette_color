import { redirect } from "next/navigation";
import { usuarioActual } from "@/lib/auth";
import { db } from "@/lib/db";
import { Lista } from "./Lista";

export default async function Pagina() {
  const user = await usuarioActual();
  if (!user) redirect("/entrar");
  const paletas = await db.palette.findMany({ where: { userId: user.id }, orderBy: [{ updatedAt: "desc" }, { name: "asc" }] });
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Mis paletas</h1>
      <Lista paletas={paletas.map((p) => ({ id: p.id, nombre: p.name, colores: JSON.parse(p.colors) as string[] }))} />
    </main>
  );
}
