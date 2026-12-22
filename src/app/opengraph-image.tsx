import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import { siteConfig } from "@/data/site";
import { ogFonts, ogSize, jpegResponse, toJpeg } from "@/lib/og";

export const alt =
  "Illustration of Sareh Azis Panegar standing in a green meadow, with the text Sareh Azis Panegar, Product Designer";
export const size = ogSize;
export const contentType = "image/jpeg";

const heroImage = await readFile(
  join(process.cwd(), "src/assets/og/hero.jpg"),
  "base64",
);

async function renderImage() {
  "use cache";
  cacheLife("max");
  return toJpeg(new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          fontFamily: "Geist",
        }}
      >
        { }
        <img
          src={`data:image/jpeg;base64,${heroImage}`}
          width={size.width}
          height={size.height}
          alt=""
          style={{ position: "absolute", top: 0, left: 0 }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: size.width,
            height: size.height,
            display: "flex",
            backgroundImage:
              "linear-gradient(180deg, rgba(17,19,24,0.88) 0%, rgba(17,19,24,0.6) 28%, rgba(17,19,24,0) 52%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 48,
            left: 64,
            display: "flex",
            flexDirection: "column",
            color: "white",
          }}
        >
          <div style={{ fontFamily: "Vois Rainy", fontSize: 80, lineHeight: 1 }}>
            {siteConfig.brand.name.toUpperCase()}
          </div>
          <div style={{ marginTop: 16, fontSize: 30, opacity: 0.9 }}>
            Product Designer
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: ogFonts },
  ));
}

export default async function Image() {
  return jpegResponse(await renderImage());
}
