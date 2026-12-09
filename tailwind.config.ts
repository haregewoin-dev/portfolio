/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: 'var(--bg)',
          primary: 'var(--primary-green)',
          muted: 'var(--muted)',
        }
      },
      fontFamily: {
        sans: ['var(--font-dm-sans)'],
        mono: ['var(--font-dm-mono)'],
      },
    },
  },
  plugins: [],
}