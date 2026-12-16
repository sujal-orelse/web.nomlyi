import { useState, useRef, useEffect } from 'react';
import { Palette, Check } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { THEMES, useTheme } from '@/hooks/useTheme';

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export function ThemeSwitcher({
  inverted = false,
  compact = false,
}: {
  inverted?: boolean;
  compact?: boolean;
}) {
  const { theme, themeMeta, setTheme } = useTheme();
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  if (compact) {
    return (
      <div className="space-y-2">
        <p className="text-xs font-medium text-[var(--ink-muted)]">Atmosphere theme</p>
        <div className="grid grid-cols-2 gap-2">
          {THEMES.map((item) => {
            const active = item.id === theme;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTheme(item.id)}
                className={`flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium border transition-colors duration-200 cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-raised)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0 border border-[var(--border-strong)]"
                  style={{ backgroundColor: item.bgSwatch }}
                  aria-hidden="true"
                />
                <span className="truncate">{item.shortName}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-label={`Switch theme (current: ${themeMeta.name})`}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium border transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97] cursor-pointer ${
          inverted
            ? 'border-white/25 bg-black/25 text-white hover:bg-black/40'
            : 'border-[var(--border-hairline)] bg-[var(--surface-raised)] text-[var(--ink)] hover:border-[var(--border-strong)]'
        }`}
      >
        <span
          className="w-3 h-3 rounded-full shrink-0 border border-black/15"
          style={{ backgroundColor: themeMeta.accentSwatch }}
          aria-hidden="true"
        />
        <Palette className="w-3.5 h-3.5 opacity-80" strokeWidth={1.5} aria-hidden="true" />
        <span className="hidden xl:inline">{themeMeta.shortName}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 4 }}
            transition={{ duration: prefersReduced ? 0 : 0.18, ease: EASE_OUT }}
            style={{ transformOrigin: 'top right' }}
            className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-raised)] p-2 shadow-[var(--shadow-elevated)] z-50"
            role="menu"
            aria-label="Theme selection"
          >
            <div className="px-2.5 py-1.5 text-xs font-medium text-[var(--ink-subtle)]">
              Atmosphere theme
            </div>
            <div className="space-y-1">
              {THEMES.map((item) => {
                const active = item.id === theme;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    onClick={() => {
                      setTheme(item.id);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors duration-150 cursor-pointer ${
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--ink)]'
                        : 'text-[var(--ink)] hover:bg-[var(--surface)]'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full shrink-0 border border-[var(--border-strong)] flex items-center justify-center"
                      style={{ backgroundColor: item.bgSwatch }}
                      aria-hidden="true"
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: item.accentSwatch }}
                      />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-xs font-medium leading-tight">{item.name}</span>
                      <span className="block text-[11px] text-[var(--ink-subtle)] truncate">
                        {item.description}
                      </span>
                    </span>
                    {active && (
                      <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" strokeWidth={2} />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
