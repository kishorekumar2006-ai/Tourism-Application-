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
        baseForest: '#031F1B',
        secondaryBg: '#042F2A',
        deepEmerald: '#064E3B',
        emeraldAccent: '#07845F',
        emeraldPrimary: '#07845F',
        brightAccent: '#10B981',
        mintHighlight: '#A7F3D0',
        mintAccent: '#6EE7B7',
        accentText: '#6EE7B7',
        forest: {
          DEFAULT: '#042F2A',
          deep: '#021613',
          950: '#021411',
          900: '#031F1B',
          800: '#042F2A',
          700: '#064E3B',
        },
        textColor: {
          primary: '#FFFFFF',
          secondary: '#F1F5F9',
          body: '#D1DED8',
          description: '#B4C8C0',
          muted: '#A0B7AD',
          accent: '#6EE7B7',
        },
        darkGlass: {
          surface: 'rgba(4, 47, 42, 0.60)',
          card: 'rgba(4, 47, 42, 0.65)',
          cardElevated: 'rgba(6, 78, 59, 0.70)',
          sidebar: 'rgba(3, 31, 27, 0.85)',
          navbar: 'rgba(3, 31, 27, 0.80)',
          input: 'rgba(3, 31, 27, 0.70)',
          border: 'rgba(255, 255, 255, 0.12)',
          borderHover: 'rgba(110, 231, 183, 0.35)',
        },
        sdg: {
          8: '#A21942',
          11: '#FD9D24',
          12: '#BF8B2E',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.25), inset 0 1px 0 0 rgba(255, 255, 255, 0.10)',
        'glass-hover': '0 12px 40px 0 rgba(0, 0, 0, 0.38), inset 0 1px 0 0 rgba(255, 255, 255, 0.18)',
        'glass-glow': '0 0 20px rgba(7, 132, 95, 0.25), 0 8px 32px 0 rgba(0, 0, 0, 0.35)',
      },
      backdropBlur: {
        'glass': '20px',
        'glass-deep': '28px',
      }
    },
  },
  plugins: [],
}
