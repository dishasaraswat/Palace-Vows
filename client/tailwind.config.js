/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        maroon: '#7B1E3A',
        wine: '#5A1428',
        gold: '#C9A24B',
        goldLight: '#E2C275',
        blush: '#FBEFEF',
        cream: '#FFF8F1',
      },
      fontFamily: {
        playfair: ['"Playfair Display"', 'serif'],
        poppins: ['Poppins', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 30px rgba(90, 20, 40, 0.08)',
      },
    },
  },
  plugins: [],
};
