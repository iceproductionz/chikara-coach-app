/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#5750F1',
          tint: '#EEEDFD',
          soft: '#AFABF7',
          hover: '#4842E3',
          pressed: '#3F39C9',
        },
        success: {
          bg: '#ECFDF3',
          text: '#027A48',
        },
        ink: {
          DEFAULT: '#111928',
          body: '#374151',
          secondary: '#6B7280',
          muted: '#9CA3AF',
        },
        surface: '#FFFFFF',
        'page-bg': '#F3F4F6',
        border: {
          DEFAULT: '#E5E7EB',
          input: '#D1D5DB',
        },
      },
      borderRadius: {
        input: '8px',
        card: '12px',
        sheet: '16px',
      },
    },
  },
  plugins: [],
};
