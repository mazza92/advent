import { useCallback, useEffect, useMemo, useState } from 'react';
import config from '../data/config.json';
import { getUnlockedCount, getZonedParts, secondsUntilMidnight, TOTAL_DAYS } from '../lib/dates';
import { loadOpenedDays, saveOpenedDays, clearOpenedDays } from '../lib/storage';

const YEAR = Number(config.year) || new Date().getFullYear();
const TZ = config.timeZone || 'Europe/Paris';

// Le mode aperçu n'existe qu'en développement local (`npm run dev`).
// En production, import.meta.env.DEV vaut `false` : tout le code d'aperçu est retiré du build.
const PREVIEW_AVAILABLE = import.meta.env.DEV;

function initialPreviewDay() {
  if (!PREVIEW_AVAILABLE) return null;
  const params = new URLSearchParams(window.location.search);
  if (!params.has('preview')) return null;
  const raw = params.get('preview');
  const v = raw === '' ? TOTAL_DAYS : Number(raw);
  return Number.isInteger(v) && v >= 0 && v <= TOTAL_DAYS ? v : TOTAL_DAYS;
}

export function useCalendar() {
  const [now, setNow] = useState(() => new Date());
  const [openedDays, setOpenedDays] = useState(() => loadOpenedDays(YEAR));

  // Aperçu (dev uniquement) : null = désactivé, sinon jour simulé (25 = toutes les portes).
  const [previewDay, setPreviewDay] = useState(initialPreviewDay);
  const [previewOpened, setPreviewOpened] = useState([]);
  const isPreview = PREVIEW_AVAILABLE && previewDay !== null;

  // Horloge : une mise à jour par seconde (compte à rebours + déblocage à minuit).
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    const onVisible = () => document.visibilityState === 'visible' && setNow(new Date());
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const parts = useMemo(() => getZonedParts(now, TZ), [now]);
  const realUnlocked = getUnlockedCount(parts, YEAR);
  const unlockedCount = isPreview ? previewDay : realUnlocked;
  const opened = isPreview ? previewOpened : openedDays;

  const markOpened = useCallback(
    (day) => {
      if (isPreview) {
        setPreviewOpened((prev) => (prev.includes(day) ? prev : [...prev, day]));
        return;
      }
      setOpenedDays((prev) => {
        if (prev.includes(day)) return prev;
        const next = [...prev, day].sort((a, b) => a - b);
        saveOpenedDays(YEAR, next);
        return next;
      });
    },
    [isPreview],
  );

  const getDoorState = useCallback(
    (day) => {
      if (day > unlockedCount) return 'locked';
      return opened.includes(day) ? 'opened' : 'available';
    },
    [unlockedCount, opened],
  );

  // Synchronise la progression si elle change dans un autre onglet.
  useEffect(() => {
    const onStorage = () => setOpenedDays(loadOpenedDays(YEAR));
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const phase =
    realUnlocked === 0 ? 'before' : realUnlocked >= TOTAL_DAYS ? 'christmas' : 'during';

  return {
    year: YEAR,
    unlockedCount,
    openedCount: opened.filter((d) => d <= TOTAL_DAYS).length,
    opened,
    markOpened,
    getDoorState,
    countdown: secondsUntilMidnight(parts),
    phase: isPreview ? 'preview' : phase,
    preview: PREVIEW_AVAILABLE
      ? {
          day: previewDay,
          setDay: (d) => {
            setPreviewDay(d);
            setPreviewOpened([]);
          },
          resetRealProgress: () => {
            clearOpenedDays(YEAR);
            setOpenedDays([]);
          },
          realUnlocked,
        }
      : null,
  };
}
