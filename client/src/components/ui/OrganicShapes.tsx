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
