import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark';

// index.html picks the theme before the first paint (saved choice, else the system setting);
// this store only mirrors it for React and handles the switch.
const readMode = (): ThemeMode =>
  document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';

const storedMode = (): ThemeMode | null => {
  try {
    const value = localStorage.getItem('theme');
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
};

type ThemeState = {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
};

export const useTheme = create<ThemeState>((set, get) => ({
  mode: readMode(),
  setMode: (mode) => {
    document.documentElement.setAttribute('data-theme', mode);
    try {
      localStorage.setItem('theme', mode);
    } catch {
      // storage blocked: the choice lasts for this page only
    }
    set({ mode });
  },
  toggle: () => get().setMode(get().mode === 'dark' ? 'light' : 'dark'),
}));

// Until the user picks a theme, follow the system when it changes (for example at sunset)
if (typeof window.matchMedia === 'function') {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
    if (storedMode() || location.pathname.startsWith('/certificate')) return;
    const mode: ThemeMode = event.matches ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', mode);
    useTheme.setState({ mode });
  });
}
