/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17233b",
        muted: "#78849a",
        line: "#e8ebf2",
        wash: "#f6f7fb",
        brand: "#4f63e8",
        mint: "#dff6ee",
      },
      boxShadow: { card: "0 8px 26px rgba(30,45,80,.045)" },
      borderRadius: { "2xl": "18px" },
    },
  },
  plugins: [],
};
