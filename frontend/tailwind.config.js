/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gaming: {
          darkest: '#070810',
          darker: '#0c0e1a',
          dark: '#121626',
          card: '#161b30',
          border: '#242b47',
          cyan: '#00f0ff',
          pink: '#f43f5e',
          purple: '#a855f7',
          emerald: '#10b981',
          amber: '#f59e0b',
        },
      },
      boxShadow: {
        'neon-cyan': '0 0 20px rgba(0, 240, 255, 0.45)',
        'neon-purple': '0 0 20px rgba(168, 85, 247, 0.45)',
        'neon-pink': '0 0 20px rgba(244, 63, 94, 0.45)',
        'neon-amber': '0 0 20px rgba(245, 158, 11, 0.45)',
        'neon-emerald': '0 0 20px rgba(16, 185, 129, 0.45)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { filter: 'drop-shadow(0 0 5px rgba(0, 240, 255, 0.5))' },
          '100%': { filter: 'drop-shadow(0 0 15px rgba(168, 85, 247, 0.8))' },
        },
      },
    },
  },
  plugins: [],
};

