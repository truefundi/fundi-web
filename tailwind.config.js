/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/config/**/*.{js,ts}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      colors: {
        // Shared primary blue (#007AFF light / #0A84FF dark) aligned across projects
        brand: {
          50: '#E8F1FF',
          100: '#D1E3FF',
          200: '#A3C7FF',
          300: '#5CA2FF',
          400: '#0A84FF',
          500: '#007AFF',
          600: '#0066D6',
          700: '#0051AD',
          800: '#003D85',
          900: '#0C1929',
        },
      },
    },
  },
  plugins: [],
};
