/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        ink: '#0a0f1f',
        panel: '#11182d',
        line: '#24304d',
        glow: '#8b5cf6',
        mint: '#34d399',
        sky: '#60a5fa',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(139, 92, 246, 0.25), 0 12px 40px rgba(15, 23, 42, 0.45)',
      },
      backgroundImage: {
        grid: 'radial-gradient(circle at top, rgba(96,165,250,0.18), transparent 35%), linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
      },
      backgroundSize: {
        grid: 'auto, 32px 32px, 32px 32px',
      },
    },
  },
  plugins: [],
};
