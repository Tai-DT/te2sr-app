import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#FFFFFF',
        brand: {
          50: '#EEF4FE',
          100: '#DCE8FD',
          200: '#B9D1FB',
          300: '#8AB2F7',
          400: '#5A92F3',
          500: '#3B7FF0',
          600: '#1E6BEB',
          700: '#1557C7',
          800: '#1446A0',
          900: '#0F3478',
          /* Alias kept during migration so existing *-brand-blue tokens adopt logo blue */
          blue: '#1E6BEB',
        },
        navy: {
          900: '#0A1F4E',
          950: '#0E1636',
        },
        inputBorder: '#7C8AA0',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(15, 23, 42, 0.04), 0 2px 8px rgba(15, 23, 42, 0.04)',
        md: '0 4px 20px rgba(15, 23, 42, 0.06)',
        lg: '0 12px 32px rgba(15, 23, 42, 0.08)',
        brand: '0 4px 14px rgba(30, 107, 235, 0.28)',
        focus: '0 0 0 2px #FFFFFF, 0 0 0 4px #1E6BEB',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['var(--font-montserrat)', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      zIndex: {
        nav: '40',
        dropdown: '50',
        floating: '60',
        modal: '70',
        toast: '80',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideDown: {
          from: { opacity: '0', transform: 'translateY(-6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 200ms cubic-bezier(0.215, 0.61, 0.355, 1)',
        slideDown: 'slideDown 150ms cubic-bezier(0.215, 0.61, 0.355, 1)',
        slideUp: 'slideUp 200ms cubic-bezier(0.215, 0.61, 0.355, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
