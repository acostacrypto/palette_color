import { usuarioActual } from "@/lib/auth";
import { db } from "@/lib/db";
import { coloresPaleta, cuerpo, fallo, nombrePaleta } from "@/lib/validar";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const user = await usuarioActual();
  if (!user) return fallo("Inicia sesión para guardar paletas.", 401);
  const datos = await cuerpo(req);
  const name = nombrePaleta(datos.nombre);
  const colors = coloresPaleta(datos.colores);
  if (!name || !colors) return fallo("Nombre o colores no válidos.");
  const { id } = await params;
  // Filtrar por userId impide tocar paletas ajenas.
  const { count } = await db.palette.updateMany({
    where: { id, userId: user.id },
    data: { name, colors: JSON.stringify(colors) },
  });
  return count ? Response.json({ id, nombre: name }) : fallo("No existe esa paleta.", 404);
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const user = await usuarioActual();
  if (!user) return fallo("Inicia sesión.", 401);
  const { id } = await params;
  const { count } = await db.palette.deleteMany({ where: { id, userId: user.id } });
  return count ? Response.json({ ok: true }) : fallo("No existe esa paleta.", 404);
}
