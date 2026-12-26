import { usuarioActual } from "@/lib/auth";
import { db } from "@/lib/db";
import { coloresPaleta, cuerpo, fallo, nombrePaleta } from "@/lib/validar";

export async function POST(req: Request) {
  const user = await usuarioActual();
  if (!user) return fallo("Inicia sesión para guardar paletas.", 401);
  const datos = await cuerpo(req);
  const name = nombrePaleta(datos.nombre);
  const colors = coloresPaleta(datos.colores);
  if (!name) return fallo("Ponle un nombre de hasta 60 caracteres.");
  if (!colors) return fallo("La paleta necesita 5 colores válidos.");
  const p = await db.palette.create({ data: { name, colors: JSON.stringify(colors), userId: user.id } });
  return Response.json({ id: p.id, nombre: p.name }, { status: 201 });
}
