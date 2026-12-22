export default function ProgressBar({ value = 0, color, label }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="pbar" role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="pbar-fill" style={{ width: `${clamped}%`, ...(color ? { background: color } : {}) }} />
    </div>
  );
}
