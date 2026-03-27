/** @type {import('tailwindcss').Config} */
export default {
  content: ["./public/**/*.html", "./src/**/*.{ts,js}"],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: "#0A0A0A",
          surface: "#12141A",
          "surface-alt": "#1A1D24",
          border: "#2A2E39",
        },
        brand: {
          400: "#F3D88D",
          500: "#D4AF37", // Metallic Gold
          600: "#C6A85E",
          700: "#B09549",
        },
        risk: {
          high: "#E05252",
          medium: "#E0B84C",
          low: "#3FAF7A",
          info: "#4A90E2",
        },
        text: {
          primary: "#EDEDED",
          secondary: "#9AA0A6",
        }
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      animation: {
        "fade-in": "fade-in 0.3s ease-out forwards",
        "pulse-glow": "pulse-glow 4s ease-in-out infinite",
        "breathe-red": "breathe-red 3s ease-in-out infinite",
        "grid-pan": "grid-pan 20s linear infinite",
        "slide-down": "slide-down 0.2s ease-out forwards",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "scale(0.98)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.6", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.05)" },
        },
        "breathe-red": {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "1", boxShadow: "0 0 10px rgba(224, 82, 82, 0.5)" },
        },
        "grid-pan": {
          "0%": { backgroundPosition: "0% 0%" },
          "100%": { backgroundPosition: "100% 100%" },
        },
        "slide-down": {
          "0%": { opacity: "0", transform: "translateY(-10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        }
      },
    },
  },
  plugins: [],
};
