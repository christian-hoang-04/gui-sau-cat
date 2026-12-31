/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Warm sunlit gallery opening palette (0.00–0.58)
        cream: {
          DEFAULT: '#FAF1E4',
          peach: '#F4DEC9',
          linen: '#FBF4EC',
          edge: '#E6D5C1',
        },
        ink: {
          DEFAULT: '#332724',
          soft: '#66544F',
          muted: '#86726C',
        },
        sage: {
          DEFAULT: '#8FA88B',
          soft: '#DCE5D7',
          deep: '#5C7559',
        },
        // Pastel-blush & rose wax accents
        rosewax: {
          DEFAULT: '#A94F62',
          dark: '#7F3444',
          blush: '#E9B9BE',
          gold: '#D8B27A',
        },
        // Candlelit twilight finale palette (0.58–1.00)
        midnight: {
          DEFAULT: '#14192C',
          deep: '#0E1220',
          indigo: '#263248',
          slate: '#3A4660',
        },
        champagne: {
          DEFAULT: '#E8C98F',
          bright: '#F5DCA4',
          soft: '#C9A462',
        },
        ivory: {
          DEFAULT: '#F6F1EA',
          muted: '#D5CCC2',
        },
        lantern: {
          DEFAULT: '#FFB85C',
          glow: '#FFE2A8',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        letter: ['"Lora"', 'Georgia', 'serif'],
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        script: ['"Dancing Script"', 'cursive'],
      },
      boxShadow: {
        'glass-light': '0 16px 42px -18px rgba(84, 58, 48, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.72)',
        'glass-twilight': '0 20px 50px -18px rgba(6, 8, 18, 0.56), inset 0 1px 0 rgba(255, 245, 232, 0.16)',
        envelope: '0 24px 56px -18px rgba(10, 12, 24, 0.42), 0 0 60px -22px rgba(233, 185, 190, 0.28)',
        lantern: '0 0 28px rgba(255, 184, 92, 0.45), 0 0 60px rgba(255, 226, 168, 0.2)',
      },
    },
  },
  plugins: [],
};
