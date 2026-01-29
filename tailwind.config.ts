import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        // Notion-inspired palette
        'notion-text': '#37352F',
        'notion-text-secondary': '#787774',
        'notion-text-tertiary': '#9B9A97',
        'notion-bg': '#FFFFFF',
        'notion-bg-secondary': '#F7F7F7',
        'notion-border': '#E9E9E7',
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Helvetica Neue',
          'sans-serif',
        ],
      },
      fontSize: {
        xs: ['12px', { lineHeight: '1.5' }],
        sm: ['14px', { lineHeight: '1.6' }],
        base: ['14px', { lineHeight: '1.6' }],
        lg: ['16px', { lineHeight: '1.6' }],
        xl: ['20px', { lineHeight: '1.3' }],
        '2xl': ['24px', { lineHeight: '1.3' }],
        '3xl': ['32px', { lineHeight: '1.2' }],
      },
      letterSpacing: {
        tight: '-0.02em',
        wide: '0.04em',
      },
      borderRadius: {
        notion: '8px',
      },
      boxShadow: {
        notion: '0 1px 3px rgba(0, 0, 0, 0.04)',
        'notion-lg': '0 2px 8px rgba(0, 0, 0, 0.08)',
      },
    },
  },
  plugins: [],
} satisfies Config;
