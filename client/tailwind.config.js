/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Civic-signage palette — grounded in road signs, safety vests, blueprint paper
        asphalt: "#1B1E1C", // dark surface / ink
        surface: "#242824", // dark-mode card surface
        paper: "#ECEFE9", // light-mode background (cool concrete tint, not cream)
        card: "#F8F9F5", // light-mode card surface
        amber: {
          DEFAULT: "#F2A63B", // hazard / primary accent
          dark: "#D48C24",
        },
        teal: {
          DEFAULT: "#1F6F72", // civic trust / secondary accent
          light: "#2E8C8F",
        },
        concrete: "#888C82", // muted text / borders
        danger: "#D64545", // urgent status
      },
      fontFamily: {
        display: ["'Big Shoulders Display'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      letterSpacing: {
        signage: "0.08em",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        marquee: "marquee 28s linear infinite",
      },
    },
  },
  plugins: [],
};
