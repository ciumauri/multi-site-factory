/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        // FinOps Pro Theme
        'finops-cyan': '#06B6D4',
        'finops-emerald': '#10B981',
        'finops-dark': '#020617',
        
        // Universo Privê Theme (Luxo)
        'prive-gold': '#D4AF37',
        'prive-amber': '#F59E0B',
        'prive-black': '#0A0A0A',
        
        // Legacy brand colors (for compatibility)
        brand: {
          dark: '#0B0E14',
          surface: '#161B22',
          cyan: '#06B6D4',
          emerald: '#10B981',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['Inter', 'sans-serif'],
        luxe: ['Playfair Display', 'serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
