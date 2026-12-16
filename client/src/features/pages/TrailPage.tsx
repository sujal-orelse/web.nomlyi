import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  NomlyiTrailBuilder,
  type TrailPresetSignal,
} from '@/components/features/NomlyiTrailBuilder';
import { Button } from '@/components/ui/Button';
import { Picture } from '@/components/ui/Picture';
import { CURATED_TRAIL_ROUTES } from '@/lib/houseRhythm';

export function TrailPage() {
  const prefersReduced = useReducedMotion();
  const [presetSignal, setPresetSignal] = useState<TrailPresetSignal | null>(null);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  function handleLoadPreset(presetId: string, legs: ReadonlyArray<{ destinationId: string; nights: number }>) {
    setActivePresetId(presetId);
    setPresetSignal({ key: Date.now(), legs });
    const el = document.getElementById('trail-builder');
    if (el) {
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-14">
      {/* Photo-led Multi-House Split Hero */}
      <section className="rounded-3xl border border-line bg-cream-deep/75 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-8 sm:p-10 md:p-12 flex flex-col justify-center space-y-4">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold  text-[var(--accent)]">
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>Seasonal Multi-House Pass</span>
          </div>
          <h1 className="font-heading text-4xl sm:text-5xl font-bold text-ink leading-[1.08]">
            Build your Nomlyi Trail across India.
          </h1>
          <p className="text-base text-ink-700 leading-relaxed max-w-xl">
            Pair coastal mornings in Anjuna or Varkala with cool cedar sprints in Bir. Your total nights combine across stops to unlock longer-stay pricing and Colive+ savings.
          </p>
          <div className="pt-1">
            <Link to="/plan-with-nomi">
              <Button>
                Plan with Nomi <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 p-4 sm:p-5 grid grid-cols-2 gap-3 bg-[var(--surface-raised)]/60 border-t lg:border-t-0 lg:border-l border-line">
          <div className="col-span-2 aspect-[16/9] rounded-2xl overflow-hidden bg-cream-deep">
            <Picture
              src="/media/goa/rooftop-work.jpg"
              alt="Shaded rooftop terrace desks in Anjuna, Goa"
              biome="goa"
              caption="Anjuna, Goa · Winter Coast"
              className="w-full h-full object-cover"
              eager
            />
          </div>
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-cream-deep">
            <Picture
              src="/assets/aistudio/WhatsApp_Image_2026-12-12_at_19.15.06__1__eb828dbe.jpeg"
              alt="Bir forest geodesic domes & cedar cabins under deodar pines"
              biome="himachal"
              caption="Bir · Cedar Pines"
              className="w-full h-full object-cover"
              eager
            />
          </div>
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-cream-deep">
            <Picture
              src="/media/kerala/cliff.jpg"
              alt="Varkala South Cliff ocean overlooking swells"
              biome="kerala"
              caption="Varkala · Malabar Cliff"
              className="w-full h-full object-cover"
              eager
            />
          </div>
        </div>
      </section>

      {/* Curated Seasonal Route Presets */}
      <section className="space-y-6">
        <div className="max-w-xl space-y-1.5">
          <p className="text-xs font-semibold  text-[var(--accent)]">
            Curated Circuits
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
            Start with a proven seasonal route
          </h2>
          <p className="text-sm text-ink-700">
            Load any three-season itinerary directly into the Trail Sequencer below and tailor your dates or nights per stop.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CURATED_TRAIL_ROUTES.map((route, idx) => {
            const isLoaded = activePresetId === route.id;
            return (
              <motion.article
                key={route.id}
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: prefersReduced ? 0 : 0.34, delay: prefersReduced ? 0 : idx * 0.06 }}
                className={`group rounded-3xl border bg-[var(--surface-raised)] overflow-hidden flex flex-col justify-between transition-[transform,background-color,border-color,color,opacity] duration-300 ${
                  isLoaded ? 'border-papaya shadow-md' : 'border-line hover:shadow-md'
                }`}
              >
                <div>
                  <div className="aspect-[16/10] overflow-hidden bg-cream-deep">
                    <Picture
                      src={route.image}
                      alt={route.title}
                      biome={route.biome}
                      caption={route.seasonWindow}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-6 space-y-2">
                    <p className="text-xs font-heading font-semibold text-palm tabular-nums">
                      {route.seasonWindow} · {route.legs.length} houses
                    </p>
                    <h3 className="font-heading text-xl font-bold text-ink">{route.title}</h3>
                    <p className="text-sm text-ink-700 leading-relaxed">{route.summary}</p>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <Button
                    variant={isLoaded ? 'primary' : 'secondary'}
                    className="w-full"
                    onClick={() => handleLoadPreset(route.id, route.legs)}
                  >
                    <span>{isLoaded ? 'Loaded in Trail Builder' : 'Load into Trail Builder'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Interactive Trail Sequencer */}
      <div id="trail-builder" className="scroll-mt-24">
        <NomlyiTrailBuilder presetSignal={presetSignal} />
      </div>
    </div>
  );
}
