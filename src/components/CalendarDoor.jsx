import { memo } from 'react';

const LABELS = {
  locked: 'verrouillée',
  available: 'disponible — à ouvrir',
  opened: 'déjà ouverte — revoir la surprise',
};

function LockIcon() {
  return (
    <svg className="door__lock" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="10.5" width="14" height="10" rx="2.2" fill="currentColor" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function CalendarDoor({ day, state, isOpening, onOpen, emoji }) {
  const isSpecial = day === 25;
  const classes = [
    'door',
    `door--${state}`,
    isSpecial && 'door--special',
    isOpening && 'is-opening',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} style={{ '--i': day }}>
      <button
        type="button"
        className="door__btn"
        disabled={state === 'locked'}
        aria-disabled={state === 'locked'}
        aria-label={`Fenêtre du ${day} décembre, ${LABELS[state]}`}
        onClick={(e) => onOpen(day, e.currentTarget)}
      >
        <span className="door__snowcap" aria-hidden="true" />
        {isSpecial && <span className="door__star" aria-hidden="true">★</span>}
        <span className="door__frame" aria-hidden="true">
          <span className="door__interior">
            <span className="door__glow" />
            <span className="door__inside-mark">{emoji || '♡'}</span>
            <span className="door__inside-day">{day}</span>
          </span>
          <span className="door__panel">
            <span className="door__panes" />
            <span className="door__number">{day}</span>
            {state === 'locked' && <LockIcon />}
          </span>
        </span>
      </button>
    </div>
  );
}

export default memo(CalendarDoor);
