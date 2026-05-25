/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        court: {
          50: '#f4f6fa',
          100: '#e9edf5',
          200: '#ccd7e9',
          300: '#a0b7d7',
          400: '#6d91c1',
          500: '#4a70a4',
          600: '#375683',
          700: '#2d456b',
          800: '#223351',
          900: '#152033',
          950: '#0b101c',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
