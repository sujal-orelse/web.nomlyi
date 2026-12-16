import { GoogleGenAI } from '@google/genai';
import type { WellnessGoal } from '../types/models';

export interface NomiRecommendationInput {
  energy: number;
  focus: number;
  burnoutRisk: number;
  goal: WellnessGoal;
  prompt?: string;
  workHoursPerDay?: number;
}

export interface NomiRecommendationOutput {
  wellnessScore: number;
  recommendedHouse: string;
  destinationSlug: string;
  plan: string;
  cadence: string;
  calendarBreakSuggestions: string[];
  hyperlocalExperiences: string[];
  itineraryOutline: Array<{ dayRange: string; focus: string; ritual: string }>;
  conciergeReply: string;
  source: 'gemini' | 'nomi-rules';
}

export function computeWellnessScore(energy: number, focus: number, burnoutRisk: number): number {
  const raw = Math.round(((energy + focus + (11 - burnoutRisk)) / 30) * 100);
  return Math.max(25, Math.min(98, raw));
}

function buildDeterministicRecommendation(input: NomiRecommendationInput): NomiRecommendationOutput {
  const wellnessScore = computeWellnessScore(input.energy, input.focus, input.burnoutRisk);
  const workHours = input.workHoursPerDay ?? 6;

  if (input.burnoutRisk >= 7 || input.goal === 'reset') {
    return {
      wellnessScore,
      recommendedHouse: 'Varkala South Cliff, Kerala',
      destinationSlug: 'varkala-kerala',
      plan: '14-Night Coastal Reset + Daily Breathwork & Sound Therapy',
      cadence: `${Math.min(5, workHours)}h morning deep work · 90m afternoon ocean walk · sunset yoga`,
      calendarBreakSuggestions: [
        '07:00 AM — Cliffside pranayama & cold coconut hydration before opening Slack',
        '12:30 PM — 60-minute screen-free lunch & laterite garden walk',
        '05:30 PM — Sunset sound bath or Arabian Sea swim to close work loops',
      ],
      hyperlocalExperiences: [
        'Ayurvedic abhyanga recovery session with Varkala partner healers',
        'Mangrove kayaking in Munroe Island backwaters',
        'Farm-to-table Malabar supper with house residents',
      ],
      itineraryOutline: [
        { dayRange: 'Days 1–4', focus: 'Decompress & Sleep Reset', ritual: 'Light async sprints + evening sound bath' },
        { dayRange: 'Days 5–10', focus: 'Steady Coastal Rhythm', ritual: '4h morning deep work + afternoon surf/walk' },
        { dayRange: 'Days 11–14', focus: 'Integration & Reflection', ritual: 'Nomlyi One journal reflection + next-trail planning' },
      ],
      conciergeReply: input.prompt
        ? `Nomi analyzed your request ("${input.prompt}") alongside a wellness score of ${wellnessScore}/100. Varkala South Cliff is calibrated for low-friction recovery while keeping 300 Mbps dual-fiber reliability.`
        : `With a wellness score of ${wellnessScore}/100, Nomi recommends prioritizing nervous-system recovery in Varkala before your next high-output sprint.`,
      source: 'nomi-rules',
    };
  }

  if (input.goal === 'deep-work') {
    return {
      wellnessScore,
      recommendedHouse: 'Bir Cedar Domes, Himachal',
      destinationSlug: 'bir-himachal',
      plan: '28-Night Mountain Sprint + Acoustic Studio + Forest Hikes',
      cadence: `${workHours}h uninterrupted fiber sprint · guided deodar ridge reset at 5 PM`,
      calendarBreakSuggestions: [
        '09:00 AM — 90-minute acoustic pod deep-work block (notifications paused)',
        '01:00 PM — Cedar deck lunch & 20-minute sunlight exposure',
        '05:15 PM — Deodar pine trail walk to clear cognitive residue',
      ],
      hyperlocalExperiences: [
        'Guided monastery & Tibetan tea house walk in Bir Billing',
        'Weekend cedar sauna & cold stream plunge in Dharamkot',
        'Paragliding sunset ridge session with local experience partner',
      ],
      itineraryOutline: [
        { dayRange: 'Days 1–7', focus: 'Sprint Calibration', ritual: 'Lock calendar blocks + ergonomic studio setup' },
        { dayRange: 'Days 8–21', focus: 'Peak Builder Flow', ritual: 'Morning deep work + Thursday demo salon' },
        { dayRange: 'Days 22–28', focus: 'Trail Wind-Down', ritual: 'Reflection log + optional hop to Anjuna' },
      ],
      conciergeReply: input.prompt
        ? `For "${input.prompt}", Nomi paired your ${wellnessScore}/100 readiness score with Bir's acoustic mountain studios and crisp afternoon forest breaks.`
        : `Your ${wellnessScore}/100 score supports a focused mountain sprint in Bir with structured 5 PM cedar trail decompression.`,
      source: 'nomi-rules',
    };
  }

  return {
    wellnessScore,
    recommendedHouse: 'Anjuna Courtyard, Goa',
    destinationSlug: 'anjuna-goa',
    plan: '21-Night Community & Builder Residency + Thursday Suppers',
    cadence: 'Collaborative mornings · demo nights · coastal wellness mornings',
    calendarBreakSuggestions: [
      '08:00 AM — Courtyard mobility & specialty coffee with house founders',
      '01:30 PM — Midday shade break & Konkan courtyard lunch',
      '06:30 PM — Nomlyi Circle salon, workshop, or beach sunset walk',
    ],
    hyperlocalExperiences: [
      'Thursday long-table courtyard supper & founder demo night',
      'Morning surf lesson at Ashwem with partner instructors',
      'Assagao heritage café & design studio crawl',
    ],
    itineraryOutline: [
      { dayRange: 'Days 1–5', focus: 'House Onboarding', ritual: 'Welcome circle + cowork pod orientation' },
      { dayRange: 'Days 6–15', focus: 'Co-Creation & Salons', ritual: 'Morning build blocks + community workshops' },
      { dayRange: 'Days 16–21', focus: 'Nomlyi Circle & Beyond', ritual: 'Shared showcase + Nomlyi One loyalty reflection' },
    ],
    conciergeReply: input.prompt
      ? `Nomi matched "${input.prompt}" to Anjuna Courtyard, balancing social energy and acoustic studio focus at a ${wellnessScore}/100 wellness score.`
      : `At ${wellnessScore}/100, Anjuna Courtyard gives you vibrant Nomlyi Circle gatherings without sacrificing quiet morning work.`,
    source: 'nomi-rules',
  };
}

export async function generateNomiRecommendation(
  input: NomiRecommendationInput
): Promise<NomiRecommendationOutput> {
  const baseline = buildDeterministicRecommendation(input);
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey || !input.prompt) {
    return baseline;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are Nomi, the AI Wellness & Intentional Living Concierge for NOMLYI (Stay · Work · Unwind · Belong) in India (houses in Anjuna Goa, Bir Himachal, Dharamkot Loghuts, and Varkala Kerala).
User metrics: Energy ${input.energy}/10, Focus ${input.focus}/10, Burnout Risk ${input.burnoutRisk}/10, Goal: ${input.goal}, Daily Work Hours: ${input.workHoursPerDay ?? 6}.
User question/request: "${input.prompt}"
Recommended house: ${baseline.recommendedHouse}.
Write a concise, warm, actionable 2-3 sentence concierge reply tailored to their request, mentioning calendar-aware breaks or hyperlocal experiences.`,
    });

    const text = response.text?.trim();
    if (text) {
      return {
        ...baseline,
        conciergeReply: text,
        source: 'gemini',
      };
    }
  } catch {
    // Gracefully fall back to deterministic Nomi intelligence
  }

  return baseline;
}
