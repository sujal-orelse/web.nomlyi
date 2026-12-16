import { useState } from 'react';
import { Star } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { Picture } from '@/components/ui/Picture';

interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  house: string;
  initials: string;
  avatarBg: string;
  date: string;
  quote: string;
  photo?: string;
}

const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    name: 'Brooke Vance',
    role: 'Product Designer',
    house: 'Anjuna, Goa',
    initials: 'BV',
    avatarBg: 'bg-coral text-white',
    date: 'Jan 2026',
    quote:
      'From Anjuna to Dharamkot, Nomlyi gave me a sense of belonging without having to stay in one city. Sunlit studios plus Thursday long-table dinners make remote work feel effortless.',
    photo: '/media/goa/rooftop-work.jpg',
  },
  {
    id: 't2',
    name: 'Pam Sagarnaga',
    role: 'Engineering Manager',
    house: 'Bir, Himachal',
    initials: 'PS',
    avatarBg: 'bg-indigo-night text-white',
    date: 'Feb 2026',
    quote:
      'What started as a four-week coastal sprint turned into three seasons across Goa and Himachal. Dual-fiber Wi-Fi held steady through every client demo, and weekend ridge hikes were unforgettable.',
    photo: '/media/goa/beach-morning.jpg',
  },
  {
    id: 't3',
    name: 'April Nair',
    role: 'Staff Engineer',
    house: 'Varkala, Kerala',
    initials: 'AN',
    avatarBg: 'bg-lagoon text-white',
    date: 'Mar 2026',
    quote:
      'I joined Nomlyi to try full-time remote travel for a month without doing it alone. Six months later, I am still building alongside founders and engineers I met at my first Varkala supper.',
    photo: '/media/community/dinner-long-table.jpg',
  },
  {
    id: 't4',
    name: 'Rohan Deshmukh',
    role: 'Founder, Parallel',
    house: 'Dharamkot, Himachal',
    initials: 'RD',
    avatarBg: 'bg-palm text-white',
    date: 'Apr 2026',
    quote:
      'We booked a full-house buyout for 18 people in Dharamkot. Having acoustic call booths, reliable power backup, and a private chef meant our team shipped an entire release in ten days.',
    photo: '/media/himachal/mountain-desk.jpg',
  },
  {
    id: 't5',
    name: 'Elena Rostova',
    role: 'UX Researcher',
    house: 'Anjuna, Goa',
    initials: 'ER',
    avatarBg: 'bg-plum text-white',
    date: 'May 2026',
    quote:
      'Most colivings treat coworking as an afterthought. At Nomlyi the desks are ergonomic, quiet hours are genuinely respected, and morning breathwork sets the tone before opening Figma.',
    photo: '/images/image-12.jpg',
  },
  {
    id: 't6',
    name: 'Kabir Malhotra',
    role: 'AI Systems Architect',
    house: 'Bir, Himachal',
    initials: 'KM',
    avatarBg: 'bg-papaya-700 text-white',
    date: 'Jun 2026',
    quote:
      'The Nomlyi Trail let me split 28 days between Goa and Bir with one invoice and zero friction. Every room matched the photos, and the host team handled airport transfers seamlessly.',
    photo: '/media/loghuts/sky-dome-bedroom.jpg',
  },
  {
    id: 't7',
    name: 'Maya Lin',
    role: 'Editorial Strategist',
    house: 'Varkala, Kerala',
    initials: 'ML',
    avatarBg: 'bg-indigo-night text-white',
    date: 'Jul 2026',
    quote:
      'Waking up above the South Cliff in Varkala, writing for four uninterrupted hours in the acoustic studio, and ending the day with ocean swims completely reset my burnout.',
    photo: '/media/kerala/cliff.jpg',
  },
  {
    id: 't8',
    name: 'Siddharth Rao',
    role: 'Principal PM',
    house: 'Anjuna, Goa',
    initials: 'SR',
    avatarBg: 'bg-lagoon text-white',
    date: 'Aug 2026',
    quote:
      'You get the privacy of a boutique architectural hotel with the warmth of a curated builder community. No forced networking—just good people sharing meals after deep work.',
    photo: '/images/image-16.jpg',
  },
];

