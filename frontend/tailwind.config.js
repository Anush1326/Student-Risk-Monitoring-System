/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#4f46e5', // Indigo 600
        secondary: '#64748b', // Slate 500
        danger: '#ef4444', // Red 500
        warning: '#f59e0b', // Amber 500
        success: '#10b981', // Emerald 500
      }
    },
  },
  plugins: [],
}
