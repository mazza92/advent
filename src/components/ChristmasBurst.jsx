import { useMemo } from 'react';

/** Pluie d'étoiles et de paillettes dorées pour le 25 décembre. */
export default function ChristmasBurst() {
  const sparks = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        angle: (i / 36) * 360 + Math.random() * 10,
        dist: 120 + Math.random() * 220,
        delay: Math.random() * 0.25,
        size: 6 + Math.random() * 10,
        char: i % 3 === 0 ? '★' : i % 3 === 1 ? '✦' : '•',
      })),
    [],
  );
  const stars = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: 0.4 + Math.random() * 3,
        dur: 4 + Math.random() * 4,
        size: 10 + Math.random() * 12,
      })),
    [],
  );

  return (
    <div className="burst" aria-hidden="true">
      {sparks.map((s) => (
        <span
          key={s.id}
          className="burst__spark"
          style={{
            '--angle': `${s.angle}deg`,
            '--dist': `${s.dist}px`,
            '--delay': `${s.delay}s`,
            fontSize: `${s.size}px`,
          }}
        >
          {s.char}
        </span>
      ))}
      {stars.map((s) => (
        <span
          key={`f${s.id}`}
          className="burst__fall"
          style={{ left: `${s.left}%`, '--delay': `${s.delay}s`, '--dur': `${s.dur}s`, fontSize: `${s.size}px` }}
        >
          ✦
        </span>
      ))}
    </div>
  );
}
