/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#070A11',
        surface: {
          DEFAULT: '#0C111D',
          card: '#111827',
          elevated: '#161F33',
          hover: '#1C2740',
        },
        line: {
          subtle: 'rgba(148, 163, 184, 0.11)',
          strong: 'rgba(148, 163, 184, 0.22)',
          accent: 'rgba(99, 130, 246, 0.42)',
        },
        brand: {
          blue: '#4F8EF7',
          violet: '#7C6BF2',
          cyan: '#38BDF8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        panel: '0 8px 30px rgba(0, 0, 0, 0.35)',
        soft: '0 1px 0 rgba(255, 255, 255, 0.04) inset',
      },
    },
  },
  plugins: [],
};
