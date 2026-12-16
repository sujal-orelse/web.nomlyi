import { createContext, createElement, useContext, useState, type ReactNode } from 'react';

export type Locale = 'en' | 'hi';

interface TranslationDict {
  nav: {
    destinations: string;
    cowork: string;
    retreats: string;
    events: string;
    membership: string;
    trail: string;
    join: string;
  };
  hero: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    subline: string;
    pauseMotion: string;
    playMotion: string;
  };
}

const DICTIONARY: Record<Locale, TranslationDict> = {
  en: {
    nav: {
      destinations: 'Destinations',
      cowork: 'Cowork',
      retreats: 'Team Retreats',
      events: 'Events',
      membership: 'Colive+',
      trail: 'Nomlyi Trail',
      join: 'Join',
    },
    hero: {
      eyebrow: 'Goa · Himachal · Kerala',
      headlineLine1: 'Live unhurried.',
      headlineLine2: 'Work in deep focus.',
      subline:
        'Sunlit heritage homes with dual-fiber acoustic studios, weekly long-table dinners, and straightforward monthly stays across India.',
      pauseMotion: 'Pause motion',
      playMotion: 'Play motion',
    },
  },
  hi: {
    nav: {
      destinations: 'हमारे घर',
      cowork: 'को-वर्क',
      retreats: 'टीम रिट्रीट',
      events: 'कार्यक्रम',
      membership: 'कोलिव+',
      trail: 'कोरा ट्रेल',
      join: 'जुड़ें',
    },
    hero: {
      eyebrow: 'गोवा · हिमाचल · केरल',
      headlineLine1: 'सुकून से जिएं।',
      headlineLine2: 'गहरे फोकस से काम करें।',
      subline:
        'धूप से भरे घर, ड्यूल-फाइबर साइलेंट स्टूडियो, साप्ताहिक कम्युनिटी डिनर और पारदर्शी मासिक बुकिंग।',
      pauseMotion: 'गति रोकें',
      playMotion: 'गति चलाएं',
    },
  },
};

interface LanguageContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  t: TranslationDict;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem('nomlyi_locale');
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  function setLocale(loc: Locale) {
    setLocaleState(loc);
    try {
      localStorage.setItem('nomlyi_locale', loc);
      document.documentElement.lang = loc;
    } catch {
      // ignore storage errors
    }
  }

  return createElement(
    LanguageContext.Provider,
    { value: { locale, setLocale, t: DICTIONARY[locale] } },
    children
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      locale: 'en' as Locale,
      setLocale: () => {},
      t: DICTIONARY.en,
    };
  }
  return ctx;
}
