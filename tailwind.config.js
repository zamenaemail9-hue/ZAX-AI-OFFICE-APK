/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        night: {
          950: '#060209',
          900: '#0a0512',
          850: '#0f0a1d',
          800: '#150f28',
          700: '#1e1535',
          600: '#2a1f4a',
        },
        neon: {
          DEFAULT: '#a855f7',
          bright: '#c084fc',
          soft: '#d8b4fe',
          dim: '#7e22ce',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
      },
      boxShadow: {
        'neon-sm': '0 0 8px rgba(168,85,247,0.45)',
        neon: '0 0 16px rgba(168,85,247,0.4), 0 0 32px rgba(168,85,247,0.15)',
        'neon-lg': '0 0 24px rgba(168,85,247,0.55), 0 0 64px rgba(168,85,247,0.25)',
      },
      keyframes: {
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        typing: {
          '0%, 60%, 100%': { transform: 'translateY(0)' },
          '30%': { transform: 'translateY(-4px)' },
        },
        scan: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(220%)' },
        },
      },
      animation: {
        'float-slow': 'float-slow 4s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2.2s ease-in-out infinite',
        typing: 'typing 1.2s ease-in-out infinite',
        scan: 'scan 2.4s linear infinite',
      },
    },
  },
  plugins: [],
};
