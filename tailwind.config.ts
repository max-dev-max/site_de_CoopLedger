import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1B5E20",
          light: "#2E7D32",
          accent: "#43A047",
          dark: "#0c5216",
          hover: "#388E3C",
        },
        secondary: {
          DEFAULT: "#FF8F00",
          light: "#FFB300",
        },
        government: {
          DEFAULT: "#1565C0",
          light: "#1976D2",
        },
        success: {
          DEFAULT: "#2E7D32",
          bg: "#E8F5E9",
        },
        error: {
          DEFAULT: "#C62828",
          bg: "#FFEBEE",
          dark: "#B71C1C",
        },
        warning: {
          DEFAULT: "#E65100",
          bg: "#FFF3E0",
          text: "#F57F17",
        },
        info: {
          DEFAULT: "#1565C0",
          bg: "#E3F2FD",
        },
        purple: {
          DEFAULT: "#AB47BC",
          bg: "#F3E5F5",
          text: "#6A1B9A",
        },
        app: {
          bg: "#F4F6F4",
          card: "#FFFFFF",
          border: "#E0E0E0",
          rowAlt: "#FAFAFA",
          headerBg: "#F9FAF9",
          hover: "#F1F8E9",
        },
        ink: {
          DEFAULT: "#1A1A1A",
          secondary: "#616161",
          muted: "#9E9E9E",
        },
        chart: {
          green: "#43A047",
          blue: "#1565C0",
          orange: "#FF8F00",
          purple: "#AB47BC",
          red: "#EF5350",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Roboto Mono", "ui-monospace", "monospace"],
      },
      fontSize: {
        // Web tokens from specs_design_web.txt
        h1: ["28px", { lineHeight: "36px", fontWeight: "700" }],
        h2: ["22px", { lineHeight: "30px", fontWeight: "600" }],
        h3: ["16px", { lineHeight: "24px", fontWeight: "600" }],
        body: ["14px", { lineHeight: "20px", fontWeight: "400" }],
        "body-sm": ["13px", { lineHeight: "18px", fontWeight: "400" }],
        label: ["12px", { lineHeight: "16px", fontWeight: "500", letterSpacing: "0.05em" }],
        "amount-xl": ["32px", { lineHeight: "40px", fontWeight: "700" }],
        "amount-lg": ["20px", { lineHeight: "28px", fontWeight: "600" }],
        "amount-md": ["15px", { lineHeight: "22px", fontWeight: "500" }],
        hash: ["12px", { lineHeight: "16px", letterSpacing: "0.02em", fontWeight: "400" }],
        badge: ["11px", { lineHeight: "16px", fontWeight: "600" }],
      },
      borderRadius: {
        card: "12px",
        btn: "8px",
        badge: "6px",
      },
      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
        "card-hover": "0 4px 12px rgba(0,0,0,0.10)",
        focus: "0 0 0 3px rgba(67,160,71,0.15)",
        "focus-blue": "0 0 0 3px rgba(21,101,192,0.15)",
      },
      spacing: {
        sidebar: "260px",
        "sidebar-collapsed": "72px",
        header: "64px",
      },
      maxWidth: {
        content: "1140px",
      },
      transitionDuration: {
        hover: "150ms",
      },
    },
  },
  plugins: [],
};

export default config;
