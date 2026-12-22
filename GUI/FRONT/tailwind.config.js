/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        navy: {
          950: "#0B1020",
          900: "#11182C",
          850: "#162038",
          800: "#1D2945",
        },
        warm: {
          50: "#FAF9F6",
          100: "#F3F1EC",
        },
      },
      boxShadow: {
        glow: "0 0 32px -6px rgba(124, 58, 237, 0.55)",
        glass: "0 14px 36px -14px rgba(2, 6, 23, 0.55)",
      },
    },
  },
  plugins: [],
};
