import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--background) / <alpha-value>)",
        foreground: "rgb(var(--foreground) / <alpha-value>)",
        primary: "rgb(var(--primary) / <alpha-value>)",
        secondary: "rgb(var(--secondary) / <alpha-value>)",
        accent: "rgb(var(--accent) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
      },
      fontFamily: {
        body: ["var(--font-inter)", "sans-serif"],
        heading: ["var(--font-nunito)", "sans-serif"],
      },
      boxShadow: {
        card: "0 18px 45px rgba(255, 107, 53, 0.12)",
        soft: "0 12px 30px rgba(26, 26, 46, 0.08)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      backgroundImage: {
        confetti:
          "radial-gradient(circle at 10% 20%, rgba(255, 217, 61, 0.35), transparent 18%), radial-gradient(circle at 85% 10%, rgba(107, 203, 119, 0.28), transparent 16%), radial-gradient(circle at 50% 80%, rgba(255, 107, 53, 0.18), transparent 20%)",
      },
    },
  },
  plugins: [],
};
export default config;
