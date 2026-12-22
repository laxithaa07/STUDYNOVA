/**
 * CSS-only column chart.
 * data: [{ key, label, value, ghost?, active? }]
 *  - value : the solid bar (e.g. completed minutes)
 *  - ghost : an optional faint bar behind it (e.g. planned minutes)
 */
export default function BarChart({ data, formatValue = (v) => v, ariaLabel, height = 190 }) {
  const max = Math.max(1, ...data.map((d) => Math.max(d.value, d.ghost || 0)));

  return (
    <div className="bar-chart" role="img" aria-label={ariaLabel} style={{ '--chart-h': `${height}px` }}>
      {data.map((d) => (
        <div className={`bar-col ${d.active ? 'is-active' : ''}`} key={d.key}>
          <span className="bar-value">{d.value > 0 ? formatValue(d.value) : ''}</span>
          <div className="bar-track" title={`${d.label}: ${formatValue(d.value)}${d.ghost ? ` of ${formatValue(d.ghost)} planned` : ''}`}>
            {d.ghost > 0 && <div className="bar-ghost" style={{ height: `${(d.ghost / max) * 100}%` }} />}
            <div className="bar-fill" style={{ height: `${(d.value / max) * 100}%` }} />
          </div>
          <span className="bar-label">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
