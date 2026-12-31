/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#F6F3EC',
          surface: '#FCFBF8',
          subtle: '#EFECE3',
        },
        navy: {
          DEFAULT: '#1B2D42',
          deep: '#132030',
          muted: '#485C72',
          tint: '#E7ECF1',
        },
        cedar: {
          DEFAULT: '#8C5E3C',
          dark: '#6D472B',
          soft: '#B58B68',
          tint: '#F3EAE1',
        },
        ink: {
          DEFAULT: '#1E242B',
          secondary: '#56606B',
          tertiary: '#7D8791',
        },
        rule: {
          DEFAULT: '#DDD8CD',
          strong: '#C8C1B4',
        },
      },
      fontFamily: {
        sans: [
          '"Hiragino Sans"',
          '"Hiragino Kaku Gothic ProN"',
          '"Yu Gothic UI"',
          '"Noto Sans JP"',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
        serif: [
          '"Hiragino Mincho ProN"',
          '"Yu Mincho"',
          '"Noto Serif JP"',
          'Georgia',
          'serif',
        ],
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          '"SF Mono"',
          'Menlo',
          'Consolas',
          'monospace',
        ],
      },
    },
  },
  plugins: [],
};
