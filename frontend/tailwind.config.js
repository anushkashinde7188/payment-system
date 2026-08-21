/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f4ff',
          100: '#e0e9ff',
          200: '#c7d7fe',
          300: '#a4bcfd',
          400: '#7a96fc',
          500: '#526cf7',
          600: '#3b4bf0',
          700: '#2d38db',
          800: '#272eb2',
          900: '#242b8d',
          950: '#151854',
        },
        phonepe: {
          purple: '#5f259f',
          deepPurple: '#4a1584',
          lightPurple: '#7b3dbd',
          accent: '#00baf2',
          teal: '#00d2b5',
          dark: '#0f172a',
          card: '#1e293b'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow': '0 0 25px -5px rgba(95, 37, 159, 0.3)',
        'glow-cyan': '0 0 25px -5px rgba(0, 186, 242, 0.3)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
      }
    },
  },
  plugins: [],
}
