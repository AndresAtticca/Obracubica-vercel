/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
    "node_modules/primeng/**/*.{js,ts,html}"
  ],
  theme: {
    extend: {
      colors: {
        customGray: '#f4f7fb'
      },
      fontFamily: {
        manrope: ['Manrope', 'sans-serif']
      }
    }
  },
  plugins: [require('tailwindcss-primeui')],
}

