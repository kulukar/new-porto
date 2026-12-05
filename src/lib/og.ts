import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const ogSize = { width: 1200, height: 630 };

const [voisRainy, geist] = await Promise.all([
  readFile(join(process.cwd(), "src/app/fonts/Vois-Rainy.ttf")),
  readFile(join(process.cwd(), "src/assets/og/Geist-Regular.ttf")),
]);

export const ogFonts = [
  { name: "Geist", data: geist, style: "normal" as const, weight: 400 as const },
  { name: "Vois Rainy", data: voisRainy, style: "normal" as const, weight: 400 as const },
];
