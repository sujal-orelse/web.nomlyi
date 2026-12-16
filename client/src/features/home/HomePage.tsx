import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { Picture } from '@/components/ui/Picture';
import { BookingWidget } from '@/components/home/BookingWidget';
import { NomlyiTrailBuilder } from '@/components/features/NomlyiTrailBuilder';
import { TestimonialsGrid } from '@/components/features/TestimonialsGrid';
import { ExperienceJourneyBand } from '@/components/features/ExperienceJourneyBand';
import { useSiteData } from '@/hooks/useSiteData';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { HeroVideo } from './HeroVideo';
import {
  DayInTheLifeSection,
  DestinationsCarouselSection,
  EventsPreviewBand,
  FinalCtaSection,
  IncludedAndRateMatrixSection,
  MembershipHomeSection,
  PostsPreviewSection,
  StayCalculatorSection,
} from './HomeSections';

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export function HomePage() {
  const prefersReduced = useReducedMotion();
  const { data, loading } = useSiteData();
  const { openRetreat } = useDrawers();

  const destinations = data?.destinations || [];
  const rooms = data?.roomTypes || [];
  const events = data?.events || [];
  const posts = (data?.posts || []).slice(0, 3);
  const settings = data?.settings;

  return (
    <div className="bg-[var(--bg)] text-[var(--ink)]">
      {/* Chapter 1: Scene Hero + Anchored Quick-Book Bar */}
      <HeroVideo />
      <section className="relative z-20 -mt-10 md:-mt-12 px-4 sm:px-6 lg:px-8 mb-6">
        <BookingWidget />
      </section>

      {/* Chapter 2: 8-Step Experience Journey & 4 Core Platform Pillars */}
      <ExperienceJourneyBand />

      {/* Chapter 3: Houses & Spaces */}
      <DestinationsCarouselSection
        destinations={destinations}
        rooms={rooms}
        loading={loading}
      />

      {/* Chapter 4: Plan with Nomi & Hairline Trail Diagram */}
      <section id="trail" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-sm font-medium text-[var(--accent)]">Plan with Nomi</p>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
              Connect coast, mountains, and cliff in one stay
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4 self-start">
            <Link
              to="/plan-with-nomi"
              className="text-sm font-heading font-semibold text-[var(--accent)] hover:underline"
            >
              Open Plan with Nomi form →
            </Link>
            <Link
              to="/wellness"
              className="text-sm font-heading font-medium text-ink-700 hover:text-[var(--accent)] hover:underline"
            >
              Run 60s wellness check
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              stop: 'Stop 01 · Coast',
              title: 'Anjuna Courtyard, Goa',
              detail: 'Laterite courtyards, morning surf & 300 Mbps dual-fiber studios',
              image: '/media/hero/goa-courtyard.jpg',
              to: '/destinations/anjuna-goa',
            },
            {
              stop: 'Stop 02 · Mountains',
              title: 'Bir & Dharamkot, Himachal',
              detail: 'Cedar-ridge domes, tree houses & mountain-view acoustic desks',
              image: '/media/loghuts/hero-loghuts.jpg',
              to: '/destinations/dharamkot-dharamshala',
            },
            {
              stop: 'Stop 03 · Cliff',
              title: 'Varkala Cliff, Kerala',
              detail: 'Ocean-breeze terraces, Ayurveda rituals & sunset community tables',
              image: '/media/kerala/cliff.jpg',
              to: '/destinations/varkala-kerala',
            },
          ].map((item) => (
            <Link
              key={item.stop}
              to={item.to}
              className="group rounded-2xl border border-line bg-[var(--surface-raised)] overflow-hidden hover:border-ink/30 transition-colors"
            >
              <div className="aspect-[16/10] overflow-hidden bg-cream-deep">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="p-4 space-y-1">
                <p className="text-xs font-semibold text-[var(--accent)]">{item.stop}</p>
                <h3 className="font-heading text-base font-bold text-ink group-hover:text-[var(--accent)] transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-ink-700 leading-relaxed">{item.detail}</p>
              </div>
            </Link>
          ))}
        </div>
        <NomlyiTrailBuilder compact />
      </section>

      {/* Chapter 5: A Day at Nomlyi (Stay · Work · Unwind) */}
      <DayInTheLifeSection />

      {/* Chapter 6: Transparent Stays & Calculator */}
      <StayCalculatorSection destinations={destinations} />
      <IncludedAndRateMatrixSection rooms={rooms} />

      {/* Chapter 7: Community, Team Retreats & Nomlyi One */}
      <MembershipHomeSection settings={settings} />
      <EventsPreviewBand events={events} destinations={destinations} />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface)] p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, transform: 'translateY(16px)' }}
            whileInView={{ opacity: 1, transform: 'translateY(0px)' }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: prefersReduced ? 0 : 0.45, ease: EASE_OUT }}
            className="lg:col-span-6 space-y-4"
          >
            <p className="text-sm font-medium text-[var(--accent)]">For distributed teams</p>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold leading-tight text-[var(--ink)]">
              Full-house buyouts built for deep strategy sprints
            </h2>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed max-w-lg">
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
            initial={prefersReduced ? false : { opacity: 0, transform: 'translateY(16px)' }}
            whileInView={{ opacity: 1, transform: 'translateY(0px)' }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: prefersReduced ? 0 : 0.45, delay: prefersReduced ? 0 : 0.06, ease: EASE_OUT }}
            className="lg:col-span-6"
          >
            <div className="group rounded-2xl overflow-hidden border border-[var(--border-hairline)] min-h-[280px]">
              <Picture
                src="/media/community/dinner-long-table.jpg"
                alt="Distributed team gathered for dinner in a sunlit retreat courtyard"
                biome="community"
                caption="Team retreats and offsites"
                className="w-full h-full object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.03]"
              />
            </div>
          </motion.div>
        </div>
      </section>

      <TestimonialsGrid />

      {/* Chapter 8: Journal & Final CTA */}
      <PostsPreviewSection posts={posts} />
      <FinalCtaSection rooms={rooms} />
    </div>
  );
}
