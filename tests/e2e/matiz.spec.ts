import { Page, expect, test } from "@playwright/test";

const errores: string[] = [];
test.beforeEach(({ page }) => {
  errores.length = 0;
  page.on("pageerror", (e) => errores.push(e.message));
  page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && errores.push(m.text()));
});
test.afterEach(() => expect(errores).toEqual([]));

const hexes = (page: Page) =>
  page.locator("[data-casilla]").evaluateAll((els) => els.map((e) => e.getAttribute("data-hex")));

async function inicio(page: Page) {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
}

test("espacio regenera y respeta los bloqueados", async ({ page }) => {
  await inicio(page);
  const antes = await hexes(page);
  await page.getByRole("button", { name: "Bloquear Secundario" }).click();
  // El foco queda en el candado tras el clic: espacio debe regenerar, no desbloquear.
  await page.keyboard.press("Space");
  await expect.poll(() => hexes(page)).not.toEqual(antes);
  const despues = await hexes(page);
  expect(despues[1]).toBe(antes[1]);
  await expect(page.getByRole("button", { name: "Desbloquear Secundario" })).toBeVisible();
});

test("edición en HEX, RGB y HSL, escala y armonías", async ({ page }) => {
  await inicio(page);
  await page.getByLabel("HEX", { exact: true }).fill("#c2410c");
  await expect.poll(async () => (await hexes(page))[0]).toBe("#c2410c");
  await expect(page.getByLabel("R", { exact: true })).toHaveValue("194");
  await page.getByLabel("R", { exact: true }).fill("0");
  await expect.poll(async () => (await hexes(page))[0]).toBe("#00410c");
  await page.getByLabel("Luminosidad (número)").fill("50");
  await expect(page.getByLabel("Tono (número)")).not.toHaveValue("0");
  await expect(page.getByTestId("escala").locator("li")).toHaveCount(11);
  await page.getByLabel("HEX de partida").fill("#3b82f6");
  await page.getByRole("button", { name: "Triádicas" }).click();
  await expect.poll(async () => (await hexes(page))[0]).toBe("#3b82f6");
});

test("extrae 5 colores de una imagen y los marca", async ({ page }) => {
  await inicio(page);
  await page.getByRole("tab", { name: "Imagen" }).click();
  const base64 = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 600;
    c.height = 400;
    const g = c.getContext("2d")!;
    const cielo = g.createLinearGradient(0, 0, 0, 240);
    cielo.addColorStop(0, "#1e3a5f");
    cielo.addColorStop(1, "#e8765c");
    g.fillStyle = cielo;
    g.fillRect(0, 0, 600, 400);
    g.fillStyle = "#f2c14e";
    g.beginPath();
    g.arc(430, 190, 70, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#2f6b4f";
    g.beginPath();
    g.moveTo(0, 400);
    g.lineTo(0, 260);
    g.lineTo(200, 180);
    g.lineTo(420, 400);
    g.fill();
    g.fillStyle = "#2a1f3d";
    g.fillRect(0, 330, 600, 70);
    return c.toDataURL().split(",")[1];
  });
  await page.locator('input[type="file"]').setInputFiles({ name: "paisaje.png", mimeType: "image/png", buffer: Buffer.from(base64, "base64") });
  await expect(page.getByTestId("marcador")).toHaveCount(5);
  // La paleta y la vista previa toman los colores extraídos.
  const primero = (await hexes(page))[0]!;
  const rgb = `rgb(${[1, 3, 5].map((i) => parseInt(primero.slice(i, i + 2), 16)).join(", ")})`;
  await expect(page.locator('[data-casilla="0"]')).toHaveCSS("background-color", rgb);
  await page.waitForTimeout(1000);
  await page.screenshot({ path: "test-results/imagen.png" });

  // También por arrastrar y soltar.
  const datos = await page.evaluateHandle((b) => {
    const t = new DataTransfer();
    t.items.add(new File([Uint8Array.from(atob(b), (x) => x.charCodeAt(0))], "p.png", { type: "image/png" }));
    return t;
  }, base64);
  await page.getByTestId("zona-imagen").dispatchEvent("drop", { dataTransfer: datos });
  await expect(page.getByTestId("marcador")).toHaveCount(5);
});

