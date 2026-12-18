/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Dark-mode palette — blue-gray. Use only in `dark:` variants.
        // 925 = page background, 850 = surfaces (sidebar, cards).
        // Keep in sync with DARK_COLORS in src/lib-antd/theme.ts.
        ink: {
          100: '#e3e8f2',
          200: '#cbd3e3',
          300: '#a9b4c9',
          400: '#8592ab',
          500: '#64718b',
          600: '#47536b',
          700: '#343e53',
          800: '#252e40',
          850: '#1c2434',
          900: '#182030',
          925: '#131a28',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
  darkMode: 'class'
}
