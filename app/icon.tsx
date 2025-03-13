import { ImageResponse } from "next/og"

// Route segment config
export const runtime = "edge"

// Image metadata
export const size = {
  width: 32,
  height: 32,
}
export const contentType = "image/png"

// Image generation
export default function Icon() {
  // Couleurs du logo Webinova
  const primaryColor = "#e6156e" // Vibrant pink
  const secondaryColor = "#00d4b8" // Vibrant teal
  const accentColor = "#7b2cbf" // Vibrant purple

  return new ImageResponse(
    <div
      style={{
        fontSize: 24,
        background: "white",
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "50%",
      }}
    >
      {/* Cercle central */}
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Cercle central */}
        <circle cx="16" cy="16" r="6" fill={primaryColor} />

        {/* Anneaux orbitaux */}
        <ellipse
          cx="16"
          cy="16"
          rx="10"
          ry="8"
          stroke={secondaryColor}
          strokeWidth="1.5"
          fill="none"
          transform="rotate(30, 16, 16)"
        />
        <ellipse
          cx="16"
          cy="16"
          rx="12"
          ry="9"
          stroke={accentColor}
          strokeWidth="1"
          fill="none"
          transform="rotate(-15, 16, 16)"
        />
      </svg>
    </div>,
    {
      ...size,
    },
  )
}

