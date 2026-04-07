/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'Segoe UI', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        ink: {
          900: '#0d1726',
          800: '#122238',
          700: '#1d3048',
        },
        slateBlue: {
          50: '#f3f7fb',
          100: '#dbe7f4',
          500: '#2f6da5',
          600: '#265886',
          700: '#1f4468',
        },
        mint: {
          100: '#d7f8ef',
          500: '#18b588',
          600: '#0d9570',
        },
        amberSoft: {
          100: '#fff2cd',
          500: '#f1b83b',
          700: '#be8b20',
        },
      },
      boxShadow: {
        panel: '0 18px 45px rgba(13, 23, 38, 0.08)',
      },
      keyframes: {
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.75' },
        },
      },
      animation: {
        pulseSoft: 'pulseSoft 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
