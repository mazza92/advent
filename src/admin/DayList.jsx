const TYPE_LABEL = {
  video: ['🎬', 'Vidéo'],
  candy: ['🍬', 'Gourmandise'],
  physical_gift: ['🎁', 'Cadeau'],
  digital: ['💌', 'Numérique'],
};

export default function DayList({ rows, serverDay }) {
  const byDay = new Map(rows.map((r) => [r.day, r]));
  const filled = rows.length;

  return (
    <>
      <div className="adm-summary">
        <strong>{filled}</strong> / 25 jours remplis
        {serverDay !== null && <span className="adm-muted"> · {serverDay} fenêtre{serverDay > 1 ? 's' : ''} déjà visible{serverDay > 1 ? 's' : ''} pour elle</span>}
      </div>
      <ul className="adm-days">
        {Array.from({ length: 25 }, (_, i) => {
          const day = i + 1;
          const row = byDay.get(day);
          const visible = serverDay !== null && day <= serverDay;
          const [icon, label] = row ? TYPE_LABEL[row.type] || TYPE_LABEL.digital : ['＋', 'À remplir'];
          return (
            <li key={day}>
              <a className={`adm-day ${row ? '' : 'adm-day--empty'}`} href={`#/admin/${day}`}>
                <span className="adm-day__num">{day}</span>
                <span className="adm-day__body">
                  <span className="adm-day__title">{row?.title || (row ? label : 'À remplir')}</span>
                  <span className="adm-day__meta">
                    {row ? `${icon} ${label}` : 'Toucher pour créer la surprise'}
                    {row?.mode === 'hint' && ' · indice'}
                    {row?.video && ' · vidéo ✓'}
                    {row?.images?.length ? ` · ${row.images.length} photo${row.images.length > 1 ? 's' : ''}` : ''}
                  </span>
                </span>
                <span className={`adm-badge ${visible ? 'adm-badge--live' : ''}`}>{visible ? 'Visible' : 'Programmé'}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}
