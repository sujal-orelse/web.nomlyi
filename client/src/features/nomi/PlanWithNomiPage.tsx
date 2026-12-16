import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Compass, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toast';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { useSiteData } from '@/hooks/useSiteData';
import { apiRequest } from '@/lib/api';
import type { NomiRecommendation } from '@/types/api';

const GOALS = [
  'Deep work + burnout prevention',
  'Multi-house seasonal trail',
  'Restorative retreat & therapies',
  'Team sprint & offsite',
];

const DURATIONS = [
  { value: '7', label: '1 week (7 nights)' },
  { value: '14', label: '2 weeks (14 nights · 12% savings)' },
  { value: '30', label: '1 month (30 nights · 22% savings)' },
  { value: '60', label: '2+ months (Seasonal trail)' },
];

const BREAK_RHYTHMS = [
  'Morning breathwork & yoga before deep work',
  'Midday forest or coastal walk between sprints',
  'Evening sound bath, stretch & digital sunset',
];

const HYPERLOCAL_INTERESTS = [
  'Surf & ocean mornings',
  'Mountain treks & cedar trails',
  'Specialty cafés & roasters',
  'Ayurveda & bodywork',
  'Nomlyi Circle & community dinners',
];

export function PlanWithNomiPage() {
  const { data } = useSiteData();
  const { showToast } = useToast();
  const { openBooking } = useDrawers();
  const destinations = data?.destinations || [];

  const [goal, setGoal] = useState(GOALS[0]);
  const [houseSlug, setHouseSlug] = useState('dharamkot-dharamshala');
  const [duration, setDuration] = useState('14');
  const [focusHours, setFocusHours] = useState('6');
  const [breakRhythm, setBreakRhythm] = useState(BREAK_RHYTHMS[0]);
  const [interests, setInterests] = useState<string[]>([
    'Mountain treks & cedar trails',
    'Specialty cafés & roasters',
  ]);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<NomiRecommendation | null>(null);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      showToast('Please enter your name and email address.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const promptSummary = `Goal: ${goal}. Preferred house/trail: ${houseSlug}. Duration: ${duration} nights. Break rhythm: ${breakRhythm}. Interests: ${interests.join(', ')}.${notes.trim() ? ` Notes: ${notes.trim()}` : ''}`;
      const recommendation = await apiRequest<NomiRecommendation>(
        '/nomi/recommend',
        {
          method: 'POST',
          body: JSON.stringify({
            energy: 7,
            focus: Math.min(10, Math.max(1, Number(focusHours))),
            burnoutRisk: 5,
            goal: goal.toLowerCase().includes('community')
              ? 'community'
              : goal.toLowerCase().includes('sprint') || goal.toLowerCase().includes('deep work')
              ? 'deep-work'
              : 'rest',
            prompt: promptSummary,
          }),
        }
      );
      setResult(recommendation);
      showToast('Nomi itinerary generated.', 'success');
    } catch {
      const matchedDest =
        destinations.find((d) => d.slug === houseSlug)?.name ||
        'Loghuts by Nomlyi, Dharamkot';
      setResult({
        recommendedHouse: matchedDest,
        destinationSlug: houseSlug,
        wellnessScore: 84,
        plan: `${duration}-night ${goal.toLowerCase()} stay at ${matchedDest}`,
        cadence: `${focusHours}h deep-work blocks · ${breakRhythm}`,
        calendarBreakSuggestions: [breakRhythm, '15-minute screen-free sunset walk'],
        hyperlocalExperiences: interests.length > 0 ? interests : ['Morning breathwork', 'Community dinner'],
        itineraryOutline: [
          { dayRange: 'Days 1–3', focus: 'Arrive & calibrate workspace', ritual: breakRhythm },
          { dayRange: 'Days 4+', focus: `${focusHours}h daily deep work`, ritual: 'Thursday community dinner' },
        ],
        conciergeReply: `Your ${duration}-night itinerary at ${matchedDest} is ready.`,
        source: 'nomi-rules',
      });
      showToast('Nomi itinerary prepared.', 'success');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left Editorial Context */}
        <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          <div className="space-y-3">
            <p className="text-xs font-heading font-semibold text-[var(--accent)]">
              Step 03 · Plan with Nomi
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-ink leading-tight">
              Design your stay, work cadence, and wellness itinerary.
            </h1>
            <p className="text-sm sm:text-base text-ink-700 leading-relaxed">
              Nomi pairs your work schedule, energy levels, and seasonal weather windows across Goa, Himachal, and Kerala into one calm, actionable itinerary.
            </p>
          </div>

          <div className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden">
            <div className="aspect-[16/10] overflow-hidden bg-cream-deep">
              <img
                src="/media/himachal/mountain-desk.jpg"
                alt="Acoustic mountain workspace at Nomlyi"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 space-y-3 text-xs text-ink-700">
              <p className="font-heading font-semibold text-ink">
                What Nomi calibrates for you
              </p>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-palm shrink-0 mt-0.5" aria-hidden="true" />
                  <span>House &amp; biome matching with verified 250–300 Mbps fiber</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-palm shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Calendar-aware break suggestions &amp; daily breathwork cadence</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-palm shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Hyperlocal cafés, trails, therapies &amp; WhatsApp concierge</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to="/wellness">
              <Button variant="secondary" size="sm">
                Take 60s Wellness Check
              </Button>
            </Link>
            <Link to="/trail">
              <Button variant="ghost" size="sm">
                Open Trail Price Estimator <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </aside>

        {/* Right Form / Output Column */}
        <section className="lg:col-span-7 rounded-3xl border border-line bg-[var(--surface-raised)] p-6 sm:p-10 shadow-[var(--shadow-card)]">
          {result ? (
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-palm/10 text-palm px-4 py-1.5 text-xs font-heading font-semibold">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Nomi Itinerary Ready · Alignment Score {result.wellnessScore}/100
              </div>

              <div className="space-y-2">
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
                  {result.recommendedHouse}
                </h2>
                <p className="text-sm text-ink-700 leading-relaxed">{result.plan}</p>
              </div>

              <div className="rounded-2xl border border-line bg-cream-deep/50 p-5 space-y-3">
                <p className="text-xs font-heading font-semibold text-[var(--accent)]">
                  Recommended Daily Cadence
                </p>
                <p className="text-sm font-medium text-ink">{result.cadence}</p>
                {interests.length > 0 && (
                  <div className="pt-2 border-t border-line/70 flex flex-wrap gap-2">
                    {interests.map((r) => (
                      <span
                        key={r}
                        className="rounded-full border border-line bg-[var(--surface-raised)] px-3 py-1 text-xs font-medium text-ink"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button onClick={() => openBooking()}>
                  Request this stay <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
                <Link to="/join">
                  <Button variant="secondary">Save to Nomlyi intake</Button>
                </Link>
                <Button variant="ghost" onClick={() => setResult(null)}>
                  Adjust preferences
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* 01. Trip Intent & Biome */}
              <div className="space-y-4">
                <p className="text-xs font-heading font-semibold text-[var(--accent)]">
                  01 · Trip intent, house &amp; duration
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label="Primary goal"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    options={GOALS.map((g) => ({ value: g, label: g }))}
                  />
                  <Select
                    label="Preferred house or trail"
                    value={houseSlug}
                    onChange={(e) => setHouseSlug(e.target.value)}
                    options={[
                      ...(destinations.length > 0
                        ? destinations.map((d) => ({
                            value: d.slug,
                            label: `${d.name} (${d.region})`,
                          }))
                        : [
                            { value: 'anjuna-goa', label: 'Anjuna Courtyard, Goa' },
                            { value: 'bir-himachal', label: 'Bir Forest Domes, Himachal' },
                            { value: 'dharamkot-dharamshala', label: 'Loghuts by Nomlyi, Dharamkot' },
                            { value: 'varkala-kerala', label: 'Varkala Cliff, Kerala' },
                          ]),
                      { value: 'multi-house-trail', label: 'Multi-House Coast-to-Mountain Trail' },
                    ]}
                  />
                  <Select
                    label="Stay duration"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    options={DURATIONS}
                  />
                  <Select
                    label="Daily deep-work hours"
                    value={focusHours}
                    onChange={(e) => setFocusHours(e.target.value)}
                    options={[
                      { value: '4', label: '4 hours / day (Light sprint)' },
                      { value: '6', label: '6 hours / day (Balanced rhythm)' },
                      { value: '8', label: '8 hours / day (Full builder sprint)' },
                    ]}
                  />
                </div>
              </div>

              {/* 02. Break Cadence & Hyperlocal Discovery */}
              <div className="space-y-4 pt-6 border-t border-line">
                <p className="text-xs font-heading font-semibold text-[var(--accent)]">
                  02 · Break cadence &amp; hyperlocal discovery
                </p>
                <Select
                  label="Calendar-aware break rhythm"
                  value={breakRhythm}
                  onChange={(e) => setBreakRhythm(e.target.value)}
                  options={BREAK_RHYTHMS.map((b) => ({ value: b, label: b }))}
                />

                <div className="space-y-2">
                  <p className="text-xs font-medium text-ink">
                    Hyperlocal experiences to weave in
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {HYPERLOCAL_INTERESTS.map((item) => {
                      const active = interests.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleInterest(item)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                              : 'bg-cream/60 text-ink-700 border-line hover:border-ink/30'
                          }`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 03. Delivery & Concierge */}
              <div className="space-y-4 pt-6 border-t border-line">
                <p className="text-xs font-heading font-semibold text-[var(--accent)]">
                  03 · Itinerary delivery &amp; concierge
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full name *"
                    placeholder="Aarav Mehta"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                  <Input
                    label="Email address *"
                    type="email"
                    placeholder="you@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <Input
                  label="WhatsApp number (optional, for conversational concierge)"
                  placeholder="+91 98..."
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                />
                <Textarea
                  label="Dates, dietary notes, or team size"
                  placeholder="Share preferred check-in month, quiet desk requirements, or room type..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <span className="inline-flex items-center gap-1.5 text-xs text-ink-500">
                  <Compass className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                  Instant Nomi itinerary + optional host follow-up
                </span>
                <Button type="submit" size="lg" disabled={submitting}>
                  {submitting ? 'Generating itinerary...' : 'Generate Nomi itinerary'}
                </Button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
