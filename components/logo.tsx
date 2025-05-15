export function Logo({ size = 40 }: { size?: number }) {

  const primaryColor = "#e6156e" 
  const secondaryColor = "#00d4b8" 
  const accentColor = "#7b2cbf" 

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      {}
      <circle cx="60" cy="60" r="20" fill={primaryColor} />

      {}
      <ellipse
        cx="60"
        cy="60"
        rx="35"
        ry="28"
        stroke={secondaryColor}
        strokeWidth="3"
        fill="none"
        transform="rotate(30, 60, 60)"
      />
      <ellipse
        cx="60"
        cy="60"
        rx="42"
        ry="32"
        stroke={accentColor}
        strokeWidth="2"
        fill="none"
        transform="rotate(-15, 60, 60)"
      />

      {}
      <path d="M60,40 L70,25 L80,30" stroke={primaryColor} strokeWidth="2" fill="none" />
      <path d="M78,60 L95,55 L100,65" stroke={secondaryColor} strokeWidth="2" fill="none" />
      <path d="M60,80 L70,95 L60,100" stroke={accentColor} strokeWidth="2" fill="none" />
      <path d="M42,60 L25,65 L20,55" stroke={primaryColor} strokeWidth="2" fill="none" />

      {}
      <circle cx="70" cy="25" r="3" fill={primaryColor} />
      <circle cx="95" cy="55" r="3" fill={secondaryColor} />
      <circle cx="70" cy="95" r="3" fill={accentColor} />
      <circle cx="25" cy="65" r="3" fill={primaryColor} />
    </svg>
  )
}
