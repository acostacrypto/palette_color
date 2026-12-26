import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cabecera } from "@/components/ui/Cabecera";
import { usuarioActual } from "@/lib/auth";
import { ProveedorPaleta } from "@/store/paleta";
import "./globals.css";

export const metadata: Metadata = {
  title: "Matiz — paletas y design systems",
  description: "Genera paletas, escalas y tokens, y míralos en interfaces reales.",
};

export default async function Layout({ children }: { children: ReactNode }) {
  const user = await usuarioActual();
  return (
    <html lang="es">
      <body>
        <ProveedorPaleta>
          <Cabecera email={user?.email ?? null} />
          {children}
        </ProveedorPaleta>
      </body>
    </html>
  );
}
