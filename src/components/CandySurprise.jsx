import { Paragraphs, Signature, Title } from './Message';

export default function CandySurprise({ surprise }) {
  return (
    <div className="surprise surprise--candy">
      <div className="surprise__emoji surprise__emoji--bounce" aria-hidden="true">
        {surprise.emoji || '🍬'}
      </div>
      <Title>{surprise.title || 'Petite gourmandise'}</Title>
      <div className="surprise__message romantic">
        <Paragraphs text={surprise.message} />
      </div>
      <Signature text={surprise.signature} />
    </div>
  );
}
