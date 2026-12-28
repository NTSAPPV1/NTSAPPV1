/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './index.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DMSans_400Regular', 'system-ui'],
        medium: ['DMSans_500Medium', 'DMSans_400Regular', 'system-ui'],
        semibold: ['DMSans_600SemiBold', 'DMSans_400Regular', 'system-ui'],
        bold: ['DMSans_700Bold', 'DMSans_400Regular', 'system-ui'],
        extrabold: ['DMSans_800ExtraBold', 'DMSans_700Bold', 'system-ui'],
      },
      colors: {
        brand: {
          DEFAULT: '#6B0A28',
          mid: '#7A0E30',
          deep: '#4A051A',
          hover: '#570720',
          soft: '#FDF2F5',
          tint: '#FCE7ED',
          border: '#EFE7EA',
          roseborder: '#F2C9D6',
        },
        maroon: {
          950: '#350313',
          900: '#4A041A',
          850: '#4F061F',
          800: '#6B0A2B',
          750: '#780D31',
          700: '#851138',
          100: '#F9E5EB',
          50: '#FDF2F5',
        },
        canvas: '#FAF9FA',
        'canvas-weekly': '#F8F5F6',
        ink: '#18181B',
        'ink-warm': '#1F171A',
        muted: '#64748B',
        'muted-warm': '#75656B',
        line: '#ECE4E7',
      },
    },
  },
  plugins: [],
};
