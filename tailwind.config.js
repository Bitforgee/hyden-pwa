/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx,html}",
  ],
  theme: {
    extend: {
      colors: {
        "primary": "#081715",
        "background-light": "#f6f8f7",
        "background-dark": "#141e1d",
        "deep-green": "#081715",
        "soft-green": "#7C8E80",
        "medium-green": "#2D4A35",
        "status-ok": "#34A853",
        "status-warning": "#F7D154",
        "status-critical": "#D64545"
      },
      fontFamily: {
        "display": ["Manrope", "sans-serif"],
        "lexend": ["Lexend", "sans-serif"]
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "full": "9999px"
      },
    },
  },
  plugins: [],
  darkMode: "class",
}

