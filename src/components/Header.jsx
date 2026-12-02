import config from '../data/config.json';
import { formatCountdown, TOTAL_DAYS } from '../lib/dates';

export default function Header({ openedCount, unlockedCount, countdown, phase }) {
  const pct = Math.round((openedCount / TOTAL_DAYS) * 100);

  let status;
  if (phase === 'before') status = 'Rendez-vous le 1er décembre…';
  else if (phase === 'christmas') status = 'Joyeux Noël, mon amour ♡';
  else if (phase === 'during')
    status = (
      <>
        Prochaine fenêtre dans <span className="header__countdown">{formatCountdown(countdown)}</span>
      </>
    );
  else status = `Aperçu : ${unlockedCount} fenêtre${unlockedCount > 1 ? 's' : ''} débloquée${unlockedCount > 1 ? 's' : ''}`;

  return (
    <header className="header">
      <p className="header__eyebrow">✦ Winter Wonderland ✦</p>
      <h1 className="header__title">{config.title}</h1>
      <p className="header__subtitle">{config.subtitle}</p>

      <div className="progress" role="group" aria-label="Progression">
        <div className="progress__labels">
          <span>
            <strong>{openedCount}</strong> / {TOTAL_DAYS} surprises découvertes
          </span>
        </div>
        <div
          className="progress__track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={TOTAL_DAYS}
          aria-valuenow={openedCount}
        >
          <div className="progress__fill" style={{ width: `${pct}%` }} />
        </div>
        <p className="progress__status">{status}</p>
      </div>
    </header>
  );
}
