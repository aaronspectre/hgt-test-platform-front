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
        // The accent, orange: everything that can be clicked, the current place, progress, focus
        brand: { DEFAULT: token('brand'), strong: token('brand-strong'), soft: token('brand-soft'), ink: token('on-brand') },
        // Bright orange and amber: the far ends of the bar fills (score, time used)
        flame: { DEFAULT: token('flame'), strong: token('flame-strong'), soft: token('flame-soft'), ink: token('on-flame') },
        amber: token('amber'),
        ok: { DEFAULT: token('ok'), soft: token('ok-soft') },
        warn: { DEFAULT: token('warn'), soft: token('warn-soft') },
        bad: { DEFAULT: token('bad'), soft: token('bad-soft'), fill: token('bad-fill') },
        // Fixed, the same in both themes: the sidebar and the sign-in column (charcoal), dimmed
        // backdrops and video frames (charcoal-deep)
        charcoal: { DEFAULT: '#1C1917', deep: '#0C0A09' },
      },
      fontFamily: {
        sans: ['"Onest Variable"', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'Arial', 'sans-serif'],
      },
      fontSize: {
        // Page titles: tighter leading and tracking than body text
        title: ['1.875rem', { lineHeight: '2.25rem', letterSpacing: '-0.02em', fontWeight: '650' }],
      },
      borderRadius: {
        // Controls 8px, panels 14px, overlays 18px: rounder as the surface gets bigger
        control: '8px',
        panel: '14px',
        overlay: '18px',
      },
      boxShadow: {
        panel: '0 1px 2px rgb(var(--c-shadow) / 0.05)',
        pop: '0 18px 40px -12px rgb(var(--c-shadow) / 0.35), 0 4px 10px -4px rgb(var(--c-shadow) / 0.18)',
      },
      maxWidth: {
        page: '1160px',
      },
      spacing: {
        sidebar: '264px',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}
