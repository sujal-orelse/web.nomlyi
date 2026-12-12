import { Check, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { Picture } from '@/components/ui/Picture';
import { OrganicShapes } from '@/components/ui/OrganicShapes';
import { useSiteData } from '@/hooks/useSiteData';
import { useDrawers } from '@/components/drawers/DrawerContext';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function DealsPage() {
  const prefersReduced = useReducedMotion();
  const { data } = useSiteData();
  const { openBooking } = useDrawers();
  const deals = data?.deals || [];
  const destinations = data?.destinations || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-12">
      <div className="relative rounded-3xl border border-line bg-cream-100 bg-tropical-pattern p-8 md:p-12 overflow-hidden">
        <OrganicShapes variant="hero" className="hidden sm:block absolute -right-12 -bottom-10 w-64 h-48 opacity-40" />
        <div className="relative z-10 max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-papaya-700">
            Extended Residencies
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl font-bold text-ink-900">
            Slow stays structured around seasonal weather windows.
          </h1>
          <p className="text-base text-ink-700 leading-relaxed">
            Multi-week residency windows carry automatic tiered reductions across our houses in Goa, Bir, and Varkala—applied directly when you request dates.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
        {deals.map((deal, idx) => {
          const dest = destinations.find((d) => d.id === deal.destinationId) || destinations[idx % Math.max(1, destinations.length)];
          const heroImg = dest?.heroImage || '/media/hero/goa-courtyard.jpg';

          return (
            <motion.article
              key={deal.id}
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.38, delay: prefersReduced ? 0 : idx * 0.06, ease: EASE_OUT_EXPO }}
              className="group rounded-3xl border border-line bg-white overflow-hidden flex flex-col justify-between transition-shadow duration-300 hover:shadow-md"
            >
              <div>
                <div className="aspect-[16/10] overflow-hidden bg-cream-deep relative">
                  <Picture
                    src={heroImg}
                    alt={dest?.name || deal.title}
                    caption={deal.validWindow}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-500 font-heading tabular-nums">
                    <span className="font-bold uppercase tracking-wider text-papaya-700">
                      {deal.discountBadge}
                    </span>
                    <span>{deal.validWindow}</span>
                  </div>
                  <h2 className="font-heading text-2xl font-bold text-ink-900">{deal.title}</h2>
                  <p className="text-sm text-ink-700 leading-relaxed">{deal.subtitle}</p>
                  <ul className="space-y-1.5 text-xs text-ink-700 pt-2 border-t border-line">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-palm-600 shrink-0" aria-hidden="true" />
                      <span>Minimum residency: {deal.minNights} nights</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-palm-600 shrink-0" aria-hidden="true" />
                      <span>{dest ? `${dest.name} (${dest.region})` : 'Valid across Goa, Bir & Varkala'}</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="px-6 pb-6 pt-3 flex items-center justify-between gap-3">
                <span className="text-xs font-heading font-semibold text-ink-500 tabular-nums">
                  Ref: {deal.voucherCode}
                </span>
                <Button
                  size="sm"
                  onClick={() =>
                    openBooking({
                      destinationId: deal.destinationId,
                      voucherCode: deal.voucherCode,
                      nights: Math.max(14, deal.minNights),
                    })
                  }
                >
                  Select window
                </Button>
              </div>
            </motion.article>
          );
        })}
      </div>

      <div className="rounded-3xl border border-line bg-white p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-ink-900">
            Splitting your year across coast and mountains?
          </h2>
          <p className="text-sm text-ink-700 mt-1">
            Colive+ includes 15% year-round stay savings plus priority winter window holds across all three houses.
          </p>
        </div>
        <Link to="/membership">
          <Button variant="secondary">
            <span>View Colive+</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
