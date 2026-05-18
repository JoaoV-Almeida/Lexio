/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        border:  "hsl(var(--border))",
        input:   "hsl(var(--input))",
        ring:    "hsl(var(--ring))",
        primary: {
          DEFAULT:    "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        muted: {
          DEFAULT:    "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT:    "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT:    "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        // Lexio warm-neutral design tokens (Harvey-inspired, hue ~90°)
        lx: {
          // Backgrounds
          "bg":         "#F5F3EE",   // main warm cream
          "bg-subtle":  "#EFECE5",   // slightly darker cream
          "surface":    "#FFFFFF",   // cards / panels
          // Borders
          "border":     "#E0DBD0",   // warm border
          "border-strong": "#C9C4B8",
          // Text
          "fg":         "#1C1A16",   // primary text (warm near-black)
          "fg-muted":   "#7A7568",   // secondary text (warm gray)
          "fg-subtle":  "#AAA49A",   // tertiary / placeholder
          // Sidebar
          "sidebar":    "#0E0C09",   // very dark warm black
          "sidebar-surface": "#171410",   // slightly lighter dark
          // Interactive (indigo — used sparingly)
          "indigo":     "#4F46E5",
          "indigo-subtle": "#EEF2FF",
          // Status
          "emerald":    "#059669",
          "amber":      "#D97706",
          "red":        "#DC2626",
        }
      },
      borderRadius: {
        DEFAULT: "0.5rem",
        sm: "0.375rem",
        md: "0.5rem",
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.25rem",
      },
      fontFamily: {
        sans:    ["Inter", "sans-serif"],
        display: ["Outfit", "sans-serif"],
      },
      fontSize: {
        "2xs": ["0.65rem", { lineHeight: "1rem" }],
        "xs":  ["0.75rem", { lineHeight: "1.1rem" }],
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
