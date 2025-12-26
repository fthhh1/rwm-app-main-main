/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Login page colors
        stone: {
          cream: '#F4F1EC',
          warm: '#E8E3DB',
        },
        olive: {
          light: '#8FA892',
          soft: '#6B8E6F',
        },
        gold: {
          subtle: '#C9A961',
        },
        charcoal: '#2C2C2C',
        // Wood theme colors
        wood: {
          dark: '#6F4E37',    // Koyu ceviz
          medium: '#8B5E3C',  // Orta ton ceviz
          light: '#A67C52',   // Açık ceviz
          pale: '#D2B48C',    // Soluk ceviz
          warm: '#CD853F',    // Sıcak ceviz
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        'villa-lg': '0 8px 30px rgba(46, 75, 60, 0.12)',
        'wood': '0 4px 12px rgba(111, 78, 55, 0.2)',
        'wood-lg': '0 8px 24px rgba(111, 78, 55, 0.25)',
      },
    },
  },
  plugins: [],
}

