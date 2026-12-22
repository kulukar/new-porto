import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import { siteConfig } from "@/data/site";
import { ogFonts, ogSize, jpegResponse, toJpeg } from "@/lib/og";

export const alt =
  "Illustration of Sareh Azis Panegar flying a kite in a sunlit green meadow, with the text Sareh Azis Panegar, Product Designer";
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
            left: 56,
            bottom: 52,
            display: "flex",
            flexDirection: "column",
            color: "#111318",
          }}
        >
          <div style={{ fontFamily: "Caveat Brush", fontSize: 92, lineHeight: 1 }}>
            {siteConfig.brand.name}
          </div>
          <div style={{ display: "flex", gap: 9, marginTop: 14, fontSize: 38 }}>
            <span>Product</span>
            <span>Designer</span>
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
