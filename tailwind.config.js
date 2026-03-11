/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        resona: {
          50:  '#e8f5ee',
          100: '#c5e8d3',
          200: '#9dd5b4',
          300: '#6dc294',
          400: '#3daf74',
          500: '#008c4a',
          600: '#007a40',
          700: '#006635',
          800: '#00522a',
          900: '#003e20',
        }
      }
    }
  },
  plugins: [],
}
