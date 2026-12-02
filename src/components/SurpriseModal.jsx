import { useEffect, useRef, useState } from 'react';
import VideoSurprise from './VideoSurprise';
import CandySurprise from './CandySurprise';
import GiftSurprise from './GiftSurprise';
import DigitalSurprise from './DigitalSurprise';
import ChristmasBurst from './ChristmasBurst';

function LoadingSurprise() {
  return (
    <div className="surprise">
      <div className="video-spinner surprise__loading" aria-label="Chargement" />
      <p className="romantic surprise__message">Un instant, la magie arrive…</p>
    </div>
  );
}

const COMPONENTS = {
  loading: LoadingSurprise,
  video: VideoSurprise,
  candy: CandySurprise,
  physical_gift: GiftSurprise,
  digital: DigitalSurprise,
};

export default function SurpriseModal({ surprise, onClose }) {
  const isHint = surprise.mode === 'hint';
  const [stage, setStage] = useState(isHint ? 'hint' : 'reveal');
  const [closing, setClosing] = useState(false);
  const closeBtnRef = useRef(null);
  const isChristmas = surprise.day === 25;
  const isVideo = surprise.type === 'video' && stage === 'reveal';
  const Content = COMPONENTS[surprise.type] ?? DigitalSurprise;

  const requestClose = () => {
    if (closing) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    if (reduce) return onClose();
    setClosing(true);
    setTimeout(onClose, 260);
  };

  // Échap pour fermer + blocage du scroll de la page derrière.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !document.fullscreenElement) requestClose();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={`modal ${closing ? 'is-closing' : ''} ${isVideo ? 'modal--video' : ''} ${
        isChristmas ? 'modal--christmas' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="surprise-title"
      onMouseDown={(e) => e.target === e.currentTarget && requestClose()}
    >
      <div className="modal__light" aria-hidden="true" />
      {isChristmas && stage === 'reveal' && <ChristmasBurst />}

      <div className="modal__card">
        <button
          ref={closeBtnRef}
          type="button"
          className="modal__close"
          onClick={requestClose}
          aria-label="Fermer et revenir au calendrier"
        >
          <span aria-hidden="true">×</span>
        </button>

        <p className="modal__day">
          {isChristmas ? '✦ 25 décembre ✦' : `${surprise.day} décembre`}
        </p>

        {stage === 'hint' ? (
          <div className="hint" key="hint">
            <div className="hint__icon" aria-hidden="true">✨</div>
            <h2 id="surprise-title" className="surprise__title">
              {surprise.hintTitle || 'Un petit indice…'}
            </h2>
            <p className="romantic hint__text">{surprise.hint}</p>
            <button type="button" className="btn btn--gold" onClick={() => setStage('reveal')}>
              Révéler ma surprise
            </button>
          </div>
        ) : (
          <div className="reveal" key="reveal">
            {isChristmas && <p className="christmas-banner">Joyeux Noël ♡</p>}
            <Content surprise={surprise} onClose={requestClose} />
          </div>
        )}

        {!isVideo && (
          <button type="button" className="btn btn--ghost modal__back" onClick={requestClose}>
            Retour au calendrier
          </button>
        )}
      </div>
    </div>
  );
}
