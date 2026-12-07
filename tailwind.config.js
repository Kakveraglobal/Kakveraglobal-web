/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'ui-sans-serif', 'sans-serif'],
        veygo: ['Figtree', 'ui-sans-serif', 'sans-serif'],
      },
      colors: {
        veygo: {
          ink: '#0c2340',
          ocean: '#0f5ad4',
          sky: '#3d8bfd',
          sun: '#f0b429',
          coral: '#ff6b4a',
          leaf: '#0d9f6e',
          mist: '#eaf1fb',
          line: '#c9d7ec',
        },
      },
    },
  },
  plugins: [],
};
