import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const getSystemScheme = () =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

const getRenderedScheme = () => {
  try {
    const stored = localStorage.getItem('color-scheme');
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch {
    // Ignore storage access errors
  }
  return getSystemScheme();
};

export default function ThemeToggle() {
  const [renderedScheme, setRenderedScheme] = useState(getRenderedScheme);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const syncState = () => {
      setRenderedScheme(getRenderedScheme());
    };

    const handleStorage = (event) => {
      if (event.key === 'color-scheme' || event.key === null) {
        const meta = document.querySelector('meta[name="color-scheme"]');
        if (meta) {
          meta.content = event.newValue || 'light dark';
        }
        syncState();
      }
    };

    media.addEventListener('change', syncState);
    window.addEventListener('storage', handleStorage);
    return () => {
      media.removeEventListener('change', syncState);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const handleToggle = () => {
    const current = getRenderedScheme();
    const target = current === 'dark' ? 'light' : 'dark';
    const system = getSystemScheme();
    const meta = document.querySelector('meta[name="color-scheme"]');

    try {
      if (target === system) {
        localStorage.removeItem('color-scheme');
        if (meta) meta.content = 'light dark';
      } else {
        localStorage.setItem('color-scheme', target);
        if (meta) meta.content = target;
      }
    } catch {
      if (meta) meta.content = target;
    }

    setRenderedScheme(target);
  };

  const isDark = renderedScheme === 'dark';

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? 'Switch to day theme' : 'Switch to night theme'}
      title={isDark ? 'Switch to Day mode' : 'Switch to Night mode'}
      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
    >
      {isDark ? (
        <>
          <Sun className="h-4 w-4 text-amber-400" />
          <span className="hidden md:inline">Day</span>
        </>
      ) : (
        <>
          <Moon className="h-4 w-4 text-[var(--text-secondary)]" />
          <span className="hidden md:inline">Night</span>
        </>
      )}
    </button>
  );
}
