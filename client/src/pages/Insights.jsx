import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import StreakCard from '../components/StreakCard.jsx';
import Icon from '../components/Icon.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/States.jsx';
import { useSessions } from '../context/SessionsContext.jsx';
import useNow from '../hooks/useNow.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { computeInsights, recommendSlots } from '../utils/insights.js';
import { computeStreaks } from '../utils/streaks.js';
import { formatDuration, formatShortDate, formatTime, minutesToHHMM, toDateKey } from '../utils/dates.js';
import { subjectColor } from '../utils/colors.js';

export default function Insights() {
  useDocumentTitle('Insights');
  const { sessions, loading, error, refresh } = useSessions();
  const now = useNow(60000);
  const today = toDateKey(now);

  const streak = useMemo(() => computeStreaks(sessions, today), [sessions, today]);
  const insights = useMemo(() => computeInsights(sessions, today), [sessions, today, now]); // eslint-disable-line react-hooks/exhaustive-deps
  const slots = useMemo(() => recommendSlots(sessions, today, now), [sessions, today, now]);

  if (loading && sessions.length === 0) return <LoadingState label="Reading your study data..." />;
  if (error && sessions.length === 0) return <ErrorState message={error} onRetry={refresh} />;

  const cards = [
    {
      icon: 'target',
      label: 'Most productive subject',
      value: insights.mostProductiveSubject ? insights.mostProductiveSubject.subject : 'Not enough data',
      hint: insights.mostProductiveSubject ? `${formatDuration(insights.mostProductiveSubject.minutes)} completed across ${insights.mostProductiveSubject.sessions} session${insights.mostProductiveSubject.sessions === 1 ? '' : 's'}` : 'Complete a session to find out.',
      color: insights.mostProductiveSubject ? subjectColor(insights.mostProductiveSubject.subject) : undefined,
    },
    {
      icon: 'timer',
      label: 'Study time this week',
      value: formatDuration(insights.weeklyMinutes),
      hint: 'Completed sessions from Monday to Sunday.',
    },
    {
      icon: 'calendar',
      label: 'Most consistent study day',
      value: insights.mostConsistentDay ? insights.mostConsistentDay.weekday : 'Not enough data',
      hint: insights.mostConsistentDay ? `You studied on ${insights.mostConsistentDay.dates} different ${insights.mostConsistentDay.weekday}${insights.mostConsistentDay.dates === 1 ? '' : 's'}.` : 'Complete sessions on a few different days.',
    },
    {
      icon: 'clock',
      label: 'Pending sessions',
      value: insights.pendingCount,
      hint: insights.overdueCount > 0 ? `${insights.overdueCount} of them ${insights.overdueCount === 1 ? 'is' : 'are'} overdue.` : 'None of them are overdue.',
    },
  ];

  return (
    <div className="page">
      <PageHeader title="Productivity insights" subtitle="Observations computed from your own sessions with plain, transparent calculations." />

      {sessions.length === 0 ? (
        <section className="card">
          <EmptyState
            icon="sparkles"
            title="Insights appear as you study"
            text="Add and complete a few sessions and this page will show your streak, strongest subject and free study slots."
            action={
              <Link to="/sessions/new" className="btn btn-primary">
                <Icon name="plus" size={18} /> New session
              </Link>
            }
          />
        </section>
      ) : (
        <>
          <StreakCard streak={streak} detailed />

          <section className="insight-grid" aria-label="Insights">
            {cards.map((c) => (
              <article key={c.label} className="card insight" style={c.color ? { '--subject': c.color } : undefined}>
                <span className="stat-icon">
                  <Icon name={c.icon} size={20} />
                </span>
                <p className="eyebrow">{c.label}</p>
                <p className="insight-value">{c.value}</p>
                <p className="muted">{c.hint}</p>
              </article>
            ))}
          </section>

          <section className="card" aria-labelledby="slots-title">
            <div className="card-head">
              <h2 id="slots-title">Recommended study slots</h2>
            </div>
            <p className="muted slot-note">Free gaps of 45+ minutes between 8:00 AM and 9:00 PM over the next 3 days, found by checking the sessions you have already planned.</p>

            {slots.length === 0 ? (
              <EmptyState icon="calendar" title="No free slots found" text="Your next three days are fully booked. Impressive." />
            ) : (
              <ul className="slot-list">
                {slots.map((slot) => (
                  <li key={`${slot.date}-${slot.start}`} className="slot">
                    <div>
                      <strong>{formatShortDate(slot.date)}</strong>
                      <span>
                        {formatTime(minutesToHHMM(slot.start))} - {formatTime(minutesToHHMM(slot.end))} ({formatDuration(slot.gap)} free)
                      </span>
                    </div>
                    <Link className="btn btn-ghost btn-sm" to={`/sessions/new?date=${slot.date}&time=${minutesToHHMM(slot.start)}&duration=${slot.suggestedDuration}`}>
                      <Icon name="plus" size={14} /> Schedule here
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
