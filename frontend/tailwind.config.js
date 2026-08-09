/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        apple: {
          blue: "#0066cc",
          "blue-focus": "#0071e3",
          "blue-dark": "#2997ff",
          ink: "#1d1d1f",
          "ink-muted": "#7a7a7a",
          "ink-dark": "#333333",
          parchment: "#f5f5f7",
          pearl: "#fafafc",
          "tile-dark": "#272729",
          "tile-dark-2": "#2a2a2c",
          "tile-dark-3": "#252527",
          black: "#000000",
          border: "#e0e0e0",
          "border-soft": "#f0f0f0",
        }
      },
      fontFamily: {
        sf: [
          "SF Pro Display",
          "SF Pro Text",
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "system-ui",
          "sans-serif"
        ]
      },
      borderRadius: {
        'apple-sm': '8px',
        'apple-md': '11px',
        'apple-lg': '18px',
        'apple-pill': '9999px',
      },
      boxShadow: {
        'apple-product': 'rgba(0, 0, 0, 0.22) 3px 5px 30px 0px',
        'apple-card': 'rgba(0, 0, 0, 0.04) 0px 4px 20px',
      },
      letterSpacing: {
        'apple-tight': '-0.025em',
        'apple-hero': '-0.03em',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'orb-glow': 'orbGlow 4s ease-in-out infinite alternate',
        'ripple': 'ripple 2s linear infinite',
      },
      scale: {
        '98': '0.98',
      },
      keyframes: {
        orbGlow: {
          '0%': { transform: 'scale(1)', opacity: '0.8', filter: 'blur(20px)' },
          '100%': { transform: 'scale(1.15)', opacity: '1', filter: 'blur(30px)' },
        },
        ripple: {
          '0%': { transform: 'scale(0.8)', opacity: '1' },
          '100%': { transform: 'scale(1.8)', opacity: '0' },
        }
      }
    },
  },
  plugins: [],
}
