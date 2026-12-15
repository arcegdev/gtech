import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: '#080b09',
        panel: '#111713',
        green: '#a3ff12',
        muted: '#89938d',
      },
      boxShadow: {
        glow: '0 0 35px rgba(163, 255, 18, .12)',
      },
    },
  },
  plugins: [],
}
export default config
