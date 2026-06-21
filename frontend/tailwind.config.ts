import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: "#f97316",
          dark: "#111827",
          muted: "#374151",
          light: "#f3f4f6",
        },
      },
    },
  },
  plugins: [],
};

export default config;