test("contraste avisa, exportar copia", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await inicio(page);
  await page.getByRole("tab", { name: /Contraste/ }).click();
  await expect(page.getByRole("status")).toContainText("no pasa");
  await page.screenshot({ path: "test-results/contraste.png" });
  await page.getByRole("button", { name: "Aplicar a la paleta" }).first().click();
  await expect(page.getByRole("status")).toContainText("Todos los pares pasan");
  await page.getByRole("button", { name: "Exportar" }).click();
  for (const [pestana, texto] of [["Variables CSS", ":root"], ["Tailwind v4", "@theme"], ["Tailwind v3", "tailwind.config"], ["Tokens JSON", "$value"]]) {
    await page.getByRole("tab", { name: pestana }).click();
    await page.getByRole("button", { name: "Copiar", exact: true }).click();
    await expect(page.getByRole("button", { name: "✓ Copiado" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(texto);
  }
  await page.screenshot({ path: "test-results/exportar.png" });
});

test("las tres vistas previas, claro y oscuro", async ({ page }) => {
  await inicio(page);
  for (const [vista, archivo] of [["Landing", "landing"], ["Dashboard", "dashboard"], ["App móvil", "movil"]]) {
    await page.getByRole("tab", { name: vista }).click();
    for (const modo of ["Claro", "Oscuro"]) {
      await page.getByRole("button", { name: new RegExp(modo) }).click();
      await page.waitForTimeout(1800);
      await page.screenshot({ path: `test-results/${archivo}-${modo}.png` });
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: "test-results/estrecho.png" });
});

test("cuenta de prueba: dos paletas, abrir, guardar y borrar", async ({ page }) => {
  await page.goto("/entrar");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Rellenar con la cuenta de prueba" }).click();
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByText("Atardecer en Lisboa")).toBeVisible();
  await expect(page.getByText("Bosque de niebla")).toBeVisible();
  await page.screenshot({ path: "test-results/paletas.png" });
  await page.getByRole("button", { name: "Abrir Bosque de niebla" }).click();
  await expect.poll(async () => (await hexes(page))[0]).toBe("#2f6b4f");

  const nombre = `Prueba ${Date.now()}`;
  await page.getByRole("button", { name: "Guardar", exact: true }).click();
  await page.getByLabel("Nombre").fill(nombre);
  await page.getByRole("button", { name: "Guardar como nueva" }).click();
  await expect(page.getByRole("heading", { name: nombre })).toBeVisible();
  await page.getByRole("link", { name: "Mis paletas" }).click();
  await page.getByRole("button", { name: `Eliminar ${nombre}` }).click();
  await page.getByRole("button", { name: "Sí, eliminar" }).click();
  await expect(page.getByText(nombre)).toHaveCount(0);
  await page.getByRole("button", { name: "Salir" }).click();
  await expect(page.getByRole("link", { name: "Entrar" })).toBeVisible();
});

test("registro, aislamiento entre cuentas y validación", async ({ page }) => {
  expect((await page.request.post("/api/paletas", { data: { nombre: "x", colores: [] } })).status()).toBe(401);
  await page.goto("/paletas");
  await expect(page).toHaveURL(/entrar/);
  await page.goto("/registro");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Email").fill(`nuevo${Date.now()}@matiz.test`);
  await page.getByLabel("Contraseña").fill("clave-segura-1");
  await page.getByRole("button", { name: "Registrarme" }).click();
  await expect(page.getByText("Todavía no tienes paletas")).toBeVisible();
  const colores = Array(5).fill("#000000");
  expect((await page.request.put("/api/paletas/demo-bosque", { data: { nombre: "robada", colores } })).status()).toBe(404);
  expect((await page.request.delete("/api/paletas/demo-bosque")).status()).toBe(404);
  expect((await page.request.post("/api/paletas", { data: { nombre: "x", colores: ["rojo"] } })).status()).toBe(400);
});

test("un botón alcanzado con el teclado sigue activándose con espacio", async ({ page }) => {
  await inicio(page);
  const antes = await hexes(page);
  await page.getByRole("button", { name: "Bloquear Primario" }).focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: "Desbloquear Primario" })).toBeVisible();
  expect(await hexes(page)).toEqual(antes);
});
