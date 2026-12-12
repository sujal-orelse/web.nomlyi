import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { Blob } from '@/graphics';
import { Button } from '@/components/ui/Button';
import { Picture } from '@/components/ui/Picture';
import { BookingWidget } from '@/components/home/BookingWidget';
import { KoraTrailBuilder } from '@/components/features/KoraTrailBuilder';
import { useSiteData } from '@/hooks/useSiteData';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { HeroVideo } from './HeroVideo';
import {
  DayInTheLifeSection,
  DestinationsCarouselSection,
  EventsPreviewBand,
  FinalCtaSection,
  FirstTimerAccordionSection,
  IncludedAndRateMatrixSection,
  Marquee,
  MembershipHomeSection,
  OperationalStrip,
  PillarsBandSection,
  PostsPreviewSection,
  StayCalculatorSection,
  StoriesCarouselSection,
} from './HomeSections';

export function HomePage() {
  const prefersReduced = useReducedMotion();
  const { data, loading } = useSiteData();
  const { openRetreat } = useDrawers();

  const destinations = data?.destinations || [];
  const rooms = data?.roomTypes || [];
  const events = data?.events || [];
  const stories = data?.stories || [];
  const posts = (data?.posts || []).slice(0, 3);
  const settings = data?.settings;

  const marqueeItems =
    destinations.length > 0
      ? [
          ...destinations.map((d) => d.name),
          'Dhauladhar Cedar Studio',
          'Konkan Courtyard',
          'South Cliff Pavilion',
        ]
      : ['Anjuna, Goa', 'Bir, Himachal', 'Varkala, Kerala'];

  return (
    <div>
      {/* 1. Full-bleed Looping Video / Geometric Hero */}
      <HeroVideo />

      {/* 2. Overlapping BookingWidget */}
      <section className="relative z-20 -mt-10 md:-mt-14 px-4 sm:px-6 lg:px-8 mb-8">
        <BookingWidget />
      </section>

      {/* 3. Destination Names Marquee */}
      <Marquee items={marqueeItems} />

      {/* 4. Honest Operational Pillars + Scrubbing Mission Statement */}
      <OperationalStrip settings={settings} />

      {/* 5. How It Works + (01) (02) (03) Numbered Pillars on Marigold Color-Block Band */}
      <PillarsBandSection />

      {/* 6. Destinations Arch Cards + Coordinates + RouteLine */}
      <DestinationsCarouselSection
        destinations={destinations}
        rooms={rooms}
        loading={loading}
      />

      {/* 7. Kora Trail Multi-House Sequencer */}
      <section id="trail" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <KoraTrailBuilder compact />
      </section>

      {/* 8. A Day at Kora (Sky Shift + Arcing Sun + Crossfading Scenes) */}
      <DayInTheLifeSection />

      {/* 9. Restyled Stay Longer Calculator */}
      <StayCalculatorSection destinations={destinations} />

      {/* 10. Included vs Not Included + Transparent Rate Matrix */}
      <IncludedAndRateMatrixSection rooms={rooms} />

      {/* 11. Colive+ Membership Grid + Stamp */}
      <MembershipHomeSection settings={settings} />

      {/* 12. First Time in Coliving Accordion */}
      <FirstTimerAccordionSection />

      {/* 13. Full-Bleed Hibiscus Events Preview Band */}
      <EventsPreviewBand events={events} destinations={destinations} />

      {/* 14. Full-Bleed Indigo Night Team Retreats Band */}
      <section className="relative overflow-hidden bg-indigo-night text-white">
        <Blob
          variant="lagoon"
          className="hidden sm:block absolute -left-24 -bottom-24 w-80 h-72 opacity-40"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: prefersReduced ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center space-y-5"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-marigold">
              For distributed teams
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold leading-tight">
              Full-house buyouts built for deep strategy sprints.
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-lg">
              Host 8 to 32 teammates in Goa or Himachal with dedicated workshop rooms, dual-fiber redundancy, airport logistics, and local courtyard dining.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button magnetic onClick={() => openRetreat()}>
                Plan a retreat
              </Button>
              <Link to="/team-retreats">
                <Button variant="secondary">View retreat playbook</Button>
              </Link>
            </div>
          </motion.div>
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: prefersReduced ? 0 : 0.5, delay: prefersReduced ? 0 : 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="group rounded-3xl overflow-hidden border border-white/15 h-full min-h-[290px] shadow-2xl">
              <Picture
                src="/media/community/dinner-long-table.jpg"
                alt="Distributed team gathered for dinner in a sunlit retreat courtyard"
                biome="community"
                caption="Team retreats & offsites"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 15. Resident Stories Carousel (with Sample Content badge) */}
      <StoriesCarouselSection stories={stories} />

      {/* 16. The Post Journal Preview */}
      <PostsPreviewSection posts={posts} />

      {/* 17. Final CTA Banner */}
      <FinalCtaSection rooms={rooms} />
    </div>
  );
}
