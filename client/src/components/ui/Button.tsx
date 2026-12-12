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
    'bg-papaya text-ink hover:bg-papaya-700 hover:text-white border border-transparent shadow-xs font-semibold',
  secondary:
    'bg-white text-ink border border-line hover:bg-cream-deep',
  ghost:
    'bg-transparent text-ink hover:bg-cream-deep/70 border border-transparent',
  forest:
    'bg-indigo-night text-white hover:bg-ink border border-transparent font-semibold',
  lagoon:
    'bg-lagoon text-ink hover:opacity-90 border border-transparent font-semibold',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'h-9 px-3.5 text-xs',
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
      const dx = ((e.clientX - (rect.left + rect.width / 2)) / rect.width) * 10;
      const dy = ((e.clientY - (rect.top + rect.height / 2)) / rect.height) * 10;
      const clampedX = Math.max(-6, Math.min(6, dx));
      const clampedY = Math.max(-6, Math.min(6, dy));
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
        className={`font-heading inline-flex items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.99] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-lagoon disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        {...props}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
