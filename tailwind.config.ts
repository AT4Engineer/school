import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: "#0f0f12",
          raised: "#18181f",
          border: "#2a2a35",
        },
        accent: {
          DEFAULT: "#f97316",
          muted: "#fb923c",
        },
      },
    },
  },
  plugins: [],
};
export default config;
