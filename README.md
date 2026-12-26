# Matiz

Generador de paletas y design systems. Todo se calcula en local: sin APIs de IA ni servicios externos.

## Arrancar

Necesitas Node 20.19 o superior.

```bash
npm install
```

```bash
npm run dev
```

Abre http://localhost:3000. `npm run dev` crea `.env` y la base de datos SQLite, aplica las migraciones y siembra la cuenta de prueba.

**Cuenta de prueba:** `diseno@matiz.test` / `diseno1234`, con las paletas "Atardecer en Lisboa" y "Bosque de niebla". Si las borras, vuelven al reiniciar.

## Uso

- **Espacio** regenera los colores sin candado. Con candados, la armonía parte del primer color bloqueado.
- El orden de las casillas define el rol (primario, secundario, acento, apoyo 1 y 2); muévelas con las flechas.
- **Imagen:** arrastra o sube una; los 5 colores salen por k-means en tu navegador y quedan marcados sobre ella.
- **Contraste:** revisa los pares de la interfaz según WCAG 2.x, en claro y oscuro.
- **Exportar:** variables CSS, Tailwind v4, Tailwind v3 y tokens JSON.

## Pruebas

```bash
npm test
```

Las pruebas de navegador necesitan Chromium la primera vez:

```bash
npx playwright install chromium
```

```bash
npm run test:e2e
```

## Dónde está cada cosa

| Carpeta | Contenido |
|---|---|
| `src/lib/color` | Conversiones, armonías, escalas, contraste y tokens |
| `src/lib/extraccion` | k-means y su Web Worker |
| `src/lib/exportar` | Los cuatro formatos de salida |
| `src/components` | Estudio, editor, extractor, contraste y vistas previas |
| `src/app/api` | Cuentas y paletas guardadas |
| `prisma` | Esquema, migraciones y datos de prueba |

Está pensado para uso local. Antes de publicarlo en internet habría que limitar los intentos de inicio de sesión y servirlo por HTTPS con `COOKIE_SEGURA=1`.
