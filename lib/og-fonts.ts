import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Polices embarquées pour les images Open Graph générées avec ImageResponse.
// Seuls deux fichiers sont chargés (Manrope et Bodoni Moda italique) afin de
// rester sous la limite de 500 Ko par route.
export interface OgFont {
  name: string;
  data: ArrayBuffer;
  weight: 400;
  style: "normal" | "italic";
}

let cached: Promise<OgFont[]> | null = null;

async function readFont(file: string): Promise<ArrayBuffer> {
  const buffer = await readFile(join(process.cwd(), "assets", "fonts", file));
  return buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength,
  ) as ArrayBuffer;
}

export function loadOgFonts(): Promise<OgFont[]> {
  cached ??= Promise.all([
    readFont("Manrope.woff").then((data) => ({
      name: "Manrope",
      data,
      weight: 400 as const,
      style: "normal" as const,
    })),
    readFont("BodoniModa-Italic.woff").then((data) => ({
      name: "Bodoni",
      data,
      weight: 400 as const,
      style: "italic" as const,
    })),
  ]).catch(() => []);
  return cached;
}
