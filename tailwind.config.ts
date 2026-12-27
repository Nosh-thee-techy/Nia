import type { Config } from "tailwindcss";

const config: Config = {
  theme: {
    extend: {
      colors: {
        plum: "#4B103F",
        butter: "#F7D774",
        cream: "#FFF8EC",
        lilac: "#E8DFF2",
        coral: "#E86A4A",
        ink: "#24101F",
        card: "#FFFDF8",
        border: "rgba(75,16,63,0.10)",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "sans-serif"],
        hand: ["var(--font-hand)", "cursive"],
      },
      borderRadius: {
        card: "20px",
        input: "14px",
        pill: "999px",
        arch: "999px 999px 20px 20px",
      },
      boxShadow: {
        nia: "0 8px 30px rgba(75,16,63,0.08)",
      },
    },
  },
};

export default config;
