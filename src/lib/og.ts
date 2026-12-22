import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ImageResponse } from "next/og";
import sharp from "sharp";

export const ogSize = { width: 1200, height: 630 };

const [voisRainy, geist] = await Promise.all([
  readFile(join(process.cwd(), "src/app/fonts/Vois-Rainy.ttf")),
  readFile(join(process.cwd(), "src/assets/og/Geist-Regular.ttf")),
]);

export const ogFonts = [
  { name: "Geist", data: geist, style: "normal" as const, weight: 400 as const },
  { name: "Vois Rainy", data: voisRainy, style: "normal" as const, weight: 400 as const },
];

// ImageResponse only renders PNG, which is over 1 MB with these illustrations.
export async function toJpeg(image: ImageResponse): Promise<Uint8Array<ArrayBuffer>> {
  const jpeg = await sharp(await image.arrayBuffer())
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();
  return new Uint8Array(jpeg);
}

export function jpegResponse(jpeg: Uint8Array<ArrayBuffer>): Response {
  return new Response(jpeg, { headers: { "Content-Type": "image/jpeg" } });
}
