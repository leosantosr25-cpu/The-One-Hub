/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './core/**/*.{js,jsx}',
    './modulos/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      colors: {
        violet: {
          50: 'rgb(var(--accent-50) / <alpha-value>)',
          100: 'rgb(var(--accent-100) / <alpha-value>)',
          200: 'rgb(var(--accent-200) / <alpha-value>)',
          300: 'rgb(var(--accent-300) / <alpha-value>)',
          400: 'rgb(var(--accent-400) / <alpha-value>)',
          500: 'rgb(var(--accent-500) / <alpha-value>)',
          600: 'rgb(var(--accent-600) / <alpha-value>)',
          700: 'rgb(var(--accent-700) / <alpha-value>)',
          800: 'rgb(var(--accent-800) / <alpha-value>)',
          900: 'rgb(var(--accent-900) / <alpha-value>)',
          950: 'rgb(var(--accent-950) / <alpha-value>)'
        },
        purple: {
          50: '#eef2f5', 100: '#dce4ea', 200: '#bfd0dc', 300: '#96b1c4',
          400: '#6c8ea6', 500: '#4f7189', 600: '#3e5a6e', 700: '#324959',
          800: '#283b48', 900: '#21303b', 950: '#151f27'
        },
        indigo: {
          50: '#eef2f6', 100: '#dde5ed', 200: '#bfd0df', 300: '#95b0c8',
          400: '#6b8dad', 500: '#4e6f8f', 600: '#3d5873', 700: '#32475d',
          800: '#293a4c', 900: '#22303f', 950: '#161f29'
        },
        fuchsia: {
          50: '#f6f1ed', 100: '#ebe0d7', 200: '#d8c3b2', 300: '#bfa088',
          400: '#a67e62', 500: '#8f654a', 600: '#785139', 700: '#62412e',
          800: '#503627', 900: '#422d22', 950: '#261913'
        }
      }
    }
  },
  plugins: []
};
