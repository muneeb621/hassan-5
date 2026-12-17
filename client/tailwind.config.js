/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#04050c',
          900: '#070912',
          850: '#090c17',
          800: '#0b0f1d',
          700: '#111527',
          600: '#181d33',
        },
        aurora: {
          violet: '#8b5cf6',
          indigo: '#6366f1',
          cyan: '#22d3ee',
          pink: '#e879f9',
          mint: '#34d399',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'aurora-glow':
          'radial-gradient(60% 60% at 20% 10%, rgba(139,92,246,.22) 0%, transparent 60%), radial-gradient(50% 50% at 85% 15%, rgba(34,211,238,.14) 0%, transparent 60%), radial-gradient(70% 70% at 50% 100%, rgba(232,121,249,.10) 0%, transparent 60%)',
        'card-sheen':
          'linear-gradient(135deg, rgba(255,255,255,.10) 0%, rgba(255,255,255,0) 40%)',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(139,92,246,.35), 0 24px 70px -20px rgba(139,92,246,.55)',
        'glow-cyan': '0 0 0 1px rgba(34,211,238,.3), 0 24px 70px -20px rgba(34,211,238,.4)',
        card: '0 24px 60px -30px rgba(0,0,0,.85), inset 0 1px 0 rgba(255,255,255,.06)',
        float: '0 30px 80px -30px rgba(0,0,0,.9)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-22px) rotate(1.5deg)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '.5', transform: 'scale(1)' },
          '50%': { opacity: '.9', transform: 'scale(1.08)' },
        },
        'spin-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        float: 'float 7s ease-in-out infinite',
        'float-slow': 'float-slow 11s ease-in-out infinite',
        marquee: 'marquee 32s linear infinite',
        shimmer: 'shimmer 2.4s linear infinite',
        'pulse-glow': 'pulse-glow 6s ease-in-out infinite',
        'spin-slow': 'spin-slow 18s linear infinite',
      },
    },
  },
  plugins: [],
};
