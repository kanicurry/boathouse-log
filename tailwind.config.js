/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#F6F6F3',
          surface: '#FFFFFF',
          subtle: '#EFEFEA',
        },
        navy: {
          DEFAULT: '#1B2D42',
          deep: '#132030',
          muted: '#4A5E74',
          tint: '#EDF1F5',
        },
        cedar: {
          DEFAULT: '#8C5E3C',
          dark: '#6D472B',
          soft: '#B58B68',
          tint: '#F5EFE9',
        },
        ink: {
          DEFAULT: '#1C2228',
          secondary: '#525C66',
          tertiary: '#7A838C',
        },
        rule: {
          DEFAULT: '#E4E4DE',
          strong: '#D0D0C8',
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
