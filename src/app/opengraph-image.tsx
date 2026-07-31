import { ImageResponse } from "next/og"

export const alt = "NARA — Assistant IA personnel de création de contenu"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#F8F7F4",
          color: "#1F2937",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 120,
            fontWeight: 800,
            letterSpacing: "-0.02em",
          }}
        >
          NARA
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 44,
            fontWeight: 700,
            color: "#2563EB",
            marginTop: 24,
          }}
        >
          Écrivez comme vous.
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 26,
            color: "#64748B",
            marginTop: 20,
          }}
        >
          Assistant IA personnel de création de contenu
        </div>
      </div>
    ),
    { ...size }
  )
}
