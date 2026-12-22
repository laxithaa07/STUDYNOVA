// A fixed set of twinkling stars (positions are static so the layout never jumps on re-render).
const STARS = [
  [8, 12, 2, 0], [18, 70, 1.5, 1.2], [26, 28, 2.5, 0.6], [35, 88, 1.5, 2], [44, 18, 2, 1.8], [52, 60, 1.5, 0.3],
  [61, 8, 2.5, 1], [68, 40, 1.5, 2.4], [75, 82, 2, 0.9], [83, 22, 2.5, 1.6], [90, 56, 1.5, 0.2], [95, 90, 2, 2.1],
  [13, 46, 1.5, 2.6], [48, 44, 1.5, 1.4], [72, 64, 1.5, 0.7], [30, 52, 2, 2.2],
];

export default function Constellation() {
  return (
    <div className="constellation" aria-hidden="true">
      {STARS.map(([x, y, size, delay], i) => (
        <span key={i} className="star" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `${delay}s` }} />
      ))}
    </div>
  );
}
