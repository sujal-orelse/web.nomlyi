import { forwardRef, useRef, type ButtonHTMLAttributes, type MouseEvent } from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'forest' | 'lagoon';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  magnetic?: boolean;
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] border border-transparent font-medium',
  secondary:
    'bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface)] font-medium',
  ghost:
    'bg-transparent text-[var(--ink)] hover:bg-[var(--surface)] border border-transparent font-medium',
  forest:
    'bg-[var(--ink)] text-[var(--bg)] hover:opacity-90 border border-transparent font-medium',
  lagoon:
    'bg-[var(--secondary-accent)] text-[var(--accent-ink)] hover:opacity-90 border border-transparent font-medium',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'h-9 px-4 text-xs',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-sm',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      magnetic = false,
      disabled,
      className = '',
      children,
      type = 'button',
      onMouseMove,
      onMouseLeave,
      ...props
    },
    ref
  ) => {
    const innerRef = useRef<HTMLButtonElement | null>(null);

    function setRefs(node: HTMLButtonElement | null) {
      innerRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    }

    function handleMouseMove(e: MouseEvent<HTMLButtonElement>) {
      onMouseMove?.(e);
      if (!magnetic || disabled || loading || !innerRef.current) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (window.matchMedia('(pointer: coarse)').matches) return;
      const rect = innerRef.current.getBoundingClientRect();
      const dx = ((e.clientX - (rect.left + rect.width / 2)) / rect.width) * 8;
      const dy = ((e.clientY - (rect.top + rect.height / 2)) / rect.height) * 8;
      const clampedX = Math.max(-5, Math.min(5, dx));
      const clampedY = Math.max(-5, Math.min(5, dy));
      innerRef.current.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0)`;
    }

    function handleMouseLeave(e: MouseEvent<HTMLButtonElement>) {
      onMouseLeave?.(e);
      if (innerRef.current) {
        innerRef.current.style.transform = '';
      }
    }

    return (
      <button
        ref={setRefs}
        type={type}
        disabled={disabled || loading}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`font-heading inline-flex items-center justify-center gap-2 rounded-full whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color,opacity] duration-150 ease-[var(--ease-out)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        {...props}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
