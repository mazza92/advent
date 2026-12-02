import { mediaUrl } from '../lib/media';
import { Paragraphs, Signature, Title } from './Message';

export default function GiftSurprise({ surprise }) {
  const image = mediaUrl(surprise.image);
  return (
    <div className="surprise surprise--gift">
      {image ? (
        <img className="surprise__illustration" src={image} alt={surprise.imageAlt || ''} loading="lazy" />
      ) : (
        <div className="surprise__emoji surprise__emoji--pop" aria-hidden="true">
          {surprise.emoji || '🎁'}
        </div>
      )}
      <Title>{surprise.title || 'Un petit cadeau'}</Title>
      <div className="surprise__message romantic">
        <Paragraphs text={surprise.message} />
      </div>
      {surprise.clue && <p className="surprise__clue">Indice : {surprise.clue}</p>}
      <Signature text={surprise.signature} />
    </div>
  );
}
