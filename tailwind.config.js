/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // India Therapist 2.0 palette — see DESIGN-SYSTEM in README.
        forest: {
          DEFAULT: "#215B50",
          50: "#EDF4F1",
          100: "#D7E8E1",
          200: "#AFD0C4",
          300: "#82B4A3",
          400: "#4E8878",
          500: "#215B50",
          600: "#1C4E44",
          700: "#173F38",
          800: "#12322C",
          900: "#0D2421",
        },
        sage: {
          DEFAULT: "#C9E3D8",
          50: "#F3F9F6",
          100: "#E6F2EC",
          200: "#C9E3D8",
          300: "#A9D0C0",
          400: "#86BBA6",
        },
        cream: {
          DEFAULT: "#FAF7F0",
          100: "#FDFCF8",
          200: "#FAF7F0",
          300: "#F2ECDF",
        },
        lavender: {
          DEFAULT: "#D9CBE7",
          50: "#F5F1FA",
          100: "#ECE3F3",
          200: "#D9CBE7",
          300: "#C2ADD7",
        },
        ink: {
          DEFAULT: "#20312E",
          soft: "#3C4F4A",
          muted: "#6A7B76",
          faint: "#97A5A0",
        },
        success: { DEFAULT: "#2E7D5B", soft: "#E3F3EB" },
        warning: { DEFAULT: "#B5791F", soft: "#FBF0DC" },
        danger: { DEFAULT: "#B4442F", soft: "#FBE6E1" },
        info: { DEFAULT: "#2F6D8F", soft: "#E1EEF4" },
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        body: ['"Inter"', "system-ui", "sans-serif"],
        indic: ['"Noto Sans"', '"Noto Sans Tamil"', '"Noto Sans Devanagari"', "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.125rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(32,49,46,0.04), 0 6px 20px -8px rgba(32,49,46,0.12)",
        card: "0 1px 3px rgba(32,49,46,0.05), 0 10px 30px -14px rgba(32,49,46,0.18)",
        lift: "0 10px 40px -12px rgba(32,49,46,0.28)",
        focus: "0 0 0 3px rgba(33,91,80,0.28)",
      },
      keyframes: {
        "fade-in": { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        shimmer: { "100%": { transform: "translateX(100%)" } },
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "70%": { transform: "scale(1.3)", opacity: "0" },
          "100%": { opacity: "0" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.3s ease-out",
        "slide-up": "slide-up 0.35s cubic-bezier(0.22,1,0.36,1)",
        "scale-in": "scale-in 0.2s ease-out",
        "pulse-ring": "pulse-ring 1.8s cubic-bezier(0.22,1,0.36,1) infinite",
      },
    },
  },
  plugins: [],
};
