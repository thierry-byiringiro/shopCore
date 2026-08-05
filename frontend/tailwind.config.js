/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Public Sans', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      colors: {
        ink: '#171923',
        canvas: '#F7F6F3',
        brand: {
          DEFAULT: '#33306B',
          hover: '#423D89',
          light: '#EEEDF8',
        },
        accent: {
          DEFAULT: '#C8862B',
          hover: '#B3771F',
          light: '#FBF1E1',
        },
        success: {
          DEFAULT: '#1E8E5A',
          light: '#E8F6EF',
        },
        danger: {
          DEFAULT: '#C4433D',
          light: '#FBEAE9',
        },
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem',
      },
    },
  },
  plugins: [],
};
