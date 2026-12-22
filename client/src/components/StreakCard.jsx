import Icon from './Icon.jsx';

/** Current streak, best streak, this week's active days and a motivational message. */
export default function StreakCard({ streak, detailed = false }) {
  return (
    <section className={`card streak-card ${detailed ? 'is-detailed' : ''}`}>
      <div className="streak-head">
        <span className={`flame ${streak.current > 0 ? 'lit' : ''}`}>
          <Icon name="flame" size={detailed ? 34 : 28} />
        </span>
        <div>
          <p className="eyebrow">Learning streak</p>
          <p className="streak-number">
            {streak.current} <small>{streak.current === 1 ? 'day' : 'days'}</small>
          </p>
        </div>
        <div className="streak-best">
          <p className="eyebrow">Best</p>
          <p>
            {streak.best} {streak.best === 1 ? 'day' : 'days'}
          </p>
        </div>
      </div>

      <div className="week-dots" aria-label="Days with a completed session this week">
        {streak.week.map((d) => (
          <div key={d.key} className={`week-dot ${d.active ? 'active' : ''} ${d.isToday ? 'today' : ''} ${d.isFuture ? 'future' : ''}`}>
            <span className="dot">{d.active && <Icon name="check" size={14} strokeWidth={3} />}</span>
            <span className="dot-label">{d.label}</span>
          </div>
        ))}
      </div>

      <p className="streak-message">{streak.message}</p>

      {detailed && (
        <p className="streak-foot">
          Weekly consistency: <strong>{streak.weeklyConsistency}%</strong> ({streak.activeLast7} of the last 7 days)
        </p>
      )}
    </section>
  );
}
