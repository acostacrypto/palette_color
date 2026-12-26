import { Estudio } from "@/components/estudio/Estudio";
import { usuarioActual } from "@/lib/auth";

export default async function Pagina() {
  return <Estudio conSesion={Boolean(await usuarioActual())} />;
}
