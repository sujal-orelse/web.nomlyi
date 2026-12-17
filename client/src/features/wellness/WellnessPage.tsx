import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, HeartPulse, Sun, Compass, ArrowRight, CalendarClock, MapPin, MessageCircle } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { useToast } from '@/components/ui/Toast';
import { apiRequest } from '@/lib/api';
import { SITE_CONFIG } from '@/config/site';
import type { NomiRecommendation } from '@/types/api';

const WELLNESS_MODALITIES = [
  {
    title: 'Sunrise Breathwork & Yoga',
    desc: 'Daily cedar-deck and oceanfront mobility sessions calibrated for remote workers.',
    image: '/media/community/yoga.jpg',
    tag: 'Daily Ritual',
  },
  {
    title: 'Burnout Recovery & Sound Baths',
    desc: 'Evening nervous-system resets, cold plunges, and guided mindfulness circles.',
    image: '/media/goa/beach-morning.jpg',
    tag: 'Unwind',
  },
  {
    title: 'Deep-Work + Break Cadence',
    desc: 'Calendar-aware focus blocks paired with curated afternoon outdoor trails.',
    image: '/media/himachal/mountain-desk.jpg',
    tag: 'Nomi AI Sync',
  },
];

const SPACE_WELLNESS_PROGRAMS = [
  {
    name: 'Anjuna Courtyard, Goa',
    slug: 'goa',
    vibe: 'Coastal Calm',
    image: '/media/goa/rooftop-work.jpg',
    activities: [
      'Sunrise oceanfront yoga & mobility',
      '250-300 Mbps acoustic coworking studio',
      'Thursday long-table courtyard suppers',
      'Evening breathwork & cold plunge',
    ],
  },
  {
    name: 'Bir Cedar Domes, Himachal',
    slug: 'bir',
    vibe: 'Mountain Focus',
    image: '/media/himachal/mountain-desk.jpg',
    activities: [
      'Deodar ridge breathwork & forest trails',
      '24/7 quiet cedar coworking pods',
      '5 PM digital-sunset tea & journaling',
      'Weekend paragliding & cold-water reset',
    ],
  },
  {
    name: 'Varkala South Cliff, Kerala',
    slug: 'varkala',
    vibe: 'Slow Living',
    image: '/media/community/dinner-long-table.jpg',
    activities: [
      'Cliffside Ashtanga & sound healing baths',
      'Sunlit ocean-view coworking verandah',
      'Ayurvedic sattvic meals & herbal infusions',
      'Sunset ocean walks & phone-free hours',
    ],
  },
];

const PRACTITIONERS = [
  {
    name: 'Aarav Menon',
    role: 'Ashtanga & Sound Healing',
    house: 'Varkala South Cliff, Kerala',
    bio: 'Guides morning cliffside yoga and evening Tibetan singing-bowl nervous-system resets.',
  },
  {
    name: 'Meera Kapoor',
    role: 'Breathwork & Forest Trails',
    house: 'Bir Cedar Domes, Himachal',
    bio: 'Leads CO2-tolerance breathwork, deodar ridge hikes, and 5 PM digital-sunset circles.',
  },
  {
    name: 'Kabir Deshmukh',
    role: 'Mobility & Ayurveda',
    house: 'Anjuna Courtyard, Goa',
    bio: 'Calibrates desk-worker spinal mobility, cold-plunge protocols, and seasonal sattvic menus.',
  },
];

