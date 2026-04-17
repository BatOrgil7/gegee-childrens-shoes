import { ImageResponse } from "next/og";

import { siteConfig } from "@/lib/constants";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: "linear-gradient(135deg, #FFF9F5 0%, #FFE8D9 60%, #FFF4B8 100%)",
          color: "#1A1A2E",
          fontFamily: "sans-serif",
          padding: 48,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            borderRadius: 32,
            background: "rgba(255,255,255,0.76)",
            padding: 48,
          }}
        >
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <div
              style={{
                width: 72,
                height: 72,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 999,
                background: "#FF6B35",
                color: "white",
                fontSize: 34,
              }}
            >
              ✨
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 54, fontWeight: 800 }}>{siteConfig.nameMn}</div>
              <div style={{ fontSize: 26, opacity: 0.8 }}>{siteConfig.taglineEn}</div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div style={{ fontSize: 32, maxWidth: 820 }}>
              Kids and baby shoes inside UB MART department store, Ulaanbaatar.
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "14px 24px",
                borderRadius: 999,
                background: "#FFD93D",
                fontSize: 24,
                fontWeight: 700,
              }}
            >
              gegee.mn
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
