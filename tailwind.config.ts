import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./features/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        gkli: {
          primary: "#0F4C81",
          deep: "#0A3559",
          soft: "#E8F1F8",
          line: "#D7E4EF",
          ink: "#162233",
          muted: "#64748B",
          bg: "#F7F9FC",
        },
      },
      boxShadow: {
        card: "0 18px 45px rgba(15, 76, 129, 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
