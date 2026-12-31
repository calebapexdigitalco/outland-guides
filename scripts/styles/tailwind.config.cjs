// The static pages and their client-rendered panels share a single set of utilities.
module.exports = {
  content: [
    '../../outputs/*.html',
    '../../outputs/assets/*.js',
    '!../../outputs/assets/icons.min.js',
    '../../templates/*.html'
  ],
  theme: {
    extend: {
      colors: { obsidian: '#1A1A1A', slatepeak: '#44443D', summit: '#A5592E', bone: '#FDFDFD' },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Arial Narrow', 'Inter', 'ui-sans-serif', 'sans-serif']
      },
      boxShadow: { ember: '0 12px 45px rgba(165,89,46,.28)' }
    }
  }
};