export function WellnessPage() {
  const { openBooking } = useDrawers();
  const { showToast } = useToast();
  const [energy, setEnergy] = useState(6);
  const [focus, setFocus] = useState(7);
  const [burnoutRisk, setBurnoutRisk] = useState(5);
  const [goal, setGoal] = useState<'reset' | 'deep-work' | 'community'>('reset');
  const [nomiPrompt, setNomiPrompt] = useState('');
  const [nomiLoading, setNomiLoading] = useState(false);
  const [savingAssessment, setSavingAssessment] = useState(false);
  const [scoreSaved, setScoreSaved] = useState(false);
  const [nomiResult, setNomiResult] = useState<NomiRecommendation | null>(null);

  useEffect(() => {
    setNomiResult(null);
    setScoreSaved(false);
  }, [energy, focus, burnoutRisk, goal]);

  const wellnessScore = useMemo(() => {
    const raw = Math.round(((energy + focus + (11 - burnoutRisk)) / 30) * 100);
    return Math.max(25, Math.min(98, raw));
  }, [energy, focus, burnoutRisk]);

  const nomiRecommendation = useMemo(() => {
    if (goal === 'deep-work') {
      return {
        house: 'Bir Cedar Domes, Himachal',
        plan: '28-Night Mountain Sprint + Acoustic Studio + Forest Hikes',
        cadence: '6h uninterrupted fiber sprint · guided deodar ridge reset at 5 PM',
      };
    }
    if (goal === 'community') {
      return {
        house: 'Anjuna Courtyard, Goa',
        plan: '21-Night Community & Builder Residency + Thursday Suppers',
        cadence: 'Collaborative mornings · demo nights · coastal wellness mornings',
      };
    }
    return {
      house: 'Varkala South Cliff, Kerala',
      plan: '14-Night Coastal Reset + Daily Breathwork & Sound Therapy',
      cadence: '4h morning deep work · 90m afternoon ocean walk · sunset yoga',
    };
  }, [goal]);

  async function handleSaveAssessment() {
    setSavingAssessment(true);
    try {
      const res = await apiRequest<{ recommendation: NomiRecommendation }>('/wellness/assessments', {
        method: 'POST',
        body: JSON.stringify({ energy, focus, burnoutRisk, goal }),
      });
      setNomiResult(res.recommendation);
      setScoreSaved(true);
      showToast(`Wellness score (${res.recommendation.wellnessScore}/100) saved to your Nomlyi profile.`);
      document.getElementById('wellness-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch {
      setScoreSaved(true);
      showToast(`Wellness score (${wellnessScore}/100) saved for this session.`);
      document.getElementById('wellness-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } finally {
      setSavingAssessment(false);
    }
  }

  async function handleAskNomi(e: FormEvent) {
    e.preventDefault();
    setNomiLoading(true);
    try {
      const res = await apiRequest<NomiRecommendation>('/nomi/recommend', {
        method: 'POST',
        body: JSON.stringify({
          energy,
          focus,
          burnoutRisk,
          goal,
          prompt: nomiPrompt.trim() || undefined,
        }),
      });
      setNomiResult(res);
      showToast('Nomi updated your personalized plan.', 'success');
    } catch {
      const p = nomiPrompt.toLowerCase();
      const fallbackHouse =
        p.includes('bir') || p.includes('dharam') || p.includes('mountain') || p.includes('himalaya')
          ? 'Bir Cedar Domes, Himachal'
          : p.includes('goa') || p.includes('anjuna') || p.includes('surf')
          ? 'Anjuna Courtyard, Goa'
          : p.includes('varkala') || p.includes('kerala') || p.includes('cliff')
          ? 'Varkala South Cliff, Kerala'
          : nomiRecommendation.house;
      setNomiResult({
        recommendedHouse: fallbackHouse,
        destinationSlug:
          fallbackHouse.includes('Varkala')
            ? 'varkala-kerala'
            : fallbackHouse.includes('Bir')
            ? 'bir-himachal'
            : 'anjuna-goa',
        wellnessScore,
        plan: nomiPrompt.trim()
          ? `Custom Nomi Plan: ${nomiPrompt.trim()} at ${fallbackHouse}`
          : nomiRecommendation.plan,
        cadence: nomiRecommendation.cadence,
        calendarBreakSuggestions: [
          '11:00 AM · 15-minute screen-free breath & tea break',
          '5:30 PM · Sunset walk / mobility reset',
        ],
        hyperlocalExperiences: [
          'Morning breathwork & movement',
          'Specialty café deep-work block',
          'Thursday community dinner',
        ],
        itineraryOutline: [
          { dayRange: 'Days 1–3', focus: 'Arrive & settle into dual-fiber rhythm', ritual: 'Sunset breathwork' },
          { dayRange: 'Days 4+', focus: 'Sustainable deep-work cadence', ritual: 'Community supper' },
        ],
        conciergeReply: `Nomi matched you to ${fallbackHouse} based on your ${wellnessScore}/100 wellness score.`,
        source: 'nomi-rules',
      });
      showToast('Nomi generated your personalized plan.', 'success');
    } finally {
      setNomiLoading(false);
    }
  }

  const activeHouse = nomiResult?.recommendedHouse || nomiRecommendation.house;
  const activePlan = nomiResult?.plan || nomiRecommendation.plan;
  const activeCadence = nomiResult?.cadence || nomiRecommendation.cadence;
  const whatsappClean = SITE_CONFIG.contact.whatsappNumber.replace(/[^\d]/g, '');

  return (
    <div className="space-y-16 pb-16">
      {/* Hero */}
      <section className="bg-[var(--bg)] border-b border-line py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-heading font-semibold text-[var(--accent)]">
              Wellness &amp; Intentional Living
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl font-bold text-ink leading-[1.08] tracking-tight">
              Work deeply. Never burn out.
            </h1>
            <p className="text-base text-ink-700 max-w-xl leading-relaxed">
              Every Nomlyi house weaves together ergonomic dual-fiber studios, daily breathwork, restorative therapies, and Nomi AI&apos;s personalized pacing.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#wellness-check"
                className="inline-flex items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)] px-6 py-3 text-sm font-heading font-semibold hover:bg-[var(--accent-hover)] transition-colors"
              >
                Take 60s wellness check
              </a>
              <Link
                to="/plan-with-nomi"
                className="inline-flex items-center justify-center rounded-full border border-line bg-[var(--surface-raised)] text-ink px-6 py-3 text-sm font-heading font-semibold hover:border-ink/40 transition-colors"
              >
                Plan with Nomi
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden border border-line bg-cream-deep aspect-[16/10]">
              <img
                src="/media/community/yoga.jpg"
                alt="Morning yoga and breathwork session at Nomlyi"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Wellness Score & Nomi AI Intelligence Layer */}
      <section id="wellness-check" className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 rounded-3xl border border-line bg-[var(--surface-raised)] p-8 space-y-6">
          <div className="space-y-1">
            <p className="text-xs font-heading font-bold  text-coral">
              Step 02 · Assess &amp; Personalize
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
              60-Second Wellness &amp; Burnout Check
            </h2>
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-xs font-semibold text-ink mb-2">
                <span>Daily Energy Level</span>
                <span className="tabular-nums text-coral">{energy} / 10</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={energy}
                onChange={(e) => {
                  setEnergy(Number(e.target.value));
                  setNomiResult(null);
                  setScoreSaved(false);
                }}
                className="w-full accent-[var(--accent)] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-ink mb-2">
                <span>Deep-Work Focus Clarity</span>
                <span className="tabular-nums text-coral">{focus} / 10</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={focus}
                onChange={(e) => {
                  setFocus(Number(e.target.value));
                  setNomiResult(null);
                  setScoreSaved(false);
                }}
                className="w-full accent-[var(--accent)] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-ink mb-2">
                <span>Current Burnout / Screen Fatigue</span>
                <span className="tabular-nums text-coral">{burnoutRisk} / 10</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={burnoutRisk}
                onChange={(e) => {
                  setBurnoutRisk(Number(e.target.value));
                  setNomiResult(null);
                  setScoreSaved(false);
                }}
                className="w-full accent-[var(--accent)] cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-ink">Primary Stay Intention</p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'reset', label: 'Rest & Burnout Reset' },
                    { id: 'deep-work', label: 'Mountain Deep Work' },
                    { id: 'community', label: 'Community & Salons' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setGoal(item.id);
                      setNomiResult(null);
                      setScoreSaved(false);
                    }}
                    className={`rounded-full px-4 py-2 text-xs font-heading font-bold transition-colors cursor-pointer ${
                      goal === item.id
                        ? 'bg-ink text-white'
                        : 'bg-cream-deep text-ink hover:bg-line'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Nomi AI Output Card */}
        <div className="lg:col-span-6 rounded-3xl bg-ink text-white p-8 md:p-10 flex flex-col justify-between gap-6 border border-white/10">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs font-heading font-semibold text-marigold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Nomi AI &amp; Intelligence Layer</span>
              </p>
              <div className="text-right">
                <p className="text-[11px] text-white/70">Wellness Score</p>
                <p className="font-heading text-3xl font-bold text-marigold tabular-nums">
                  {nomiResult?.wellnessScore ?? wellnessScore}/100
                </p>
              </div>
            </div>

            <h3 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
              Recommended: {activeHouse}
            </h3>
            <p className="text-base text-white/90 font-medium">{activePlan}</p>
            <div className="rounded-2xl bg-white/10 p-4 text-sm text-white/85 flex items-start gap-3">
              <Sun className="w-5 h-5 text-marigold shrink-0 mt-0.5" aria-hidden="true" />
              <p>{activeCadence}</p>
            </div>

            {nomiResult && (
              <div className="rounded-2xl bg-white/10 p-4 space-y-3 text-xs text-white/90">
                <p className="leading-relaxed">{nomiResult.conciergeReply}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <p className="font-heading font-bold text-marigold flex items-center gap-1">
                      <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                      Calendar-Aware Breaks
                    </p>
                    {nomiResult.calendarBreakSuggestions.map((b) => (
                      <p key={b} className="text-white/80">· {b}</p>
                    ))}
                  </div>
                  <div className="space-y-1">
                    <p className="font-heading font-bold text-mint flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      Hyperlocal Discovery
                    </p>
                    {nomiResult.hyperlocalExperiences.map((exp) => (
                      <p key={exp} className="text-white/80">· {exp}</p>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleAskNomi} className="flex flex-col sm:flex-row gap-2 pt-1">
              <input
                type="text"
                value={nomiPrompt}
                onChange={(e) => setNomiPrompt(e.target.value)}
                placeholder="Ask Nomi: e.g. 2-week sprint with sunset surf & quiet calls..."
                className="flex-1 rounded-full bg-[var(--surface-raised)]/15 border border-white/25 px-4 py-2.5 text-xs text-white placeholder:text-white/60 focus:outline-none focus:border-marigold"
              />
              <button
                type="submit"
                disabled={nomiLoading}
                className="rounded-full bg-marigold text-ink px-5 py-2.5 text-xs font-heading font-bold hover:bg-[var(--surface-raised)] transition-colors cursor-pointer disabled:opacity-60"
              >
                {nomiLoading ? 'Planning…' : 'Plan with Nomi'}
              </button>
            </form>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => openBooking({ nights: 14 })}
              className="rounded-full bg-coral hover:bg-papaya-700 text-white px-6 py-3 text-sm font-heading font-bold shadow-lg transition-colors cursor-pointer"
            >
              Book This Rhythm
            </button>
            <button
              type="button"
              onClick={handleSaveAssessment}
              disabled={savingAssessment}
              className="rounded-full bg-[var(--surface-raised)]/15 hover:bg-[var(--surface-raised)]/25 text-white px-5 py-3 text-sm font-heading font-bold transition-colors cursor-pointer disabled:opacity-60"
            >
              {savingAssessment ? 'Saving…' : scoreSaved ? 'Saved ✓' : 'Save Score'}
            </button>
            <Link
              to="/trail"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/35 px-5 py-3 text-sm font-heading font-bold text-white hover:bg-white/10 transition-colors"
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Trail Builder</span>
            </Link>
            <a
              href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(`Hi Nomi Concierge, my Wellness Score is ${wellnessScore}/100 and I'm interested in ${activeHouse}.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/35 px-5 py-3 text-sm font-heading font-bold text-white hover:bg-white/10 transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp Nomi</span>
            </a>
          </div>
        </div>
      </section>

      {/* Nomi AI Personal Wellness Result View */}
      <section id="wellness-result" className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-line bg-[var(--surface-raised)] p-5 space-y-1">
            <p className="text-xs font-heading font-semibold uppercase tracking-wider text-ink-600">
              Wellness Score
            </p>
            <p className="font-heading text-3xl font-bold text-ink">{wellnessScore}/100</p>
            <p className="text-xs text-ink-600">Calibrated from your current check-in</p>
          </div>
          <div className="rounded-2xl border border-line bg-[var(--surface-raised)] p-5 space-y-1">
            <p className="text-xs font-heading font-semibold uppercase tracking-wider text-ink-600">
              Energy Level
            </p>
            <p className="font-heading text-3xl font-bold text-ink">{energy * 10}%</p>
            <p className="text-xs text-ink-600">Daily physical &amp; circadian vitality</p>
          </div>
          <div className="rounded-2xl border border-line bg-[var(--surface-raised)] p-5 space-y-1">
            <p className="text-xs font-heading font-semibold uppercase tracking-wider text-ink-600">
              Mental Focus
            </p>
            <p className="font-heading text-3xl font-bold text-ink">{focus * 10}%</p>
            <p className="text-xs text-ink-600">Deep-work clarity &amp; cognitive load</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 rounded-3xl bg-ink text-white p-7 flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-heading font-semibold uppercase tracking-wider text-white/75">
                Your Recommended Reset
              </p>
              <h2 className="font-heading text-3xl font-bold">
                {goal === 'reset' ? '14-Day Deepen' : goal === 'deep-work' ? '28-Day Sprint' : '7-Day Recharge'}
              </h2>
              <p className="text-sm text-white/85 leading-relaxed">{activePlan}</p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/15">
              <span className="font-heading text-2xl font-bold">
                {goal === 'reset' ? '14 DAYS' : goal === 'deep-work' ? '28 DAYS' : '7 DAYS'}
              </span>
              <a
                href="#wellness-check"
                className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-white hover:underline"
              >
                <span>Adjust check-in</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl border border-line bg-[var(--surface-raised)] p-7 space-y-4">
            <p className="text-xs font-heading font-semibold uppercase tracking-wider text-coral">
              Your Suggested Daily Rhythm
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Morning', desc: 'Sunrise yoga, breathwork & mindful movement' },
                { label: 'Midday', desc: 'Focused deep work & screen-free tea breaks' },
                { label: 'Afternoon', desc: 'Nature walks, ocean/forest reset & recovery' },
                { label: 'Evening', desc: 'Sound baths, courtyard supper & digital sunset' },
              ].map((slot) => (
                <div key={slot.label} className="rounded-2xl border border-line bg-[var(--bg)] p-4 space-y-1">
                  <p className="font-heading text-sm font-bold text-ink">{slot.label}</p>
                  <p className="text-xs text-ink-700 leading-relaxed">{slot.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Modalities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-heading font-bold  text-coral">
              Daily Practice
            </p>
            <h2 className="font-heading text-3xl font-bold text-ink">
              Yoga, therapies &amp; calendar-aware breaks
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-xs font-heading font-bold text-plum hover:text-coral"
          >
            <span>See weekly wellness calendar</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {WELLNESS_MODALITIES.map((item) => (
            <article
              key={item.title}
              className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col group"
            >
              <div className="aspect-[16/10] overflow-hidden bg-cream-deep">
                <SafeImage
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6 space-y-2">
                <span className="inline-block rounded-full bg-mint/15 text-ink px-3 py-0.5 text-[10px] font-heading font-bold ">
                  {item.tag}
                </span>
                <h3 className="font-heading text-xl font-bold text-ink">{item.title}</h3>
                <p className="text-sm text-ink-700 leading-relaxed">{item.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Space-by-Space Wellness & Coworking Activities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-8">
        <div className="space-y-1.5">
          <p className="text-xs font-heading font-bold text-coral">
            Across Our Sanctuaries
          </p>
          <h2 className="font-heading text-3xl font-bold text-ink">
            Wellness &amp; coworking at each space
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SPACE_WELLNESS_PROGRAMS.map((space) => (
            <article
              key={space.slug}
              className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="aspect-[16/10] overflow-hidden bg-cream-deep">
                  <SafeImage
                    src={space.image}
                    alt={space.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-mint/15 text-ink px-3 py-1 text-xs font-heading font-semibold">
                      <MapPin className="w-3.5 h-3.5 text-coral" aria-hidden="true" />
                      {space.vibe}
                    </span>
                  </div>
                  <h3 className="font-heading text-xl font-bold text-ink">{space.name}</h3>
                  <ul className="space-y-2 text-sm text-ink-700">
                    {space.activities.map((activity) => (
                      <li key={activity}>
                        <Link
                          to={`/destinations/${space.slug}`}
                          className="flex items-start gap-2 hover:text-coral transition-colors"
                        >
                          <span className="text-coral mt-0.5">•</span>
                          <span>{activity}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-6 pb-6">
                <Link
                  to={`/destinations/${space.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-heading font-bold text-plum hover:text-coral"
                >
                  <span>Explore {space.name.split(',')[0]}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Practitioners & Hosts Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-8">
        <div className="space-y-1.5">
          <p className="text-xs font-heading font-bold text-coral">
            Verified Facilitators
          </p>
          <h2 className="font-heading text-3xl font-bold text-ink">
            Practitioners &amp; Hosts
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PRACTITIONERS.map((person) => (
            <article
              key={person.name}
              className="rounded-3xl border border-line bg-[var(--surface-raised)] p-6 space-y-3"
            >
              <span className="inline-block rounded-full bg-mint/15 text-ink px-3 py-1 text-xs font-heading font-semibold">
                {person.role}
              </span>
              <h3 className="font-heading text-xl font-bold text-ink">{person.name}</h3>
              <p className="text-xs font-medium text-coral">{person.house}</p>
              <p className="text-sm text-ink-700 leading-relaxed">{person.bio}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
