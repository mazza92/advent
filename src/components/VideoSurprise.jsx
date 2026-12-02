import { useCallback, useEffect, useRef, useState } from 'react';
import { mediaUrl } from '../lib/media';
import { Paragraphs, Title } from './Message';

/*
 * Lecture vidéo :
 * 1. Le clic sur la porte (ou sur « Révéler ») sert de geste utilisateur.
 * 2. On tente la lecture AVEC le son, puis le plein écran.
 * 3. Si le navigateur refuse le son → lecture muette + bouton « Activer le son ».
 * 4. Si toute lecture auto est refusée → gros bouton « Lancer la vidéo ».
 * 5. Si le plein écran est refusé (iPhone…) → la fenêtre occupe déjà tout l'écran.
 */

function enterFullscreen(wrap, video) {
  try {
    if (wrap?.requestFullscreen && document.fullscreenEnabled) {
      return wrap.requestFullscreen({ navigationUI: 'hide' }).catch(() => iosFullscreen(video));
    }
    if (wrap?.webkitRequestFullscreen && document.webkitFullscreenEnabled) {
      wrap.webkitRequestFullscreen();
      return;
    }
    iosFullscreen(video);
  } catch {
    /* plein écran refusé : repli sur l'affichage plein écran de la fenêtre */
  }
}

function iosFullscreen(video) {
  try {
    if (video?.webkitEnterFullscreen && video.readyState >= 1) video.webkitEnterFullscreen();
  } catch {
    /* ignoré */
  }
}

function exitFullscreen(video) {
  try {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (document.webkitFullscreenElement) document.webkitExitFullscreen?.();
    else if (video?.webkitDisplayingFullscreen) video.webkitExitFullscreen?.();
  } catch {
    /* ignoré */
  }
}

export default function VideoSurprise({ surprise, onClose }) {
  const videoRef = useRef(null);
  const wrapRef = useRef(null);
  const [status, setStatus] = useState('loading'); // loading | playing | muted | blocked | ended | error
  const [attempt, setAttempt] = useState(0);
  const src = mediaUrl(surprise.video);
  const poster = mediaUrl(surprise.thumbnail);

  const startWithSound = useCallback(async ({ fullscreen = true } = {}) => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = false;
    try {
      await v.play();
      setStatus('playing');
      if (fullscreen) enterFullscreen(wrapRef.current, v);
      return;
    } catch (err) {
      if (err?.name !== 'NotAllowedError') {
        // Erreur de chargement : gérée par onError
        if (v.error) return;
      }
    }
    // Son refusé : on essaie en muet.
    try {
      v.muted = true;
      await v.play();
      setStatus('muted');
    } catch {
      v.muted = false;
      setStatus('blocked');
    }
  }, []);

  useEffect(() => {
    if (src) startWithSound();
    return () => exitFullscreen(videoRef.current);
  }, [src, attempt, startWithSound]);

  const onUserStart = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = false;
    v.play()
      .then(() => setStatus('playing'))
      .catch(() => setStatus('blocked'));
    enterFullscreen(wrapRef.current, v);
  };

  const replay = () => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    onUserStart();
  };

  if (!src) {
    return (
      <div className="surprise surprise--video">
        <Title>{surprise.title}</Title>
        <p className="video-error">Aucune vidéo n'est configurée pour ce jour.</p>
      </div>
    );
  }

  return (
    <div className="surprise surprise--video">
      <div className="video-wrap" ref={wrapRef}>
        {status !== 'error' && (
          <video
            key={attempt}
            ref={videoRef}
            src={src}
            poster={poster || undefined}
            controls
            playsInline
            preload="auto"
            onPlaying={() => setStatus((s) => (s === 'muted' && videoRef.current?.muted ? 'muted' : 'playing'))}
            onVolumeChange={() => {
              if (!videoRef.current?.muted) setStatus((s) => (s === 'muted' ? 'playing' : s));
            }}
            onEnded={() => {
              exitFullscreen(videoRef.current);
              setStatus('ended');
            }}
            onError={() => setStatus('error')}
          />
        )}

        {status === 'loading' && <div className="video-spinner" aria-label="Chargement de la vidéo" />}

        {status === 'muted' && (
          <button type="button" className="video-pill" onClick={onUserStart}>
            🔊 Activer le son
          </button>
        )}

        {status === 'blocked' && (
          <button type="button" className="video-overlay video-overlay--play" onClick={onUserStart}>
            <span className="video-overlay__icon" aria-hidden="true">▶</span>
            <span>Lancer la vidéo</span>
          </button>
        )}

        {status === 'ended' && (
          <div className="video-overlay">
            <p className="romantic video-overlay__text">Fin du souvenir ♡</p>
            <div className="video-overlay__actions">
              <button type="button" className="btn btn--gold" onClick={replay}>
                ↻ Revoir la vidéo
              </button>
              <button type="button" className="btn btn--ghost" onClick={onClose}>
                Retour au calendrier
              </button>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="video-overlay">
            <p className="video-overlay__text">Oups… la vidéo n'a pas pu être chargée.</p>
            <div className="video-overlay__actions">
              <button
                type="button"
                className="btn btn--gold"
                onClick={() => {
                  setStatus('loading');
                  setAttempt((a) => a + 1);
                }}
              >
                Réessayer
              </button>
              <button type="button" className="btn btn--ghost" onClick={onClose}>
                Retour au calendrier
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="video-caption">
        <Title>{surprise.title}</Title>
        {surprise.message && (
          <div className="surprise__message romantic">
            <Paragraphs text={surprise.message} />
          </div>
        )}
      </div>
    </div>
  );
}
