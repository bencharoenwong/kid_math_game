/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        // A phone held sideways: put the question beside the number pad
        sideways: { raw: '(orientation: landscape) and (max-height: 500px)' },
      },
    },
  },
  plugins: [],
}
