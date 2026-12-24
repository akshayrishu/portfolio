/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        xs: '480px',
      },
      colors: {
        darkBg: "#000000",
        accentText: "#D7E2EA",
      },
      fontFamily: {
        kanit: ["Kanit", "sans-serif"],
        clash: ['"Clash Display"', "sans-serif"],
      },
    },
  },
  plugins: [],
}
