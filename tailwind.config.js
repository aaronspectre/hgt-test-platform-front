/** @type {import('tailwindcss').Config} */

// Theme colours live in src/index.css as CSS variables (light and dark sets).
// Use these names in classes instead of raw hex values so both themes stay in step.
const token = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        bg: token('bg'),
        surface: token('surface'),
        sunken: token('sunken'),
        line: { DEFAULT: token('line'), strong: token('line-strong') },
        ink: { DEFAULT: token('ink'), 2: token('ink-2'), 3: token('ink-3') },
        // Blue of the logo's left flame: links, focus, selection
        brand: { DEFAULT: token('brand'), strong: token('brand-strong'), soft: token('brand-soft'), ink: token('on-brand') },
        // Orange of the logo's right flame: the one main action on a screen
        flame: { DEFAULT: token('flame'), strong: token('flame-strong'), ink: token('on-flame') },
        ok: { DEFAULT: token('ok'), soft: token('ok-soft') },
        warn: { DEFAULT: token('warn'), soft: token('warn-soft') },
        bad: { DEFAULT: token('bad'), soft: token('bad-soft'), fill: token('bad-fill') },
        // Fixed logo colours, the same in both themes
        navy: { DEFAULT: '#01194A', deep: '#000F33' },
        aqua: '#00B0F8',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'Arial', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        pop: '0 12px 32px -8px rgb(var(--c-shadow) / 0.35), 0 2px 6px -2px rgb(var(--c-shadow) / 0.2)',
      },
      maxWidth: {
        page: '1200px',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}
