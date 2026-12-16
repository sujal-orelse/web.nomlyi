import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export function Sun({
  className = 'w-16 h-16',
  color = '#FFB400',
  raysColor = '#FF5A1F',
}: {
  className?: string;
  color?: string;
  raysColor?: string;
}) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="24" fill={color} />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <line
          key={deg}
          x1="50"
          y1="8"
          x2="50"
          y2="18"
          stroke={raysColor}
          strokeWidth="4"
          strokeLinecap="round"
          transform={`rotate(${deg} 50 50)`}
        />
      ))}
    </svg>
  );
}

export function Arch({
  className = 'w-full h-full',
  stroke = '#FF5A1F',
}: {
  className?: string;
  stroke?: string;
}) {
  return (
    <svg viewBox="0 0 200 260" fill="none" className={className} aria-hidden="true">
      <path
        d="M16 250V106C16 51.876 53.608 10 100 10C146.392 10 184 51.876 184 106V250"
        stroke={stroke}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M6 250H194" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function ArchMaskFrame({
  children,
  className = '',
  radiusTop = true,
}: {
  children: ReactNode;
  className?: string;
  radiusTop?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden ${
        radiusTop ? 'rounded-t-[999px] rounded-b-[24px]' : 'rounded-[24px]'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function Leaf({ className = 'w-20 h-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={`animate-float-slow ${className}`} aria-hidden="true">
      <path
        d="M22 98C22 50 58 18 102 18C102 62 70 98 22 98Z"
        fill="#0B7A55"
      />
      <path d="M22 98C46 72 72 48 102 18" stroke="#FFEBCB" strokeWidth="3" strokeLinecap="round" />
      <path d="M46 74L44 54M66 54L64 36M54 66L74 64" stroke="#FFEBCB" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function Monstera({ className = 'w-24 h-24' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={`animate-float-slow-alt ${className}`} aria-hidden="true">
      <path
        d="M60 14C34 18 18 40 20 62C34 56 44 62 40 72C26 70 22 86 34 98C48 106 72 106 86 98C98 86 94 70 80 72C76 62 86 56 100 62C102 40 86 18 60 14Z"
        fill="#00A6A6"
      />
      <path d="M60 108V32" stroke="#0F2A2E" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="47" cy="48" rx="6" ry="3.5" fill="#FFF9EF" />
      <ellipse cx="73" cy="48" rx="6" ry="3.5" fill="#FFF9EF" />
    </svg>
  );
}

export function Palm({ className = 'w-24 h-24' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={`animate-float-slow ${className}`} aria-hidden="true">
      <path d="M58 106C56 80 60 56 68 38" stroke="#0F2A2E" strokeWidth="5" strokeLinecap="round" />
      <path d="M68 38C50 24 28 28 18 42C36 40 50 42 68 38Z" fill="#0B7A55" />
      <path d="M68 38C56 16 74 10 92 20C82 28 74 34 68 38Z" fill="#FFB400" />
      <path d="M68 38C88 28 106 38 108 56C94 46 80 42 68 38Z" fill="#0B7A55" />
      <path d="M68 38C46 42 30 56 28 72C42 60 56 50 68 38Z" fill="#00A6A6" />
    </svg>
  );
}

export function Wave({ className = 'w-32 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 28C24 8 44 8 64 28C84 48 104 48 124 28C144 8 164 8 184 28C198 40 208 40 216 32"
        stroke="#00A6A6"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M4 16C24 -4 44 -4 64 16C84 36 104 36 124 16C144 -4 164 -4 184 16"
        stroke="#FFB400"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Blob({
  className = 'w-64 h-64',
  variant = 'papaya',
}: {
  className?: string;
  variant?: 'papaya' | 'marigold' | 'lagoon';
}) {
  const fills = {
    papaya: ['#FF5A1F', '#FFB400'],
    marigold: ['#FFB400', '#00A6A6'],
    lagoon: ['#00A6A6', '#D81B60'],
  }[variant];

  return (
    <svg viewBox="0 0 240 220" fill="none" className={`pointer-events-none select-none ${className}`} aria-hidden="true">
      <path
        d="M42 96C26 52 74 16 126 24C178 32 216 74 202 126C188 178 134 204 82 184C30 164 58 140 42 96Z"
        fill={fills[0]}
        style={{ mixBlendMode: 'multiply' }}
        opacity="0.72"
      />
      <circle
        cx="154"
        cy="128"
        r="54"
        fill={fills[1]}
        style={{ mixBlendMode: 'multiply' }}
        opacity="0.6"
      />
    </svg>
  );
}

export function PatternFan({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='96' height='96' viewBox='0 0 96 96' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='%230F2A2E' stroke-opacity='0.06' stroke-width='1.5'%3E%3Cpath d='M0 96 C0 43 43 0 96 0'/%3E%3Cpath d='M24 96 C24 56 56 24 96 24'/%3E%3Cpath d='M48 96 C48 69.5 69.5 48 96 48'/%3E%3C/g%3E%3C/svg%3E")`,
      }}
    />
  );
}

export function Stamp({
  title,
  subtitle,
  color = '#D81B60',
  className = '',
}: {
  title: string;
  subtitle: string;
  color?: string;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex flex-col items-center justify-center w-24 h-24 rounded-full border-[2.5px] border-dashed p-2 text-center -rotate-8 select-none ${className}`}
      style={{ borderColor: color, color }}
    >
      <span className="font-heading text-[9px] font-bold uppercase tracking-[0.16em] leading-tight">
        {title}
      </span>
      <span className="my-1 w-8 h-[1.5px]" style={{ backgroundColor: color }} />
      <span className="font-heading text-[9px] font-semibold uppercase tracking-wider leading-tight">
        {subtitle}
      </span>
    </div>
  );
}

export function RouteLine({ className = 'w-full h-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 60" fill="none" className={className} aria-hidden="true">
      <path
        d="M18 32 C95 6, 155 54, 210 30 C265 6, 330 50, 402 26"
        stroke="#FF5A1F"
        strokeWidth="3"
        strokeDasharray="7 7"
        strokeLinecap="round"
        className="nomlyi-route-path"
      />
      <circle cx="18" cy="32" r="6" fill="#0F2A2E" />
      <circle cx="210" cy="30" r="6" fill="#00A6A6" />
      <circle cx="402" cy="26" r="6" fill="#0B7A55" />
    </svg>
  );
}

export function Marquee({
  items,
  className = '',
}: {
  items: string[];
  className?: string;
}) {
  const repeated = [...items, ...items];
  return (
    <div className={`marquee-group overflow-hidden py-5 border-y border-line bg-cream-deep/65 ${className}`}>
      <div className="animate-marquee items-center gap-10">
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center gap-10 shrink-0">
            <span className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-ink whitespace-nowrap">
              {label}
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-papaya shrink-0" aria-hidden="true" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function IconTile({
  icon: Icon,
  tone = 'papaya',
  size = 'md',
}: {
  icon: LucideIcon;
  tone?: 'papaya' | 'marigold' | 'lagoon' | 'hibiscus' | 'palm' | 'indigo';
  size?: 'sm' | 'md';
}) {
  const styles: Record<string, string> = {
    papaya: 'bg-papaya text-ink',
    marigold: 'bg-marigold text-ink',
    lagoon: 'bg-lagoon text-ink',
    hibiscus: 'bg-hibiscus text-white',
    palm: 'bg-palm text-white',
    indigo: 'bg-indigo-night text-white',
  };

  const dims = size === 'sm' ? 'w-9 h-9 rounded-xl' : 'w-11 h-11 rounded-2xl';
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 ${dims} ${styles[tone] || styles.papaya}`}
      aria-hidden="true"
    >
      <Icon className={iconSize} strokeWidth={1.75} />
    </span>
  );
}
