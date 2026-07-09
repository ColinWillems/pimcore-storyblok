import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Storyblok brand blue for consistency in the editor
        sb: {
          blue: "#00b3b0",
          dark: "#1b2535",
        },
      },
    },
  },
  plugins: [],
};

export default config;
