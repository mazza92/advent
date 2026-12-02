import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Header from './components/Header';
import CalendarGrid from './components/CalendarGrid';
import SurpriseModal from './components/SurpriseModal';
import Snowfall from './components/Snowfall';
import VillageBackground from './components/VillageBackground';
import PreviewBar from './components/PreviewBar';
import { useCalendar } from './hooks/useCalendar';
import { useSurprises } from './hooks/useSurprises';

// L'administration n'est chargée que si on ouvre #/admin.
const AdminApp = lazy(() => import('./admin/AdminApp'));

const OPEN_ANIMATION_MS = 650;
const TYPE_MARK = { video: '🎬', candy: '🍬', physical_gift: '🎁', digital: '💌' };

function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash;
}

export default function App() {
  const hash = useHashRoute();
  if (hash.startsWith('#/admin')) {
    return (
      <Suspense fallback={<div className="admin-loading">Chargement…</div>}>
        <AdminApp />
      </Suspense>
    );
  }
  return <Calendar />;
}

function Calendar() {
  const calendar = useCalendar();
  const { getDoorState, markOpened } = calendar;
  const { surprises: raw, status } = useSurprises(calendar.unlockedCount);
  const surprises = useMemo(
    () =>
      raw.map((s) => ({
        ...s,
        doorEmoji:
          s.isPlaceholder ? '✨'
          : s.type === 'candy' || s.type === 'physical_gift' ? s.emoji || TYPE_MARK[s.type]
          : TYPE_MARK[s.type],
      })),
    [raw],
  );
  const [openingDay, setOpeningDay] = useState(null);
  const [activeDay, setActiveDay] = useState(null);
  const lastTrigger = useRef(null);
  const busy = useRef(false);

  const handleOpen = useCallback(
    (day, trigger) => {
      const state = getDoorState(day);
      if (state === 'locked' || busy.current) return;
      lastTrigger.current = trigger;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Porte déjà ouverte (ou animations réduites) : on révèle tout de suite.
      if (state === 'opened' || reduce) {
        markOpened(day);
        setActiveDay(day);
        return;
      }
      busy.current = true;
      setOpeningDay(day);
      setTimeout(() => {
        markOpened(day);
        setActiveDay(day);
        setOpeningDay(null);
        busy.current = false;
      }, day === 25 ? OPEN_ANIMATION_MS + 250 : OPEN_ANIMATION_MS);
    },
    [getDoorState, markOpened],
  );

  const handleClose = useCallback(() => {
    setActiveDay(null);
    requestAnimationFrame(() => lastTrigger.current?.focus?.({ preventScroll: true }));
  }, []);

  const active = activeDay ? surprises[activeDay - 1] : null;

  return (
    <>
      <VillageBackground />
      <Snowfall />
      <main className="app">
        <Header
          openedCount={calendar.openedCount}
          unlockedCount={calendar.unlockedCount}
          countdown={calendar.countdown}
          phase={calendar.phase}
        />
        <CalendarGrid
          getDoorState={getDoorState}
          onOpen={handleOpen}
          openingDay={openingDay}
          surprises={surprises}
        />
        {status === 'error' && (
          <p className="load-error">Les surprises n'ont pas pu être chargées. Vérifie ta connexion puis recharge la page.</p>
        )}
        <footer className="footer romantic">Fait avec amour, une fenêtre à la fois ♡</footer>
      </main>
      {active &&
        (status === 'loading' ? (
          <SurpriseModal key={`${active.day}-loading`} surprise={{ day: active.day, type: 'loading', mode: 'direct' }} onClose={handleClose} />
        ) : (
          <SurpriseModal key={active.day} surprise={active} onClose={handleClose} />
        ))}
      {import.meta.env.DEV && <PreviewBar preview={calendar.preview} />}
    </>
  );
}
