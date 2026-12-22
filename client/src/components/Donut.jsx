/** CSS conic-gradient donut chart. segments: [{ label, value, color }] */
export default function Donut({ segments, size = 188, thickness = 26, children, ariaLabel }) {
  const total = segments.reduce((n, s) => n + s.value, 0);
  let acc = 0;
  const stops = segments
    .filter((s) => s.value > 0)
    .map((s) => {
      const from = (acc / total) * 100;
      acc += s.value;
      const to = (acc / total) * 100;
      return `${s.color} ${from}% ${to}%`;
    });

  const background = total > 0 ? `conic-gradient(${stops.join(', ')})` : 'rgba(167, 139, 250, 0.14)';
  const mask = `radial-gradient(farthest-side, transparent calc(100% - ${thickness}px), #000 calc(100% - ${thickness - 1}px))`;

  return (
    <div className="donut" style={{ width: size, height: size }} role="img" aria-label={ariaLabel}>
      <div className="donut-ring" style={{ background, WebkitMask: mask, mask }} />
      <div className="donut-center">{children}</div>
    </div>
  );
}
