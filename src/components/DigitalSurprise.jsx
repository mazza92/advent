import { isExternal, mediaUrl } from '../lib/media';
import { Paragraphs, Signature, Title } from './Message';

function normalizeImages(surprise) {
  const list = [];
  if (surprise.image) list.push({ src: surprise.image, alt: surprise.imageAlt, caption: surprise.caption });
  if (Array.isArray(surprise.images)) {
    for (const img of surprise.images) {
      if (typeof img === 'string') list.push({ src: img });
      else if (img?.src) list.push(img);
    }
  }
  return list.map((img) => ({ ...img, src: mediaUrl(img.src) })).filter((img) => img.src);
}

function normalizeLinks(surprise) {
  const list = [];
  if (surprise.link) list.push({ url: surprise.link, label: surprise.linkLabel });
  if (Array.isArray(surprise.links)) {
    for (const l of surprise.links) {
      if (typeof l === 'string') list.push({ url: l });
      else if (l?.url) list.push(l);
    }
  }
  return list.map((l) => ({ ...l, href: isExternal(l.url) ? l.url : mediaUrl(l.url) }));
}

export default function DigitalSurprise({ surprise }) {
  const images = normalizeImages(surprise);
  const links = normalizeLinks(surprise);
  const embed = surprise.embed && /^https:\/\//i.test(surprise.embed) ? surprise.embed : null;

  return (
    <div className="surprise surprise--digital">
      {!images.length && !surprise.letter && (
        <div className="surprise__emoji surprise__emoji--float" aria-hidden="true">
          {surprise.emoji || '💌'}
        </div>
      )}
      <Title>{surprise.title}</Title>

      {images.length === 1 && (
        <figure className="photo">
          <img src={images[0].src} alt={images[0].alt || ''} loading="lazy" />
          {images[0].caption && <figcaption className="romantic">{images[0].caption}</figcaption>}
        </figure>
      )}

      {images.length > 1 && (
        <div className="gallery" tabIndex={0} aria-label="Galerie de photos">
          {images.map((img, i) => (
            <figure className="gallery__item" key={i}>
              <img src={img.src} alt={img.alt || ''} loading="lazy" />
              {img.caption && <figcaption className="romantic">{img.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}
      {images.length > 1 && <p className="gallery__hint">← Fais défiler les photos →</p>}

      {surprise.message && (
        <div className="surprise__message romantic">
          <Paragraphs text={surprise.message} />
        </div>
      )}

      {surprise.letter && (
        <div className="letter">
          <Paragraphs text={surprise.letter} />
        </div>
      )}

      {embed && (
        <div className="embed">
          <iframe
            src={embed}
            title={surprise.embedTitle || surprise.title || 'Contenu intégré'}
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      {links.length > 0 && (
        <div className="links">
          {links.map((l, i) => (
            <a key={i} className="btn btn--gold" href={l.href} target="_blank" rel="noopener noreferrer">
              {l.label || 'Découvrir ma surprise'} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      )}

      <Signature text={surprise.signature} />
    </div>
  );
}
