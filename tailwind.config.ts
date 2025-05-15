import type { Config } from "tailwindcss"
import { fontFamily } from "tailwindcss/defaultTheme"

const config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
    "*.{js,ts,jsx,tsx,mdx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        // Webinova brand colors - exact hex values
        primary: {
          DEFAULT: "#3C6E71", // Teal/blue-green
          foreground: "#ffffff",
          50: "#ebf5f5",
          100: "#d7ebeb",
          200: "#afd7d8",
          300: "#87c3c5",
          400: "#5fafb2",
          500: "#3C6E71", // Base color
          600: "#355e61",
          700: "#2e4f51",
          800: "#273f41",
          900: "#1f3031",
          950: "#0a1011",
        },
        secondary: {
          DEFAULT: "#4A8183", // Lighter teal
          foreground: "#ffffff",
          50: "#edf6f6",
          100: "#dbeded",
          200: "#b7dbdb",
          300: "#93c9c9",
          400: "#6fb7b7",
          500: "#4A8183", // Base color
          600: "#3f6e70",
          700: "#355b5d",
          800: "#2a494a",
          900: "#203738",
          950: "#0b1212",
        },
        accent: {
          DEFAULT: "#284B63", // Complementary blue
          foreground: "#ffffff",
          50: "#e9eef2",
          100: "#d3dde5",
          200: "#a7bbcb",
          300: "#7b99b1",
          400: "#4f7797",
          500: "#284B63", // Base color
          600: "#224054",
          700: "#1c3646",
          800: "#172b37",
          900: "#112129",
          950: "#060b0e",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", ...fontFamily.sans],
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "pulse-subtle": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.8" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "pulse-subtle": "pulse-subtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      boxShadow: {
        "teal-glow": "0 0 15px rgba(60, 110, 113, 0.5)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config
