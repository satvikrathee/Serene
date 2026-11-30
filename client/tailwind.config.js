/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        serene: {
          dark: '#0D111F',
          surfaceDark: '#161B30',
          cardDark: 'rgba(22, 27, 48, 0.7)',
          borderDark: 'rgba(255, 255, 255, 0.08)',
          light: '#FBF8F3',
          surfaceLight: '#FFFFFF',
          cardLight: 'rgba(255, 255, 255, 0.75)',
          borderLight: 'rgba(0, 0, 0, 0.06)',
          lavender: '#B8A9FF',
          teal: '#7FD6C7',
          peach: '#FFC9A8',
          rose: '#F7B2B7',
          sky: '#93C5FD'
        }
      },
      fontFamily: {
        serif: ['Fraunces', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['DM Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'breathe-slow': 'breathe 16s ease-in-out infinite',
        'float-slow': 'float 8s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 4s ease-in-out infinite',
      },
      keyframes: {
        breathe: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.6' },
          '50%': { transform: 'scale(1.35)', opacity: '0.9' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '0.8' },
        }
      }
    },
  },
  plugins: [],
}
