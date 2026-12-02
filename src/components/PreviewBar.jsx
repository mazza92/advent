import { useState } from 'react';
import { TOTAL_DAYS } from '../lib/dates';

/**
 * Barre d'aperçu — UNIQUEMENT en développement local (npm run dev).
 * N'apparaît jamais sur le site publié et n'écrit rien dans la progression réelle.
 */
export default function PreviewBar({ preview }) {
  if (!preview) return null;
  const active = preview.day !== null;
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`preview ${active ? 'is-active' : ''} ${collapsed ? 'is-collapsed' : ''}`}
      aria-label="Mode aperçu (développement)"
    >
      <span className="preview__badge">🛠 Aperçu local{active && collapsed ? ' (actif)' : ''}</span>
      <label className="preview__field">
        <span>Jour simulé</span>
        <select
          value={active ? String(preview.day) : 'off'}
          onChange={(e) => preview.setDay(e.target.value === 'off' ? null : Number(e.target.value))}
        >
          <option value="off">Date réelle ({preview.realUnlocked} débloquée{preview.realUnlocked > 1 ? 's' : ''})</option>
          <option value={TOTAL_DAYS}>Toutes les portes (1 → 25)</option>
          {Array.from({ length: TOTAL_DAYS }, (_, i) => (
            <option key={i} value={i}>
              {i === 0 ? 'Avant le 1er décembre' : `${i} décembre`}
            </option>
          ))}
        </select>
      </label>
      {active && <span className="preview__note">Les ouvertures ne sont pas sauvegardées.</span>}
      <button
        type="button"
        className="preview__reset"
        onClick={() => {
          if (window.confirm('Effacer la progression réelle enregistrée dans CE navigateur ?')) preview.resetRealProgress();
        }}
      >
        Réinitialiser ma progression locale
      </button>
      <button
        type="button"
        className="preview__toggle"
        onClick={() => setCollapsed((c) => !c)}
        aria-label={collapsed ? 'Déplier la barre d’aperçu' : 'Replier la barre d’aperçu'}
      >
        {collapsed ? '▴' : '▾'}
      </button>
    </aside>
  );
}
