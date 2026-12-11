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
        // Deep orange, safe for text on light surfaces: links, the current place, small accents
        brand: { DEFAULT: token('brand'), strong: token('brand-strong'), soft: token('brand-soft'), ink: token('on-brand') },
        // Bright flame orange: the fill of the main buttons (dark text on it, like safety signs),
        // the gauge needle, the far end of bar fills
        flame: { DEFAULT: token('flame'), strong: token('flame-strong'), soft: token('flame-soft'), ink: token('on-flame') },
        // Gas-pipe yellow: flow and progress (the other end of the bar fills)
        amber: token('amber'),
        pipe: token('amber'),
        ok: { DEFAULT: token('ok'), soft: token('ok-soft') },
        warn: { DEFAULT: token('warn'), soft: token('warn-soft') },
        bad: { DEFAULT: token('bad'), soft: token('bad-soft'), fill: token('bad-fill') },
        // Fixed, the same in both themes: graphite, the colour of the side menu, the sign-in
        // picture, the instrument cards (gauges) and the test's top bar; deep for dimmed
        // backdrops and video frames. Still called charcoal in class names.
        charcoal: { DEFAULT: '#1B1E23', deep: '#0E1013', line: '#2C3139', raised: '#23272E' },
      },
      fontFamily: {
        sans: ['"Onest Variable"', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'Arial', 'sans-serif'],
        display: ['"Source Serif 4 Variable"', 'Georgia', '"Times New Roman"', 'serif'],
      },
      fontSize: {
        // Page titles in the display face
        title: ['2.25rem', { lineHeight: '2.625rem', letterSpacing: '-0.01em', fontWeight: '600' }],
      },
      borderRadius: {
        // Controls 10px, panels 18px, overlays 22px: rounder as the surface gets bigger
        control: '10px',
        panel: '18px',
        overlay: '22px',
      },
      boxShadow: {
        panel: '0 1px 2px rgb(var(--c-shadow) / 0.05), 0 8px 24px -16px rgb(var(--c-shadow) / 0.18)',
        lift: '0 2px 4px rgb(var(--c-shadow) / 0.06), 0 22px 44px -18px rgb(var(--c-shadow) / 0.32)',
        pop: '0 24px 60px -16px rgb(var(--c-shadow) / 0.45), 0 6px 14px -6px rgb(var(--c-shadow) / 0.22)',
        // The glow under a flame-orange button
        flame: '0 1px 0 rgb(255 255 255 / 0.35) inset, 0 -2px 0 rgb(0 0 0 / 0.12) inset, 0 10px 24px -10px rgb(249 115 22 / 0.75)',
      },
      maxWidth: {
        page: '1200px',
      },
      spacing: {
        sidebar: '272px',
      },
      keyframes: {
        // Slow push-in of a photo when a page opens
        settle: {
          from: { transform: 'scale(1.09)' },
          to: { transform: 'scale(1)' },
        },
        // The sign-in photos: one slow zoom per photo
        drift: {
          from: { transform: 'scale(1.02) translate3d(0, 0, 0)' },
          to: { transform: 'scale(1.14) translate3d(-1.5%, -1%, 0)' },
        },
        // Diagonal stripes moving along a bar: something is flowing (the time bar)
        flow: {
          from: { transform: 'translateX(-28px)' },
          to: { transform: 'translateX(0)' },
        },
        // A soft ring that grows from a point: the last minute of a test, a live dot
        beacon: {
          '0%': { transform: 'scale(1)', opacity: '0.55' },
          '80%, 100%': { transform: 'scale(2.4)', opacity: '0' },
        },
        shimmer: {
          from: { backgroundPosition: '200% 0' },
          to: { backgroundPosition: '-200% 0' },
        },
      },
      animation: {
        settle: 'settle 2.6s cubic-bezier(0.16, 1, 0.3, 1) both',
        drift: 'drift 9s ease-out both',
        flow: 'flow 1.1s linear infinite',
        beacon: 'beacon 1.6s cubic-bezier(0, 0, 0.2, 1) infinite',
        shimmer: 'shimmer 1.8s linear infinite',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}
