import type { Config } from "tailwindcss";

/**
 * "Golden Hour in the Desert" design system.
 * Palette: golden-hour amber/terracotta, dusty rose, sage/palm green,
 * deep indigo "festival night," warm sand neutrals.
 */
const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Warm sand neutrals
        sand: {
          50: "#fbf7f0",
          100: "#f5ecdd",
          200: "#ecdcc2",
          300: "#dfc59c",
          400: "#cfa973",
          500: "#c08f53",
          600: "#a87544",
          700: "#8a5d3a",
          800: "#704c34",
          900: "#5d402e",
        },
        // Golden hour amber
        amber: {
          DEFAULT: "#f5a623",
          50: "#fff8eb",
          100: "#fdebc6",
          200: "#fbd88d",
          300: "#f9c254",
          400: "#f5a623",
          500: "#e08510",
          600: "#bb620c",
          700: "#95470f",
          800: "#793813",
          900: "#642f13",
        },
        // Terracotta
        terracotta: {
          DEFAULT: "#d96c4a",
          50: "#fdf3ef",
          100: "#fbe2d8",
          200: "#f6c4b1",
          300: "#ee9c80",
          400: "#e3744f",
          500: "#d96c4a",
          600: "#c0492a",
          700: "#a03921",
          800: "#843121",
          900: "#6e2c20",
        },
        // Dusty rose
        rose: {
          DEFAULT: "#cd7f8e",
          50: "#fbf2f4",
          100: "#f7e3e8",
          200: "#efc8d2",
          300: "#e2a1b3",
          400: "#cd7f8e",
          500: "#bb5d72",
          600: "#a4475d",
          700: "#88394d",
          800: "#723243",
          900: "#622d3c",
        },
        // Sage / palm green
        sage: {
          DEFAULT: "#7c9473",
          50: "#f3f6f1",
          100: "#e3ebde",
          200: "#c8d8bf",
          300: "#a3bd96",
          400: "#7c9473",
          500: "#5f7a57",
          600: "#4a6144",
          700: "#3c4e38",
          800: "#324030",
          900: "#2a362a",
        },
        // Deep indigo "festival night"
        night: {
          DEFAULT: "#1b1733",
          50: "#f4f3fa",
          100: "#e6e4f3",
          200: "#cfcce8",
          300: "#aaa4d4",
          400: "#8076bd",
          500: "#6053a4",
          600: "#4c4189",
          700: "#3f366f",
          800: "#2e2750",
          900: "#1b1733",
          950: "#100d20",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(245, 166, 35, 0.45)",
        "glow-rose": "0 0 40px -12px rgba(205, 127, 142, 0.5)",
        soft: "0 10px 40px -15px rgba(0, 0, 0, 0.4)",
        card: "0 8px 30px -12px rgba(27, 23, 51, 0.35)",
      },
      backgroundImage: {
        "golden-hour":
          "linear-gradient(180deg, #f9c254 0%, #e3744f 38%, #a4475d 64%, #3f366f 86%, #1b1733 100%)",
        "desert-night":
          "linear-gradient(180deg, #2e2750 0%, #1b1733 55%, #100d20 100%)",
        "dawn":
          "linear-gradient(180deg, #fbd88d 0%, #ee9c80 40%, #cd7f8e 70%, #6053a4 100%)",
        "sun-arc":
          "radial-gradient(ellipse 80% 50% at 50% 110%, rgba(245,166,35,0.55), transparent 70%)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "ferris-spin": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
        "ferris-spin": "ferris-spin 24s linear infinite",
        shimmer: "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
