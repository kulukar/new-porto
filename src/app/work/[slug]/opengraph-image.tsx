import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getProjectBySlug, getProjectSlugParams } from "@/data/projects";
import { siteConfig } from "@/data/site";
import { ogFonts, ogSize } from "@/lib/og";

export const alt = "Case study cover";
export const size = ogSize;
export const contentType = "image/png";

const BAND_HEIGHT = 140;

export function generateStaticParams() {
  return getProjectSlugParams();
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  const cover = project
    ? `data:image/jpeg;base64,${await readFile(
        join(process.cwd(), "src/assets/og/covers", `${project.slug}.jpg`),
        "base64",
      )}`
    : null;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          background: "#111318",
          fontFamily: "Geist",
          color: "white",
        }}
      >
        <div style={{ display: "flex", height: size.height - BAND_HEIGHT }}>
          {cover && (
             
            <img
              src={cover}
              width={size.width}
              height={size.height - BAND_HEIGHT}
              alt=""
              style={{ objectFit: "cover", objectPosition: "center 30%" }}
            />
          )}
        </div>
        <div
          style={{
            display: "flex",
            height: BAND_HEIGHT,
            padding: "0 56px",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Vois Rainy", fontSize: 54, lineHeight: 1 }}>
              {project?.title ?? "Case study"}
            </div>
            <div style={{ marginTop: 16, fontSize: 22, opacity: 0.6 }}>
              {project?.discipline ?? ""}
            </div>
          </div>
          <div style={{ fontSize: 22, opacity: 0.6 }}>{siteConfig.brand.name}</div>
        </div>
      </div>
    ),
    { ...size, fonts: ogFonts },
  );
}
