import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiRequest } from '@/lib/api';
import type { BootstrapData } from '@/types/api';

interface SiteDataContextValue {
  data: BootstrapData | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<BootstrapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const res = await apiRequest<BootstrapData>('/public/bootstrap');
      setData(res);
    } catch {
      try {
        const baseUrl = import.meta.env.BASE_URL || '/';
        const staticRes = await fetch(`${baseUrl.replace(/\/$/, '')}/static-bootstrap.json`);
        if (!staticRes.ok) throw new Error('Static bootstrap not found');
        const staticData = (await staticRes.json()) as BootstrapData;
        setData(staticData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not load houses and spaces.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <SiteDataContext.Provider value={{ data, loading, error, refresh }}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used within SiteDataProvider');
  return ctx;
}
