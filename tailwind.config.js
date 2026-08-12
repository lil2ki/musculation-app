/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0A0A0B',
          900: '#131315',
          800: '#1C1C1F',
          700: '#28282C',
          600: '#3A3A40',
        },
        chalk: {
          100: '#F5F5F4',
          300: '#C7C7CA',
          500: '#8A8A8E',
        },
        ember: {
          DEFAULT: '#D6362B',
          soft: '#7A231F',
        },
        volt: {
          DEFAULT: '#2F6FFF',
          soft: '#1B3E8F',
        },
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
}
