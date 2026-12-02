import { useCallback, useEffect, useRef, useState } from 'react';
import { emptyList, fetchSurprises } from '../lib/surprises';

const STALE_MS = 30 * 60 * 1000;

/** Charge les surprises depuis Supabase ; recharge au déblocage d'une fenêtre et au retour sur l'onglet. */
export function useSurprises(unlockedCount) {
  const [list, setList] = useState(emptyList);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const loadedAt = useRef(0);

  const load = useCallback(async () => {
    try {
      const next = await fetchSurprises();
      setList(next);
      setStatus('ready');
      loadedAt.current = Date.now();
    } catch (e) {
      console.error('[surprises]', e);
      setStatus((s) => (s === 'ready' ? s : 'error'));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, unlockedCount]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - loadedAt.current > STALE_MS) load();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [load]);

  return { surprises: list, status, reload: load };
}
