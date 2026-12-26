import { useEffect, useRef } from "react";

/** La barra espaciadora regenera, sin robar la tecla a campos ni a la navegación con teclado. */
export function useEspacio(accion: () => void) {
  const ref = useRef(accion);
  ref.current = accion;

  useEffect(() => {
    let usada = false;
    // Se mira al recibir el foco: al pulsar una tecla, Chrome ya marca :focus-visible aunque viniera del ratón.
    let porTeclado: EventTarget | null = null;
    const foco = (e: FocusEvent) => {
      porTeclado = (e.target as HTMLElement).matches(":focus-visible") ? e.target : null;
    };
    const abajo = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (document.querySelector("dialog[open]")) return;
      if (t.matches("textarea, select, [contenteditable=true], input:not([type=range])")) return;
      // Un botón enfocado con el teclado se activa con espacio; uno pulsado con el ratón, no.
      if (t === porTeclado && t.matches("button, a")) return;
      e.preventDefault();
      usada = true;
      if (!e.repeat) ref.current();
    };
    const arriba = (e: KeyboardEvent) => {
      if (e.code === "Space" && usada) e.preventDefault();
      usada = false;
    };
    window.addEventListener("focusin", foco);
    window.addEventListener("keydown", abajo);
    window.addEventListener("keyup", arriba);
    return () => {
      window.removeEventListener("focusin", foco);
      window.removeEventListener("keydown", abajo);
      window.removeEventListener("keyup", arriba);
    };
  }, []);
}
