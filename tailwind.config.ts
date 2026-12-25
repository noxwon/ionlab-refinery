import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "var(--color-paper)",
        "paper-2": "var(--color-paper-2)",
        "paper-3": "var(--color-paper-3)",
        "paper-alpha": "var(--color-paper-alpha)",
        ink: "var(--color-ink)",
        "ink-2": "var(--color-ink-2)",
        muted: "var(--color-muted)",
        "muted-2": "var(--color-muted-2)",
        rule: "var(--color-rule)",
        "rule-2": "var(--color-rule-2)",
        accent: "var(--color-accent)",
        "accent-ink": "var(--color-accent-ink)",
        "accent-soft": "var(--color-accent-soft)",
        "accent-border": "var(--color-accent-border)",
        "accent-2": "var(--color-accent-2)",
        "accent-2-soft": "var(--color-accent-2-soft)",
        "accent-2-border": "var(--color-accent-2-border)",
        focus: "var(--color-focus)",
        success: "var(--color-success)",
        "success-soft": "var(--color-success-soft)",
        "success-border": "var(--color-success-border)",
        error: "var(--color-error)",
        "error-soft": "var(--color-error-soft)",
        "error-border": "var(--color-error-border)",
      },
      fontFamily: {
        display: ["var(--font-display)"],
        sans: ["var(--font-body)"],
        mono: ["var(--font-outlier)"],
      },
      borderRadius: {
        card: "var(--radius-card)",
        pill: "var(--radius-pill)",
      },
      boxShadow: {
        card: "var(--shadow-card)",
      },
    },
  },
  plugins: [],
};

export default config;
