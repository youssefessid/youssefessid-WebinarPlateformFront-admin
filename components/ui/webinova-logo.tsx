interface LogoProps {
  width?: number
  height?: number
  className?: string
  brightMode?: boolean
}

export function WebinovaLogo({ width = 140, height = 40, className = "", brightMode = false }: LogoProps) {
  // Vibrant colors
  const primaryColor = brightMode ? "#ff3e8c" : "#e6156e" // Vibrant pink
  const secondaryColor = brightMode ? "#00f2d2" : "#00d4b8" // Vibrant teal
  const accentColor = brightMode ? "#9d4edd" : "#7b2cbf" // Vibrant purple
  const lightColor = brightMode ? "#ffffff" : "#f8f8f8" // White/light color

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 200 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Creative abstract knowledge spark/digital brain icon */}
      <g transform="translate(0, 5) scale(0.8)">
        {/* Central node/core */}
        <circle cx="25" cy="20" r="8" fill={primaryColor} />

        {/* Orbital rings */}
        <ellipse
          cx="25"
          cy="20"
          rx="15"
          ry="12"
          stroke={secondaryColor}
          strokeWidth="2"
          fill="none"
          transform="rotate(30, 25, 20)"
        />
        <ellipse
          cx="25"
          cy="20"
          rx="18"
          ry="14"
          stroke={accentColor}
          strokeWidth="1.5"
          fill="none"
          transform="rotate(-15, 25, 20)"
        />

        {/* Connection lines/synapses */}
        <path d="M25,12 L30,5 L35,8" stroke={primaryColor} strokeWidth="1.5" fill="none" />
        <path d="M33,20 L42,18 L45,22" stroke={secondaryColor} strokeWidth="1.5" fill="none" />
        <path d="M25,28 L30,35 L25,38" stroke={accentColor} strokeWidth="1.5" fill="none" />
        <path d="M17,20 L8,22 L5,18" stroke={primaryColor} strokeWidth="1.5" fill="none" />

        {/* Energy dots/particles */}
        <circle cx="30" cy="5" r="1.5" fill={primaryColor} />
        <circle cx="42" cy="18" r="1.5" fill={secondaryColor} />
        <circle cx="30" cy="35" r="1.5" fill={accentColor} />
        <circle cx="8" cy="22" r="1.5" fill={primaryColor} />
        <circle cx="35" cy="8" r="1" fill={lightColor} />
        <circle cx="45" cy="22" r="1" fill={lightColor} />
        <circle cx="25" cy="38" r="1" fill={lightColor} />
        <circle cx="5" cy="18" r="1" fill={lightColor} />
      </g>

      {/* Text "Webinova" */}
      <text x="45" y="35" fontFamily="Arial, sans-serif" fontSize="28" fontWeight="bold">
        <tspan fill={primaryColor}>Webi</tspan>
        <tspan fill={secondaryColor}>nova</tspan>
      </text>
    </svg>
  )
}

