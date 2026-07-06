import type { Config } from "tailwindcss";

/**
 * Design tokens pulled from the Ielts Pro Figma:
 * indigo primary, lavender canvas, white rounded cards, chart accents.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#DEE0F5", // lavender page background behind cards
        primary: {
          DEFAULT: "#2E31D4", // logo, primary buttons, motivation card
          600: "#3A3DE0",
          soft: "#6C74E8", // lighter periwinkle (login "Next" button)
        },
        ink: {
          DEFAULT: "#141238", // dark navy headings
          muted: "#6B7280", // secondary text
        },
        active: "#D3D8FE", // sidebar active item background
        chart: {
          green: "#22C55E", // listening line
          blue: "#2563EB", // completion pie (done)
          red: "#E11D48", // completion pie (remaining)
        },
      },
      fontFamily: {
        display: ["var(--font-poppins)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "1.5rem",
      },
      boxShadow: {
        card: "0 10px 30px -12px rgba(46, 49, 212, 0.15)",
      },
    },
  },
  plugins: [],
};

export default config;
