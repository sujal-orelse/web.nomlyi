import { useReducedMotion } from 'motion/react';

interface ConfettiBurstProps {
  active: boolean;
}

const PARTICLES = [
  { tx: '-56px', ty: '-48px', rot: '-35deg', color: 'bg-papaya', delay: '0ms' },
  { tx: '-28px', ty: '-64px', rot: '22deg', color: 'bg-marigold', delay: '40ms' },
  { tx: '8px', ty: '-72px', rot: '-18deg', color: 'bg-lagoon', delay: '20ms' },
  { tx: '38px', ty: '-58px', rot: '42deg', color: 'bg-hibiscus', delay: '60ms' },
  { tx: '64px', ty: '-36px', rot: '-50deg', color: 'bg-palm', delay: '30ms' },
  { tx: '-48px', ty: '-18px', rot: '60deg', color: 'bg-palm', delay: '80ms' },
  { tx: '52px', ty: '-12px', rot: '-25deg', color: 'bg-marigold', delay: '50ms' },
  { tx: '0px', ty: '-46px', rot: '75deg', color: 'bg-papaya', delay: '70ms' },
];

export function ConfettiBurst({ active }: ConfettiBurstProps) {
  const prefersReduced = useReducedMotion();
  if (!active || prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative w-full h-0 flex items-center justify-center overflow-visible"
    >
      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          style={
            {
              '--tx': p.tx,
              '--ty': p.ty,
              '--rot': p.rot,
              animationDelay: p.delay,
            } as React.CSSProperties
          }
          className={`confetti-particle absolute w-2.5 h-2.5 rounded-sm ${p.color}`}
        />
      ))}
    </div>
  );
}
