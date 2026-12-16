interface OrganicShapesProps {
  variant?: 'hero' | 'divider' | 'card-corner' | 'footer-scallop';
  className?: string;
}

export function OrganicShapes({ variant = 'hero', className = '' }: OrganicShapesProps) {
  if (variant === 'footer-scallop') {
    return (
      <div
        aria-hidden="true"
        className={`w-full overflow-hidden leading-none pointer-events-none select-none ${className}`}
      >
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="w-full h-10 sm:h-14 md:h-16 block"
        >
          <path
            d="M0,48 C120,12 240,68 360,36 C480,4 600,64 720,34 C840,4 960,64 1080,36 C1200,8 1320,64 1440,28 L1440,72 L0,72 Z"
            className="fill-forest-900"
          />
          <path
            d="M0,56 C180,30 340,70 520,44 C700,18 900,66 1100,40 C1260,20 1360,54 1440,44 L1440,72 L0,72 Z"
            className="fill-lagoon-500/20"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'card-corner') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none overflow-hidden ${className}`}
      >
        <svg viewBox="0 0 160 160" className="w-36 h-36">
          <circle
            cx="128"
            cy="32"
            r="52"
            className="fill-sun-400/80 mix-blend-multiply"
          />
          <path
            d="M84,0 C110,48 136,68 160,74 L160,0 Z"
            className="fill-coral-400/75 mix-blend-multiply"
          />
          <circle
            cx="144"
            cy="68"
            r="24"
            className="fill-lagoon-500/70 mix-blend-multiply"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'divider') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none w-full overflow-hidden ${className}`}
      >
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="w-full h-16 md:h-24"
        >
          <path
            d="M-40,120 C120,20 280,10 420,76 C560,140 700,18 880,62 C1040,100 1140,26 1240,48 L1240,120 Z"
            className="fill-sun-400/55 mix-blend-multiply"
          />
          <path
            d="M-20,120 C180,60 360,110 560,54 C760,-2 940,114 1240,36 L1240,120 Z"
            className="fill-lagoon-500/35 mix-blend-multiply"
          />
          <circle cx="960" cy="48" r="34" className="fill-coral-400/65 mix-blend-multiply" />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      <svg viewBox="0 0 600 420" className="w-full h-full">
        <g className="animate-float-slow">
          <path
            d="M42,260 C18,162 88,68 192,62 C296,56 368,144 342,238 C316,332 66,358 42,260 Z"
            className="fill-sun-400/85 mix-blend-multiply"
          />
        </g>
        <g className="animate-float-slow-alt">
          <path
            d="M240,184 C272,82 394,38 486,96 C578,154 552,298 446,326 C340,354 208,286 240,184 Z"
            className="fill-coral-400/80 mix-blend-multiply"
          />
        </g>
        <g className="animate-float-slow">
          <circle
            cx="326"
            cy="272"
            r="96"
            className="fill-lagoon-500/75 mix-blend-multiply"
          />
        </g>
        <circle
          cx="474"
          cy="118"
          r="52"
          className="fill-orchid-400/70 mix-blend-multiply"
        />
      </svg>
    </div>
  );
}

interface OutpostBlobProps {
  color?: 'mint' | 'cobalt' | 'coral' | 'yellow' | 'plum' | 'lime';
  variant?: 'a' | 'b' | 'c';
  className?: string;
}

const BLOB_FILLS: Record<NonNullable<OutpostBlobProps['color']>, string> = {
  mint: '#00D2AB',
  cobalt: '#FF5A1F',
  coral: '#F14D0B',
  yellow: '#F1C400',
  plum: '#400C3E',
  lime: '#94C80A',
};

/** Large flat organic SVG blob inspired by Outpost's editorial masks */
export function OutpostBlob({ color = 'mint', variant = 'a', className = '' }: OutpostBlobProps) {
  const fill = BLOB_FILLS[color];
  const path =
    variant === 'a'
      ? 'M45.7,-64.4C59.8,-54.2,72.2,-41.4,78.4,-25.9C84.7,-10.4,84.8,7.9,78.6,23.5C72.4,39.2,59.9,52.2,45.2,62.3C30.5,72.4,13.6,79.5,-3.3,83.4C-20.1,87.4,-37,88.2,-51.2,79.8C-65.4,71.4,-77,53.9,-82.2,35.2C-87.4,16.5,-86.2,-3.3,-79.1,-20.7C-72,-38.1,-59,-53,-44.1,-62.9C-29.2,-72.8,-12.5,-77.6,2.1,-80.3C16.7,-83,31.6,-74.5,45.7,-64.4Z'
      : variant === 'b'
      ? 'M39.9,-58.6C53.2,-48.9,66.4,-39.5,73.1,-26.3C79.8,-13.1,80,4,73.7,18.7C67.4,33.4,54.6,45.7,40.4,55.8C26.2,65.9,10.6,73.8,-5.7,77.6C-22,81.4,-39.1,81.1,-52.8,72.2C-66.5,63.3,-76.8,45.8,-81.3,27.3C-85.8,8.8,-84.5,-10.7,-76.2,-27.4C-67.9,-44.1,-52.6,-58,-36.7,-66.7C-20.8,-75.4,-4.3,-78.9,9.6,-75.5C23.5,-72.1,26.6,-68.3,39.9,-58.6Z'
      : 'M51.1,-69.8C64.6,-59.9,72.6,-42.3,76.3,-24.6C80,-6.9,79.4,10.9,72.4,26.4C65.4,41.9,52,55.1,36.6,64.2C21.2,73.3,3.8,78.3,-13.4,77.8C-30.6,77.3,-47.6,71.3,-60.7,59.5C-73.8,47.7,-83,30.1,-84.5,11.9C-86,-6.3,-79.8,-25.1,-68.2,-40C-56.6,-54.9,-39.6,-65.9,-22.4,-73.2C-5.2,-80.5,12.2,-84.1,28.7,-80.2C45.2,-76.3,37.6,-79.7,51.1,-69.8Z';

  return (
    <svg viewBox="-100 -100 200 200" aria-hidden="true" className={`pointer-events-none select-none ${className}`}>
      <path d={path} fill={fill} />
    </svg>
  );
}

/** Vertical edge brand label matching Outpost's hero & card edge typography */
export function VerticalEdgeBrand({
  label = 'NOMLYI',
  className = '',
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none select-none font-display font-extrabold tracking-[0.26em] uppercase text-[11px] [writing-mode:vertical-rl] rotate-180 ${className}`}
    >
      {label}
    </span>
  );
}
