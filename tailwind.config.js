/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          red: '#C8001A',
          redDark: '#9E0014',
          cream: '#FFF8E7',
          black: '#111111',
          muted: '#6B6B6B',
          white: '#FFFFFF',
          sand: '#F1E7D3',
          line: '#E7DAC3',
        },
        status: {
          pending: '#D97706',
          preparing: '#EA580C',
          ready: '#059669',
          cancelled: '#94A3B8',
        },
      },
      fontFamily: {
        display: ['Anton', 'Bowlby One', 'Archivo Black', 'Impact', 'sans-serif'],
        sans: ['DM Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        card: '0 12px 36px -18px rgba(17,17,17,0.26)',
        frame: '0 30px 90px -24px rgba(17,17,17,0.55)',
        hard: '4px 4px 0 #111111',
        soft: '0 2px 14px rgba(17,17,17,0.06)',
        red: '0 18px 40px -18px rgba(200,0,26,0.65)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-700px 0' },
          '100%': { backgroundPosition: '700px 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0) rotate(-1deg)' },
          '50%': { transform: 'translateY(-10px) rotate(1deg)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(200,0,26,0.0)' },
          '50%': { boxShadow: '0 0 0 6px rgba(200,0,26,0.12)' },
        },
        'pop-in': {
          '0%': { transform: 'scale(.86)', opacity: '0' },
          '70%': { transform: 'scale(1.03)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        ticker: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s linear infinite',
        float: 'float 5s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 1.8s ease-in-out infinite',
        'pop-in': 'pop-in .5s cubic-bezier(.2,.8,.2,1) both',
        'slide-up': 'slide-up .38s cubic-bezier(.2,.8,.2,1) both',
        ticker: 'ticker 28s linear infinite',
      },
      screens: {
        xs: '380px',
      },
    },
  },
  plugins: [],
};
