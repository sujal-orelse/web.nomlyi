import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'md' | 'lg';
  children: ReactNode;
}

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export function Drawer({ open, onClose, title, subtitle, size = 'md', children }: DrawerProps) {
  const titleId = useId();
  const prefersReduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
      const target = panelRef.current?.querySelector<HTMLElement>(
        'input, select, textarea, button'
      );
      target?.focus();
    });

    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  const widthCls = size === 'lg' ? 'md:max-w-[760px]' : 'md:max-w-[520px]';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end">
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.2, ease: EASE_OUT }}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={prefersReduced ? false : { opacity: 0, transform: 'translateX(36px)' }}
            animate={{ opacity: 1, transform: 'translateX(0px)' }}
            exit={prefersReduced ? undefined : { opacity: 0, transform: 'translateX(28px)' }}
            transition={{ duration: prefersReduced ? 0 : 0.26, ease: EASE_OUT }}
            className={`relative z-10 w-full ${widthCls} max-h-[92vh] md:max-h-full bg-[var(--bg)] text-[var(--ink)] rounded-t-3xl md:rounded-none md:rounded-l-3xl border-t md:border-l border-[var(--border-hairline)] shadow-[var(--shadow-elevated)] flex flex-col overflow-hidden`}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[var(--border-hairline)] bg-[var(--surface-raised)]">
              <div>
                <h2 id={titleId} className="font-heading text-xl font-semibold text-[var(--ink)]">
                  {title}
                </h2>
                {subtitle && <p className="text-xs text-[var(--ink-muted)] mt-1">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="p-2 rounded-xl text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)] transition-colors duration-150 active:scale-[0.96] cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