function ReviewCard({
  item,
  expanded,
  onToggle,
}: {
  item: TestimonialItem;
  expanded: boolean;
  onToggle: () => void;
}) {
  const shortQuote =
    item.quote.length > 165 && !expanded
      ? `${item.quote.slice(0, 165).trim()}...`
      : item.quote;

  return (
    <article className="w-[310px] sm:w-[360px] shrink-0 rounded-2xl border border-line bg-[var(--surface-raised)] p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-[var(--shadow-soft)]">
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-heading text-xs font-semibold shrink-0 ${item.avatarBg}`}
            >
              {item.initials}
            </div>
            <div className="min-w-0">
              <p className="font-heading text-sm font-semibold text-ink truncate">{item.name}</p>
              <p className="text-xs text-ink-500 truncate">{item.role}</p>
            </div>
          </div>
          <span className="text-[11px] font-medium text-ink-500 shrink-0 tabular-nums">
            {item.date}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-0.5" aria-label="5 out of 5 stars">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className="w-3.5 h-3.5 fill-marigold text-marigold"
                aria-hidden="true"
              />
            ))}
          </div>
          <span className="text-[11px] font-medium text-lagoon">{item.house}</span>
        </div>

        <p className="text-sm text-ink-700 leading-relaxed">{shortQuote}</p>

        {item.quote.length > 165 && (
          <button
            type="button"
            onClick={onToggle}
            className="text-xs font-medium text-ink underline hover:text-papaya-700 cursor-pointer"
          >
            {expanded ? 'Show less' : 'Read more'}
          </button>
        )}
      </div>

      {item.photo && (
        <div className="rounded-xl overflow-hidden aspect-[16/9] bg-cream-deep">
          <Picture
            src={item.photo}
            alt={`${item.name} at ${item.house}`}
            className="w-full h-full object-cover"
          />
        </div>
      )}
    </article>
  );
}

export function TestimonialsGrid() {
  const prefersReduced = useReducedMotion();
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  function toggleExpand(id: string) {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const rowOne = TESTIMONIALS.slice(0, 4);
  const rowTwo = TESTIMONIALS.slice(4, 8);

  return (
    <section className="py-16 md:py-20 space-y-8 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="text-sm font-medium text-lagoon">Community voices</p>
          <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-ink">
            Stories from residents and teams across India
          </h2>
        </div>
        <p className="text-xs text-ink-500">Hover or focus any card to pause</p>
      </div>

      {prefersReduced ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {TESTIMONIALS.map((item) => (
            <ReviewCard
              key={item.id}
              item={item}
              expanded={!!expandedIds[item.id]}
              onToggle={() => toggleExpand(item.id)}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Row 1: Left to Right */}
          <div className="marquee-group relative w-full overflow-hidden py-1">
            <div className="animate-marquee-ltr flex gap-5 w-max px-2.5">
              {[...rowOne, ...rowOne].map((item, idx) => (
                <ReviewCard
                  key={`r1-${item.id}-${idx}`}
                  item={item}
                  expanded={!!expandedIds[item.id]}
                  onToggle={() => toggleExpand(item.id)}
                />
              ))}
            </div>
          </div>

          {/* Row 2: Right to Left */}
          <div className="marquee-group relative w-full overflow-hidden py-1">
            <div className="animate-marquee flex gap-5 w-max px-2.5">
              {[...rowTwo, ...rowTwo].map((item, idx) => (
                <ReviewCard
                  key={`r2-${item.id}-${idx}`}
                  item={item}
                  expanded={!!expandedIds[item.id]}
                  onToggle={() => toggleExpand(item.id)}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
