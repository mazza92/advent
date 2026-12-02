// Petits blocs de texte partagés par les surprises. N'affiche rien si le champ est vide.

export function Paragraphs({ text, className = '' }) {
  if (!text) return null;
  return String(text)
    .split(/\n\s*\n/)
    .map((para, i) => (
      <p key={i} className={className}>
        {para.split('\n').map((line, j, arr) => (
          <span key={j}>
            {line}
            {j < arr.length - 1 && <br />}
          </span>
        ))}
      </p>
    ));
}

export function Title({ children }) {
  if (!children) return null;
  return (
    <h2 id="surprise-title" className="surprise__title">
      {children}
    </h2>
  );
}

export function Signature({ text }) {
  if (!text) return null;
  return <p className="surprise__signature romantic">{text}</p>;
}
