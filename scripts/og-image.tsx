/** @format */

// Source for public/og-image.png. To regenerate: copy to
// src/app/opengraph-image.tsx, run `npm run build`, copy
// out/opengraph-image to public/og-image.png, delete the copy.

import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const alt = "Muhammad Rahmatullah, Senior Software Engineer in Jakarta";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px 88px",
          background: "#fcfcfb",
          color: "#1b1b1b",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -1 }}>
            Muhammad Rahmatullah
          </div>
          <div style={{ fontSize: 38, color: "#3d3d3d", marginTop: 18 }}>
            Senior Software Engineer, Jakarta
          </div>
          <div style={{ fontSize: 30, color: "#6b6b6b", marginTop: 36, maxWidth: 940 }}>
            Lending integrations and data pipelines at Kredivo. Previously
            Stockbit and Mekari.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            borderTop: "2px solid #e4e4e0",
            paddingTop: 28,
            fontSize: 28,
            color: "#1d4ed8",
          }}
        >
          muhammadrahmatullah.com
        </div>
      </div>
    ),
    size
  );
}
