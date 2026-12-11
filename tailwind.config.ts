import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#101C35", 800: "#17274A", 700: "#223563", 600: "#33477A" },
        brand: { DEFAULT: "#E87932", dark: "#C9631F", light: "#FDEBDD" },
        sky: { 50: "#F2F8FE", 100: "#DEEBFA", 200: "#BFD9F4", 400: "#6EA6DD", 600: "#2F6FB5" },
        mist: "#F4F6FA",
      },
      fontFamily: { sans: ['"Plus Jakarta Sans Variable"', "ui-sans-serif", "system-ui", "sans-serif"] },
      boxShadow: {
        soft: "0 10px 30px -12px rgba(16,28,53,0.18)",
        card: "0 1px 2px rgba(16,28,53,0.05), 0 8px 24px -12px rgba(16,28,53,0.14)",
      },
      keyframes: {
        fadeUp: { "0%": { opacity: "0", transform: "translateY(14px)" }, "100%": { opacity: "1", transform: "none" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
      },
      animation: { "fade-up": "fadeUp .6s ease-out both", float: "float 6s ease-in-out infinite" },
    },
  },
  plugins: [],
};
export default config;
