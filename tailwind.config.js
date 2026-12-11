/** Configuração do Tailwind do site AM Contábeis. O CSS final é gerado por `npm run build`. */
module.exports = {
  content: ['./index.html', './404.html', './assets/app.js'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      // Neutros com leve tom azul (combinam com o navy das fotos). 400-600 passam no contraste AA sobre os cards.
      colors: {
        zinc: {
          50: '#F4F7FC', 100: '#E8EDF5', 200: '#D3DBE9', 300: '#B9C4D8', 400: '#9AA8C2',
          500: '#8190AD', 600: '#7584A2', 700: '#4A5875', 800: '#1E2A44', 900: '#131B30', 950: '#0A0F1D',
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'pulse-green': 'pulse-green 2s ease-in-out infinite',
        ticker: 'ticker 32s linear infinite',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        'pulse-green': {
          '0%,100%': { boxShadow: '0 0 0 0 rgba(37,211,102,0.5)' },
          '50%': { boxShadow: '0 0 0 14px rgba(37,211,102,0)' },
        },
        ticker: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
      },
    },
  },
  plugins: [],
};
