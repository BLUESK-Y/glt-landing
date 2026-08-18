import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Pricing is deliberately gated: nothing about rates renders on the page until
 * the visitor asks for a campaign. Every "Run a campaign" button on the site
 * calls `openCampaign()`, which navigates to the full campaign-builder page —
 * pricing only ever exists there, never on the marketing page itself.
 */
const CampaignContext = createContext(null);

export function CampaignProvider({ children }) {
  const [storeOpen, setStoreOpen] = useState(false);
  const navigate = useNavigate();

  const openCampaign = useCallback(() => navigate('/run-a-campaign'), [navigate]);
  const openStore = useCallback(() => setStoreOpen(true), []);
  const closeStore = useCallback(() => setStoreOpen(false), []);

  // Lock body scroll while the store dialog is up.
  useEffect(() => {
    if (!storeOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [storeOpen]);

  const value = useMemo(
    () => ({ storeOpen, openCampaign, openStore, closeStore }),
    [storeOpen, openCampaign, openStore, closeStore],
  );

  return <CampaignContext.Provider value={value}>{children}</CampaignContext.Provider>;
}

export function useCampaign() {
  const ctx = useContext(CampaignContext);
  if (!ctx) throw new Error('useCampaign must be used inside <CampaignProvider>');
  return ctx;
}
