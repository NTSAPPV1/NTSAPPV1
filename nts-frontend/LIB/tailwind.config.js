/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        maroon: {
          DEFAULT: '#800020',
          dark: '#4A0010',
          mid: '#6B0018',
          deep: '#520013',
          light: '#FFF1F2',
          tint: '#FEE2E2',
        },
        calendarPeach: '#FCE2DD',
      },
    },
  },
  plugins: [],
};
