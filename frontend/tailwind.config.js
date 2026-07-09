/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1A1712',      // near-black espresso — primary text / dark surfaces
        bone: '#F5F2EC',     // warm paper — app background
        surface: '#FFFFFF',  // cards
        accent: '#7A1E2B',   // oxblood — auction paddle red, used sparingly
        'accent-dark': '#5C141F',
        muted: '#8A8175',    // taupe — secondary text
        line: '#E3DDD1',     // hairline borders
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '2px',
        lg: '4px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(26,23,18,0.04), 0 8px 24px -12px rgba(26,23,18,0.12)',
      },
    },
  },
  plugins: [],
};
