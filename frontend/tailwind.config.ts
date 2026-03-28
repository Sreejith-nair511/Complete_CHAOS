import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        panel: "rgba(15, 23, 42, 0.58)"
      },
      boxShadow: {
        neon: "0 0 30px rgba(34, 211, 238, 0.25)"
      }
    }
  },
  plugins: []
};

export default config;
