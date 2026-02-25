import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-syne)", "sans-serif"],
        body: ["var(--font-dm-sans)", "sans-serif"],
      },
      colors: {
        base: {
          DEFAULT: "#05050F",
          card: "#0D0D1E",
          border: "rgba(255,255,255,0.07)",
          muted: "#1A1A2E",
        },
        amber: {
          DEFAULT: "#F59E0B",
          glow: "#FCD34D",
          dark: "#B45309",
        },
        purple: {
          DEFAULT: "#A855F7",
          glow: "#C084FC",
          dark: "#7C3AED",
        },
      },
      backgroundImage: {
        "hero-gradient":
          "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(168,85,247,0.18) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(245,158,11,0.08) 0%, transparent 60%)",
        "gold-gradient": "linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)",
        "card-gradient":
          "linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)",
        "shimmer":
          "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.06) 50%, transparent 100%)",
      },
      boxShadow: {
        glow: "0 0 30px rgba(245,158,11,0.25), 0 0 60px rgba(245,158,11,0.10)",
        "glow-purple": "0 0 30px rgba(168,85,247,0.25), 0 0 60px rgba(168,85,247,0.10)",
        card: "0 1px 1px rgba(0,0,0,0.6), 0 4px 24px rgba(0,0,0,0.4)",
        "card-hover": "0 1px 1px rgba(0,0,0,0.7), 0 8px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08)",
      },
      animation: {
        "shimmer-slide": "shimmer 2s linear infinite",
        "pulse-glow": "pulseGlow 3s ease-in-out infinite",
        "float": "float 6s ease-in-out infinite",
        "spin-slow": "spin 8s linear infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.6", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.02)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};

export default config;
