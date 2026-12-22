import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ImageResponse } from "next/og";
import sharp from "sharp";

export const ogSize = { width: 1200, height: 630 };

const [caveatBrush, geist] = await Promise.all([
  readFile(join(process.cwd(), "src/assets/og/CaveatBrush-Regular.ttf")),
  readFile(join(process.cwd(), "src/assets/og/Geist-Regular.ttf")),
]);

export const ogFonts = [
  { name: "Geist", data: geist, style: "normal" as const, weight: 400 as const },
  { name: "Caveat Brush", data: caveatBrush, style: "normal" as const, weight: 400 as const },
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
