import { Snail } from '../ui/Snail.jsx'

export function TrailChart({ title, points }) {
  if (!points.some((p) => p.v))
    return (
      <section>
        <h2>{title}</h2>
        <div className="empty">No data yet.</div>
      </section>
    )
  const max = Math.max(1, ...points.map((p) => p.v)),
    step = 280 / Math.max(1, points.length - 1)
  const xy = points.map((p, i) => [20 + i * step, 120 - (p.v / max) * 80]),
    line = xy.map((p) => p.join(',')).join(' ')
  const [x, y] = xy.at(-1)
  return (
    <section>
      <h2>{title}</h2>
      <svg
        className="cc-line"
        viewBox="0 0 340 145"
        role="img"
        aria-label={`${title}. ${points.map((p) => `${p.l}: ${p.text}`).join(', ')}`}
      >
        {[40, 80, 120].map((g) => (
          <line key={g} x1="12" x2="328" y1={g} y2={g} />
        ))}
        <polygon points={`20,120 ${line} ${x},120`} />
        <polyline points={line} />
        {xy.map(([a, b], i) => (
          <g key={i}>
            <circle cx={a} cy={b} r="4" />
            <text x={a} y="140" textAnchor="middle">
              {points[i].l}
            </text>
          </g>
        ))}
        <g transform={`translate(${x - 14} ${y - 32})`}>
          <Snail w={36} />
        </g>
      </svg>
      <ul className="legend">
        <li>
          <span style={{ background: '#3E9B5F' }} />
          {title}
        </li>
        <li>
          Latest: <strong>{points.at(-1).text}</strong>
        </li>
      </ul>
    </section>
  )
}
