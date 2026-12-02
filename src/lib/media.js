// Résout un chemin de média écrit dans surprises.json ("/surprises/videos/x.mp4")
// en tenant compte du sous-dossier GitHub Pages (https://pseudo.github.io/repo/).

export function mediaUrl(path) {
  if (!path || typeof path !== 'string') return null;
  if (/^(https?:)?\/\//i.test(path) || /^(data|blob):/.test(path)) return path;
  const base = import.meta.env.BASE_URL || '/';
  const clean = path.replace(/^\.?\//, '');
  return `${base.endsWith('/') ? base : base + '/'}${clean}`;
}

export function isExternal(url) {
  return /^(https?:)?\/\//i.test(url || '');
}
