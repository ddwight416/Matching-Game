// Tailwind configuration.
// Tailwind 2's default palette has no teal or cyan, so we pull them in from
// the full color set. The game's theme is built from three families:
//   - blue  (backgrounds, headings)
//   - white (text, card surfaces)
//   - teal  (the "blue-green" accent: buttons, highlights, matched cards)
const colors = require('tailwindcss/colors')

module.exports = {
  // Remove unused classes from the production CSS bundle.
  purge: ['./pages/**/*.js', './components/**/*.js'],
  darkMode: false, // or 'media' or 'class'
  theme: {
    extend: {
      colors: {
        teal: colors.teal,
        cyan: colors.cyan,
      },
    },
  },
  variants: {
    extend: {},
  },
  plugins: [],
}
