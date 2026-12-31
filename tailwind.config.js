/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: {
          DEFAULT: '#0E111A',
          deep: '#070910',
          twilight: '#12182A',
          plum: '#18141E',
        },
        storm: {
          DEFAULT: '#0C121C',
          muted: '#1A222E',
          mist: '#9EB0C2',
          slate: '#6B7F94',
        },
        champagne: {
          DEFAULT: '#E8C98F',
          bright: '#F5DCA4',
          soft: '#C9A462',
        },
        rosegold: {
          DEFAULT: '#D89C92',
          bright: '#E89E96',
        },
        ivory: {
          DEFAULT: '#F4EFE6',
          muted: '#CFC7BA',
        },
        parchment: {
          DEFAULT: '#F7F1E6',
          aged: '#EFE5D4',
          edge: '#DFD2BC',
        },
        espresso: {
          DEFAULT: '#2B2320',
          muted: '#5D4F49',
        },
        wax: {
          DEFAULT: '#6E1F2E',
          dark: '#4D141F',
          emboss: '#C9A462',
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
        polaroid: '0 14px 34px -10px rgba(0, 0, 0, 0.55), 0 4px 12px -4px rgba(0, 0, 0, 0.35)',
        'polaroid-hover': '0 24px 48px -12px rgba(232, 201, 143, 0.16), 0 12px 28px -8px rgba(0, 0, 0, 0.6)',
        envelope: '0 26px 60px -18px rgba(0, 0, 0, 0.72), 0 0 80px -24px rgba(232, 201, 143, 0.18)',
        lantern: '0 0 28px rgba(255, 184, 92, 0.45), 0 0 60px rgba(255, 226, 168, 0.2)',
      },
    },
  },
  plugins: [],
};
