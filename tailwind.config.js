module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#F8F9FA',
        card: '#FFFFFF',
        primary: '#FF5722',
        success: '#22C55E',
        danger: '#EF4444',
        textPrimary: '#111827',
        textSecondary: '#6B7280',
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
