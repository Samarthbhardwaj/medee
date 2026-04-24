/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#11212D',
        cream: '#FCF7EE',
        sand: '#F1E7D0',
        sky: '#D6EEF2',
        teal: '#0B7A75',
        coral: '#D95D39',
        gold: '#D9A404',
      },
      fontFamily: {
        display: ['Outfit', 'sans-serif'],
        body: ['Atkinson Hyperlegible Next', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 20px 45px rgba(17, 33, 45, 0.08)',
      },
    },
  },
  plugins: [],
}
