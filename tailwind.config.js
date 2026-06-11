/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        cream: '#F5F0E8',
        sand: '#E8DFD0',
        forest: '#2D5016',
        'forest-light': '#3D6B20',
        charcoal: '#1A1A1A',
        muted: '#6B6460',
        card: '#FDFAF5',
      },
    },
  },
  plugins: [],
}