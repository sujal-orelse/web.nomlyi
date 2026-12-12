import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import type { CommunityEvent } from '@/types/api';

export type ActiveDrawer =
  | { type: 'none' }
  | {
      type: 'booking';
      destinationId?: string;
      roomTypeId?: string;
      checkInDate?: string;
      nights?: number;
      guestsCount?: number;
      voucherCode?: string;
    }
  | {
      type: 'cowork';
      destinationId?: string;
      deskType?: 'Coworking space' | 'Private office';
    }
  | { type: 'retreat'; destinationId?: string }
  | { type: 'rsvp'; event: CommunityEvent }
  | { type: 'newsletter' };

interface DrawerContextValue {
  active: ActiveDrawer;
  openBooking: (opts?: Omit<Extract<ActiveDrawer, { type: 'booking' }>, 'type'>) => void;
  openCowork: (opts?: Omit<Extract<ActiveDrawer, { type: 'cowork' }>, 'type'>) => void;
  openRetreat: (destinationId?: string) => void;
  openRsvp: (event: CommunityEvent) => void;
  openNewsletter: () => void;
  closeDrawer: () => void;
}

const DrawerContext = createContext<DrawerContextValue | null>(null);

export function DrawerProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<ActiveDrawer>({ type: 'none' });

  const openBooking = useCallback(
    (opts: Omit<Extract<ActiveDrawer, { type: 'booking' }>, 'type'> = {}) =>
      setActive({ type: 'booking', ...opts }),
    []
  );
  const openCowork = useCallback(
    (opts: Omit<Extract<ActiveDrawer, { type: 'cowork' }>, 'type'> = {}) =>
      setActive({ type: 'cowork', ...opts }),
    []
  );
  const openRetreat = useCallback(
    (destinationId?: string) => setActive({ type: 'retreat', destinationId }),
    []
  );
  const openRsvp = useCallback(
    (event: CommunityEvent) => setActive({ type: 'rsvp', event }),
    []
  );
  const openNewsletter = useCallback(() => setActive({ type: 'newsletter' }), []);
  const closeDrawer = useCallback(() => setActive({ type: 'none' }), []);

  return (
    <DrawerContext.Provider
      value={{
        active,
        openBooking,
        openCowork,
        openRetreat,
        openRsvp,
        openNewsletter,
        closeDrawer,
      }}
    >
      {children}
    </DrawerContext.Provider>
  );
}

export function useDrawers() {
  const ctx = useContext(DrawerContext);
  if (!ctx) throw new Error('useDrawers must be used within DrawerProvider');
  return ctx;
}
