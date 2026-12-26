import { extraerColores } from "./kmeans";

self.onmessage = (e: MessageEvent<{ datos: Uint8ClampedArray; ancho: number }>) => {
  self.postMessage(extraerColores(e.data.datos, e.data.ancho));
};
