import { supabase, BUCKET, SUPABASE_URL, SUPABASE_KEY } from '../lib/supabase';

const pad = (n) => String(n).padStart(2, '0');
const rand = () => Math.random().toString(36).slice(2, 8);

export function makePath(day, kind, ext) {
  return `${pad(day)}/${kind}-${Date.now()}-${rand()}.${ext}`;
}

export function extOf(file, fallback) {
  const fromName = file.name?.split('.').pop()?.toLowerCase();
  if (fromName && fromName.length <= 5 && fromName !== file.name?.toLowerCase()) return fromName;
  const fromType = file.type?.split('/')[1];
  return fromType || fallback;
}

export function formatSize(bytes) {
  if (bytes > 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} Mo`;
  return `${Math.round(bytes / 1024)} Ko`;
}

/** Redimensionne une photo (max 2000 px) et la convertit en JPEG léger. */
export async function compressImage(file, maxSide = 2000, quality = 0.85) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(img, 0, 0, w, h);
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', quality));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file; // format non lisible par le navigateur : on envoie l'original
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Capture une image de la vidéo (vers 0,5 s) pour servir de miniature. Peut échouer silencieusement. */
export function videoThumbnail(file, timeoutMs = 6000) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    let done = false;
    const finish = (blob) => {
      if (done) return;
      done = true;
      URL.revokeObjectURL(url);
      resolve(blob || null);
    };
    const timer = setTimeout(() => finish(null), timeoutMs);
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = url;
    video.addEventListener('loadeddata', () => {
      video.currentTime = Math.min(0.5, (video.duration || 1) / 2);
    });
    video.addEventListener('seeked', () => {
      try {
        const scale = Math.min(1, 1080 / Math.max(video.videoWidth, video.videoHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(video.videoWidth * scale);
        canvas.height = Math.round(video.videoHeight * scale);
        canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((b) => {
          clearTimeout(timer);
          finish(b);
        }, 'image/jpeg', 0.8);
      } catch {
        finish(null);
      }
    });
    video.addEventListener('error', () => finish(null));
    video.load();
  });
}

/** Envoi avec barre de progression (XHR, car fetch ne donne pas la progression de l'envoi). */
export async function uploadFile(path, blob, contentType, onProgress) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('Session expirée, reconnecte-toi.');

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`);
    xhr.setRequestHeader('apikey', SUPABASE_KEY);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.setRequestHeader('Content-Type', contentType || blob.type || 'application/octet-stream');
    xhr.setRequestHeader('x-upsert', 'true');
    xhr.setRequestHeader('cache-control', 'max-age=31536000');
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total);
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve(path);
      let msg = `Erreur ${xhr.status}`;
      try {
        const body = JSON.parse(xhr.responseText);
        msg = body.message || body.error || msg;
      } catch {
        /* réponse non JSON */
      }
      if (xhr.status === 413 || /maximum allowed size|too large/i.test(msg)) {
        msg = 'Fichier trop lourd pour le stockage. Raccourcis la vidéo ou augmente la limite dans Supabase (voir le README).';
      }
      reject(new Error(msg));
    };
    xhr.onerror = () => reject(new Error('Connexion interrompue pendant l’envoi.'));
    xhr.send(blob);
  });
}

export async function removeFiles(paths) {
  const list = paths.filter(Boolean);
  if (!list.length) return;
  const { error } = await supabase.storage.from(BUCKET).remove(list);
  if (error) console.warn('[admin] suppression média', error);
}
