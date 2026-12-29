export function ChartCard({ title, bars, legend, wide, action, children }) {
  const max = Math.max(1, ...bars.map((b) => b.value)),
    named = bars.every((b) => b.label)
  const total = bars.reduce((n, b) => n + b.value, 0)
  const round = (v) => +v.toFixed(v < 10 ? 1 : 0)
  return (
    <section className={wide ? 'wide' : ''}>
      <div className="row">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
      {!total ? (
        <div className="empty">No data yet.</div>
      ) : named ? (
        <ul className="cc-rows">
          {bars
            .filter((b) => b.value)
            .sort((a, b) => b.value - a.value)
            .map((b, i) => (
              <li key={b.label} style={{ '--i': i }}>
                <div className="row">
                  <span>
                    <em style={{ background: b.color }} />
                    {b.label}
                  </span>
                  <strong>{b.text ?? b.value}</strong>
                </div>
                <div className="cc-track">
                  <i style={{ width: (b.value / max) * 100 + '%', background: b.color }} />
                </div>
              </li>
            ))}
        </ul>
      ) : (
        <>
          <div
            className="cc-plot"
            role="img"
            aria-label={`${title}. ${bars.map((b) => `${b.x}: ${b.text ?? b.value}`).join(', ')}`}
          >
            <div className="cc-grid">
              {[max, max / 2, 0].map((v) => (
                <span key={v}>
                  <small>{v >= 1000 ? round(v / 1000) + 'k' : round(v)}</small>
                </span>
              ))}
            </div>
            <div className="cc-cols">
              {bars.map((b, i) => (
                <div key={i} style={{ '--i': i }} title={`${b.x}: ${b.text ?? b.value}`}>
                  <i style={{ height: (b.value / max) * 100 + '%', background: b.color }} />
                </div>
              ))}
            </div>
          </div>
          <div className="cc-x">
            {bars.map((b, i) => (
              <small key={i}>{bars.length < 15 || i % 5 === 0 ? b.x : ''}</small>
            ))}
          </div>
          <ul className="legend">
            {legend.map((l) => (
              <li key={l.label}>
                <span style={{ background: l.color }} />
                {l.label}
                {l.value !== undefined && <strong>{l.value}</strong>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
