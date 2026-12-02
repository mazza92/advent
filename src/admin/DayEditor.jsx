import { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { rowToSurprise, signPaths, mediaPaths } from '../lib/surprises';
import SurpriseModal from '../components/SurpriseModal';
import { compressImage, extOf, formatSize, makePath, removeFiles, uploadFile, videoThumbnail } from './media';

const TYPES = [
  { id: 'video', icon: '🎬', label: 'Vidéo' },
  { id: 'candy', icon: '🍬', label: 'Gourmandise' },
  { id: 'physical_gift', icon: '🎁', label: 'Cadeau' },
  { id: 'digital', icon: '💌', label: 'Numérique' },
];

const EMOJIS = {
  candy: ['🍬', '🍫', '🍭', '🍪', '🧁', '🍩', '🍰', '☕'],
  physical_gift: ['🎁', '🎀', '🧣', '💍', '🕯️', '🌸', '📚', '🧸', '🎄'],
  digital: ['💌', '❤️', '🎶', '🌙', '✨', '📸', '🍽️', '🎟️'],
};

const VIDEO_WARN_BYTES = 300 * 1024 * 1024;

const EMPTY = {
  type: 'digital',
  mode: 'direct',
  title: '',
  message: '',
  hint: '',
  hint_title: '',
  emoji: '',
  signature: '',
  letter: '',
  link: '',
  link_label: '',
  clue: '',
  video: null,
  thumbnail: null,
  images: [],
};

const TEXT_FIELDS = ['title', 'message', 'hint', 'hint_title', 'emoji', 'signature', 'letter', 'link', 'link_label', 'clue'];

function rowToForm(row) {
  if (!row) return { ...EMPTY };
  const f = { ...EMPTY };
  for (const k of Object.keys(EMPTY)) if (row[k] !== null && row[k] !== undefined) f[k] = row[k];
  f.images = Array.isArray(row.images) ? row.images : [];
  return f;
}

function formToRow(day, f) {
  const row = { day, type: f.type, mode: f.mode, video: null, thumbnail: null, images: [] };
  for (const k of TEXT_FIELDS) row[k] = f[k]?.trim() ? f[k].trim() : null;
  if (f.type === 'video') {
    row.video = f.video;
    row.thumbnail = f.thumbnail;
  }
  if (f.type === 'digital') row.images = f.images;
  if (f.type === 'physical_gift') row.images = f.images.slice(0, 1);
  if (f.mode !== 'hint') {
    row.hint = null;
    row.hint_title = null;
  }
  if (f.type !== 'digital') {
    row.letter = null;
    row.link = null;
    row.link_label = null;
  }
  if (f.type !== 'physical_gift') row.clue = null;
  if (f.type === 'video') row.emoji = null;
  row.updated_at = new Date().toISOString();
  return row;
}

function Field({ label, hint, children }) {
  return (
    <label className="adm-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export default function DayEditor({ day, row, serverDay, onSaved }) {
  const [form, setForm] = useState(() => rowToForm(row));
  const [urls, setUrls] = useState({});
  const [removed, setRemoved] = useState([]);
  const [uploads, setUploads] = useState({}); // id -> { label, progress }
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [preview, setPreview] = useState(false);
  const videoInput = useRef(null);
  const imageInput = useRef(null);
  const visible = serverDay !== null && day <= serverDay;
  const uploading = Object.keys(uploads).length > 0;

  // URL signées pour afficher les médias déjà enregistrés.
  useEffect(() => {
    if (!row) return;
    signPaths(mediaPaths(row))
      .then((map) => setUrls((u) => ({ ...map, ...u })))
      .catch(() => {});
  }, [row]);

  // Prévenir avant de quitter avec des modifications non enregistrées.
  useEffect(() => {
    if (!dirty) return undefined;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const set = (patch) => {
    setForm((f) => ({ ...f, ...patch }));
    setDirty(true);
    setMsg(null);
  };

  const track = (id, label, progress) =>
    setUploads((u) => {
      const next = { ...u };
      if (progress === null) delete next[id];
      else next[id] = { label, progress };
      return next;
    });

  const markRemoved = (...paths) => setRemoved((r) => [...r, ...paths.filter(Boolean)]);

  // --- Vidéo ---
  const onVideoPicked = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > VIDEO_WARN_BYTES) {
      setMsg({
        type: 'warn',
        text: `Vidéo de ${formatSize(file.size)} : c'est très lourd, elle mettra du temps à charger chez elle. Si possible, raccourcis-la dans Photos (Modifier → couper).`,
      });
    }
    const id = `video-${Date.now()}`;
    try {
      track(id, `Vidéo (${formatSize(file.size)})`, 0);
      const path = makePath(day, 'video', extOf(file, 'mp4'));
      await uploadFile(path, file, file.type || 'video/mp4', (p) => track(id, `Vidéo (${formatSize(file.size)})`, p));
      const localUrl = URL.createObjectURL(file);
      let thumbPath = null;
      const thumb = await videoThumbnail(file);
      if (thumb) {
        thumbPath = makePath(day, 'thumb', 'jpg');
        await uploadFile(thumbPath, thumb, 'image/jpeg').catch(() => (thumbPath = null));
        if (thumbPath) setUrls((u) => ({ ...u, [thumbPath]: URL.createObjectURL(thumb) }));
      }
      markRemoved(form.video, form.thumbnail);
      setUrls((u) => ({ ...u, [path]: localUrl }));
      set({ video: path, thumbnail: thumbPath });
      setMsg({ type: 'ok', text: 'Vidéo envoyée ✔ Pense à enregistrer.' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      track(id, '', null);
    }
  };

  // --- Photos ---
  const onImagesPicked = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    const single = form.type === 'physical_gift';
    const list = single ? files.slice(0, 1) : files;
    const added = [];
    for (const [i, file] of list.entries()) {
      const id = `img-${Date.now()}-${i}`;
      const label = `Photo ${i + 1}/${list.length}`;
      try {
        track(id, label, 0);
        const blob = await compressImage(file);
        const isJpeg = blob.type === 'image/jpeg';
        const path = makePath(day, 'photo', isJpeg ? 'jpg' : extOf(file, 'jpg'));
        await uploadFile(path, blob, blob.type || 'image/jpeg', (p) => track(id, label, p));
        setUrls((u) => ({ ...u, [path]: URL.createObjectURL(blob) }));
        added.push({ path, caption: '' });
      } catch (err) {
        setMsg({ type: 'error', text: `${label} : ${err.message}` });
      } finally {
        track(id, '', null);
      }
    }
    if (!added.length) return;
    if (single) {
      markRemoved(...form.images.map((im) => im.path));
      set({ images: added });
    } else {
      setForm((f) => ({ ...f, images: [...f.images, ...added] }));
      setDirty(true);
    }
  };

  const removeImage = (idx) => {
    markRemoved(form.images[idx]?.path);
    set({ images: form.images.filter((_, i) => i !== idx) });
  };
  const moveImage = (idx, dir) => {
    const imgs = [...form.images];
    const j = idx + dir;
    if (j < 0 || j >= imgs.length) return;
    [imgs[idx], imgs[j]] = [imgs[j], imgs[idx]];
    set({ images: imgs });
  };
  const setCaption = (idx, caption) => set({ images: form.images.map((im, i) => (i === idx ? { ...im, caption } : im)) });

  // --- Enregistrer / supprimer ---
  const save = async () => {
    if (form.type === 'video' && !form.video) {
      setMsg({ type: 'error', text: 'Ajoute une vidéo (ou change le type de surprise).' });
      return;
    }
    if (form.mode === 'hint' && !form.hint.trim()) {
      setMsg({ type: 'error', text: 'Écris le texte de l’indice (ou repasse en mode direct).' });
      return;
    }
    setSaving(true);
    const data = formToRow(day, form);
    const { error } = await supabase.from('advent_surprises').upsert(data);
    if (error) {
      setMsg({ type: 'error', text: `Enregistrement impossible : ${error.message}` });
    } else {
      // Médias retirés, ou devenus inutiles après un changement de type.
      const kept = new Set(mediaPaths(data));
      const orphans = [...removed, ...mediaPaths(rowToForm(row))].filter((p) => p && !kept.has(p));
      await removeFiles([...new Set(orphans)]);
      setRemoved([]);
      setDirty(false);
      setMsg({ type: 'ok', text: visible ? 'Enregistré ✔ Elle voit déjà cette version.' : 'Enregistré ✔' });
      onSaved();
    }
    setSaving(false);
  };

  const clearDay = async () => {
    if (!row) {
      setForm({ ...EMPTY });
      setDirty(false);
      return;
    }
    if (!window.confirm(`Supprimer la surprise du ${day} décembre et ses médias ?`)) return;
    setSaving(true);
    const { error } = await supabase.from('advent_surprises').delete().eq('day', day);
    if (error) setMsg({ type: 'error', text: error.message });
    else {
      await removeFiles([...mediaPaths(row), ...removed]);
      onSaved();
      window.location.hash = '#/admin';
    }
    setSaving(false);
  };

  const previewSurprise = useMemo(() => rowToSurprise(formToRow(day, form), urls), [day, form, urls]);
  const emojis = EMOJIS[form.type];

  return (
    <div className="adm-editor">
      <h1 className="adm-h1">
        {day} décembre
        <span className={`adm-badge ${visible ? 'adm-badge--live' : ''}`}>{visible ? 'Visible pour elle' : 'Programmé'}</span>
      </h1>

      <section className="adm-card">
        <h2>Type de surprise</h2>
        <div className="adm-types">
          {TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`adm-type ${form.type === t.id ? 'is-on' : ''}`}
              onClick={() => set({ type: t.id })}
            >
              <span>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </section>

      <section className="adm-card">
        <h2>Ouverture</h2>
        <div className="adm-seg">
          <button type="button" className={form.mode === 'direct' ? 'is-on' : ''} onClick={() => set({ mode: 'direct' })}>
            Directe
          </button>
          <button type="button" className={form.mode === 'hint' ? 'is-on' : ''} onClick={() => set({ mode: 'hint' })}>
            Avec un indice
          </button>
        </div>
        {form.mode === 'hint' && (
          <>
            <Field label="Indice" hint="Affiché d’abord, avec un bouton « Révéler ma surprise ».">
              <textarea rows={2} value={form.hint} onChange={(e) => set({ hint: e.target.value })} placeholder="Aujourd'hui, quelque chose de gourmand t'attend…" />
            </Field>
            <Field label="Titre de l’indice (facultatif)">
              <input value={form.hint_title} onChange={(e) => set({ hint_title: e.target.value })} placeholder="Un petit indice…" />
            </Field>
          </>
        )}
      </section>

      <section className="adm-card">
        <h2>Contenu</h2>

        {form.type === 'video' && (
          <div className="adm-media">
            {form.video ? (
              <video
                className="adm-media__video"
                src={urls[form.video]}
                poster={form.thumbnail ? urls[form.thumbnail] : undefined}
                controls
                playsInline
                preload="metadata"
              />
            ) : (
              <p className="adm-muted">Aucune vidéo pour l’instant.</p>
            )}
            <input ref={videoInput} type="file" accept="video/*" hidden onChange={onVideoPicked} />
            <button type="button" className="adm-btn adm-btn--soft" disabled={uploading} onClick={() => videoInput.current?.click()}>
              {form.video ? '🔁 Remplacer la vidéo' : '🎬 Choisir une vidéo dans ma pellicule'}
            </button>
            <small className="adm-muted">Astuce : passe par Safari plutôt que Chrome, et privilégie le Wi-Fi pour les grosses vidéos.</small>
          </div>
        )}

        {emojis && (
          <div className="adm-field">
            <span>Emoji</span>
            <div className="adm-emojis">
              {emojis.map((em) => (
                <button key={em} type="button" className={form.emoji === em ? 'is-on' : ''} onClick={() => set({ emoji: em })}>
                  {em}
                </button>
              ))}
              <input
                className="adm-emojis__custom"
                value={emojis.includes(form.emoji) ? '' : form.emoji}
                onChange={(e) => set({ emoji: e.target.value })}
                placeholder="autre"
                aria-label="Autre emoji"
              />
            </div>
          </div>
        )}

        <Field label="Titre">
          <input value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="Un joli souvenir ❤️" />
        </Field>
        <Field label="Message">
          <textarea rows={4} value={form.message} onChange={(e) => set({ message: e.target.value })} placeholder="Un petit mot pour elle…" />
        </Field>

        {(form.type === 'digital' || form.type === 'physical_gift') && (
          <div className="adm-field">
            <span>{form.type === 'digital' ? 'Photos' : 'Photo du cadeau (facultatif, remplace l’emoji)'}</span>
            {form.images.length > 0 && (
              <ul className="adm-photos">
                {form.images.map((im, i) => (
                  <li key={im.path}>
                    {urls[im.path] ? <img src={urls[im.path]} alt="" /> : <div className="adm-photos__ph" />}
                    <div className="adm-photos__side">
                      {form.type === 'digital' && (
                        <input value={im.caption || ''} onChange={(e) => setCaption(i, e.target.value)} placeholder="Légende (facultatif)" />
                      )}
                      <div className="adm-photos__actions">
                        {form.type === 'digital' && form.images.length > 1 && (
                          <>
                            <button type="button" onClick={() => moveImage(i, -1)} disabled={i === 0} aria-label="Monter">↑</button>
                            <button type="button" onClick={() => moveImage(i, 1)} disabled={i === form.images.length - 1} aria-label="Descendre">↓</button>
                          </>
                        )}
                        <button type="button" onClick={() => removeImage(i)} className="adm-danger-text">Retirer</button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <input ref={imageInput} type="file" accept="image/*" multiple={form.type === 'digital'} hidden onChange={onImagesPicked} />
            <button type="button" className="adm-btn adm-btn--soft" disabled={uploading} onClick={() => imageInput.current?.click()}>
              📷 {form.type === 'digital' ? 'Ajouter des photos' : form.images.length ? 'Changer la photo' : 'Ajouter une photo'}
            </button>
          </div>
        )}

        {form.type === 'physical_gift' && (
          <Field label="Indice affiché sous le message (facultatif)">
            <input value={form.clue} onChange={(e) => set({ clue: e.target.value })} placeholder="regarde dans la poche de ton manteau" />
          </Field>
        )}

        {form.type === 'digital' && (
          <>
            <Field label="Lettre (facultatif)" hint="Affichée sur un joli papier ligné.">
              <textarea rows={6} value={form.letter} onChange={(e) => set({ letter: e.target.value })} placeholder={'Mon amour,\n\n…'} />
            </Field>
            <Field label="Lien (facultatif)" hint="Playlist, chanson, réservation… s’ouvre dans un nouvel onglet.">
              <input type="url" inputMode="url" value={form.link} onChange={(e) => set({ link: e.target.value })} placeholder="https://…" />
            </Field>
            {form.link && (
              <Field label="Texte du bouton">
                <input value={form.link_label} onChange={(e) => set({ link_label: e.target.value })} placeholder="Écouter notre playlist" />
              </Field>
            )}
          </>
        )}

        <Field label="Signature (facultatif)">
          <input value={form.signature} onChange={(e) => set({ signature: e.target.value })} placeholder="— Moi ♡" />
        </Field>
      </section>

      {Object.entries(uploads).map(([id, u]) => (
        <div key={id} className="adm-progress">
          <span>Envoi : {u.label}</span>
          <div className="adm-progress__bar">
            <div style={{ width: `${Math.round(u.progress * 100)}%` }} />
          </div>
        </div>
      ))}

      {msg && <p className={`adm-msg adm-msg--${msg.type}`}>{msg.text}</p>}

      <button type="button" className="adm-link adm-danger-text adm-clear" onClick={clearDay} disabled={saving}>
        {row ? 'Supprimer cette surprise' : 'Tout effacer'}
      </button>

      <div className="adm-savebar">
        <button type="button" className="adm-btn adm-btn--ghost" onClick={() => setPreview(true)} disabled={uploading}>
          👀 Aperçu
        </button>
        <button type="button" className="adm-btn" onClick={save} disabled={saving || uploading || !dirty}>
          {saving ? 'Enregistrement…' : uploading ? 'Envoi en cours…' : dirty ? 'Enregistrer' : 'Enregistré ✔'}
        </button>
      </div>

      {preview && <SurpriseModal surprise={previewSurprise} onClose={() => setPreview(false)} />}
    </div>
  );
}
