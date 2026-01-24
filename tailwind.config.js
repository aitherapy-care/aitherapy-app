/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontFamily: {
        poppins: 'Poppins-Regular',
        'poppins-medium': 'Poppins-Medium',
        'poppins-semibold': 'Poppins-SemiBold',
        'poppins-bold': 'Poppins-Bold',
      },
      colors: {
        primary: '#3664FD',
        'primary-opaque': '#3664FD80',
        'primary-light': '#E6EFFF',
        secondary: '#22C58B',
        'aitherapy-chat-bg': '#E6EBFF',
        'light-base': '#F4F6FC',
        'input-bg': '#4F80FB08',
        'infobox-bg': '#547BFD1A',
        'border-dark': '#09162E',
        'dark-text': '#2B2A35',
        'light-text': '#706E81',
        card: '#F7F7F7',
        'gray-link': '#B3B3B3',
        'gray-light': '#E2E7F0',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'fade-out': {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        'enter-slide-up': {
          '0%': {
            transform: 'translate(0px, 60px)',
          },
          '100%': {
            transform: 'translate(0px, 0px)',
          },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-in-out',
        'fade-out': 'fade-out 0.3s ease-in-out',
        'slide-up': 'enter-slide-up 0.3s ease-in-out',
      },
    },
  },
  plugins: [],
};
