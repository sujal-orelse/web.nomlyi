import { Check, Clock, Mail, MessageCircle, Phone, Sparkles, Utensils, Wifi } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Picture } from '@/components/ui/Picture';
import { LOGHUTS_BY_NOMLYI } from '@/config/loghuts';
import { formatInr } from '@/lib/formatters';

interface LoghutsRateCardSectionProps {
  onBookRoom: (roomTypeId: string) => void;
}

export function LoghutsRateCardSection({ onBookRoom }: LoghutsRateCardSectionProps) {
  return (
    <section
      aria-labelledby="loghuts-rate-card-heading"
      className="rounded-3xl border border-line bg-[var(--surface-raised)] p-6 sm:p-8 lg:p-10 space-y-10 shadow-xs"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-line pb-7">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold  text-[var(--accent)]">
            {LOGHUTS_BY_NOMLYI.brandLine} · {LOGHUTS_BY_NOMLYI.location}
          </p>
          <h2 id="loghuts-rate-card-heading" className="font-heading text-2xl sm:text-3xl font-bold text-ink">
            {LOGHUTS_BY_NOMLYI.propertyName} — Room Rates &amp; Comforts
          </h2>
          <p className="text-sm text-ink-700 leading-relaxed">
            Two guests. Breakfast included. A mountain morning to look forward to.{' '}
            <span className="font-medium text-ink">{LOGHUTS_BY_NOMLYI.headline}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={LOGHUTS_BY_NOMLYI.contact.phoneHref}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-cream px-3.5 py-2 text-xs font-semibold text-ink hover:bg-cream-deep transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>{LOGHUTS_BY_NOMLYI.contact.phoneDisplay}</span>
          </a>
          <a
            href={`https://wa.me/${LOGHUTS_BY_NOMLYI.contact.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-cream px-3.5 py-2 text-xs font-semibold text-ink hover:bg-cream-deep transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-palm" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
          <a
            href={`mailto:${LOGHUTS_BY_NOMLYI.contact.email}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-cream px-3.5 py-2 text-xs font-semibold text-ink hover:bg-cream-deep transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>{LOGHUTS_BY_NOMLYI.contact.email}</span>
          </a>
        </div>
      </div>

      {/* Room Rate Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {LOGHUTS_BY_NOMLYI.rooms.map((room) => (
          <article
            key={room.id}
            className="rounded-3xl border border-line bg-cream/60 overflow-hidden flex flex-col justify-between"
          >
            <div className="aspect-[16/10] overflow-hidden bg-cream-deep">
              <Picture
                src={room.image}
                alt={room.name}
                caption={room.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <p className="text-xs font-semibold  text-[var(--accent)]">
                  {room.headline}
                </p>
                <h3 className="font-heading text-xl font-bold text-ink">{room.name}</h3>
                <p className="text-sm text-ink-700 leading-relaxed">{room.caption}</p>
              </div>

              <div className="pt-4 border-t border-line flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-heading text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                    {formatInr(room.nightlyRateInr)}
                    <span className="text-xs font-normal text-ink-500 ml-1.5">per room, per night</span>
                  </p>
                  <p className="text-xs font-semibold text-palm mt-1">
                    {room.guestsLabel} | {room.mealLabel}
                  </p>
                </div>
                <Button size="sm" onClick={() => onBookRoom(room.id)}>
                  Reserve room
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* In Your Room & At The Property */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-line bg-cream/50 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Utensils className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <h3 className="font-heading text-sm font-bold  text-ink">
              In Your Room
            </h3>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-ink-700">
            {LOGHUTS_BY_NOMLYI.inYourRoom.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-palm shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-line bg-cream/50 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Wifi className="w-4 h-4 text-palm" aria-hidden="true" />
            <h3 className="font-heading text-sm font-bold  text-ink">
              At The Property
            </h3>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-ink-700">
            {LOGHUTS_BY_NOMLYI.atTheProperty.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-palm shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Reception & Restaurant, Evenings at Loghuts, Room Comforts & Arrival */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {LOGHUTS_BY_NOMLYI.storyCards.map((card) => (
          <article
            key={card.label}
            className="rounded-3xl border border-line bg-cream overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/10] bg-cream-deep overflow-hidden">
              <img
                src={card.image}
                alt={`${card.label} — ${card.title}`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[var(--accent)]">{card.label}</p>
                <h3 className="font-heading text-lg font-bold text-ink leading-snug">
                  {card.title}
                </h3>
                <p className="text-sm text-ink-700 leading-relaxed">{card.description}</p>
              </div>
              <p className="text-xs text-ink-500 border-t border-line/70 pt-2.5">
                {card.note}
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Easy to Reach + Add-ons & Policies */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <h3 className="font-heading text-sm font-bold  text-ink">
              Easy to Reach
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {LOGHUTS_BY_NOMLYI.easyToReach.map((stop) => (
              <div
                key={stop.place}
                className="rounded-2xl border border-line bg-cream p-4 space-y-1"
              >
                <p className="font-heading text-xl font-bold text-ink tabular-nums">{stop.time}</p>
                <p className="text-sm font-semibold text-ink">{stop.place}</p>
                <p className="text-xs text-ink-500">{stop.detail}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-ink-500">
            Approximate travel times; vary with traffic and road conditions.
          </p>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-line bg-cream-deep/60 p-5 space-y-2.5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <h3 className="font-heading text-xs font-bold  text-ink">
              Add-ons &amp; Stay Notes
            </h3>
          </div>
          <ul className="space-y-1.5 text-xs text-ink-700 leading-relaxed">
            {LOGHUTS_BY_NOMLYI.addOnsAndPolicies.map((note) => (
              <li key={note}>• {note}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
