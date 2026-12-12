import type { CommunityEvent } from '@/types/api';

function escapeIcsText(val: string): string {
  return val
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

export function buildEventIcsContent(event: CommunityEvent, locationName: string): string {
  const dateCompact = event.dateIso.replace(/-/g, '');
  const uid = `${event.id}@koraliving.in`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  // Default 6:30 PM - 8:30 PM IST (13:00Z - 15:00Z) if exact parse isn't specified
  const dtStart = `${dateCompact}T130000Z`;
  const dtEnd = `${dateCompact}T150000Z`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kora Living//Community Events//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `DESCRIPTION:${escapeIcsText(`${event.description} (Hosted by ${event.hostName})`)}`,
    `LOCATION:${escapeIcsText(locationName)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadEventIcs(event: CommunityEvent, locationName: string): void {
  const content = buildEventIcsContent(event, locationName);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kora-${event.slug || event.id}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
