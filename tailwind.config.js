export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'futuristic': ['Orbitron', 'sans-serif'],
      },
      colors: {
        'neon-blue': '#00f0ff',
        'deep-space': '#050B14',
      }
    },
  },
  plugins: [],
}