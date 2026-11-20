/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          ivory: '#F7F2EA',      // Warm ivory background
          espresso: '#3B2924',   // Espresso brown primary text & accents
          dark: '#231714',       // Deepest espresso
          biscuit: '#D8BFA7',    // Biscuit beige
          biscuitLight: '#EFE5D8',
          sage: '#66705A',       // Muted sage
          sageLight: '#8C987A',
          sageSoft: '#E9ECE4',
          cream: '#FFFDF9',      // Soft white
          caramel: '#A0613E',    // Warm caramel
          caramelSoft: '#F8EFEA'
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'soft-sm': '0 2px 8px -2px rgba(59, 41, 36, 0.05)',
        'soft-md': '0 8px 24px -6px rgba(59, 41, 36, 0.08)',
        'soft-lg': '0 16px 36px -8px rgba(59, 41, 36, 0.12)',
        'soft-xl': '0 24px 50px -12px rgba(59, 41, 36, 0.15)',
      }
    },
  },
  plugins: [],
}
