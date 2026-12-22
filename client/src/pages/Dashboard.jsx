import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import ProgressRing from '../components/ProgressRing.jsx';
import StreakCard from '../components/StreakCard.jsx';
import SessionList from '../components/SessionList.jsx';
import Icon from '../components/Icon.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/States.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSessions } from '../context/SessionsContext.jsx';
import useNow from '../hooks/useNow.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { formatDuration, formatLongDate, greetingFor, sessionDateKey, toDateKey } from '../utils/dates.js';
import { getReminderStatus, REMINDER, bySchedule } from '../utils/reminders.js';
import { computeStreaks } from '../utils/streaks.js';
import { dayStats, overallStats } from '../utils/summary.js';

export default function Dashboard() {
  useDocumentTitle('Dashboard');
  const { user } = useAuth();
  const { sessions, loading, error, refresh } = useSessions();
  const now = useNow(30000); // reminder labels refresh every 30 seconds
  const today = toDateKey(now);

  const stats = useMemo(() => overallStats(sessions), [sessions]);
  const todayStats = useMemo(() => dayStats(sessions, today), [sessions, today]);
  const streak = useMemo(() => computeStreaks(sessions, today), [sessions, today]);

  const groups = useMemo(() => {
    const pending = sessions.filter((s) => s.status === 'Pending').map((s) => ({ s, status: getReminderStatus(s, now) }));
    const pick = (status) => pending.filter((p) => p.status === status).map((p) => p.s).sort(bySchedule);
    return {
      dueNow: pick(REMINDER.DUE_NOW),
      overdue: pick(REMINDER.OVERDUE),
      upcoming: pick(REMINDER.UPCOMING).slice(0, 5),
      today: sessions.filter((s) => sessionDateKey(s) === today).sort(bySchedule),
    };
  }, [sessions, now, today]);

  const firstName = (user?.name || 'there').split(' ')[0];
  const addButton = (
    <Link to="/sessions/new" className="btn btn-primary">
      <Icon name="plus" size={18} /> New session
    </Link>
  );

  if (loading && sessions.length === 0) return <LoadingState label="Loading your dashboard..." />;
  if (error && sessions.length === 0) return <ErrorState message={error} onRetry={refresh} />;

  const attention = groups.dueNow.length + groups.overdue.length;

  return (
    <div className="page">
      <PageHeader title={`${greetingFor(now)}, ${firstName}`} subtitle={formatLongDate(today)} actions={addButton} />

      {sessions.length === 0 ? (
        <section className="card">
          <EmptyState
            icon="sparkles"
            title="Your universe is empty - for now"
            text="Plan your first study session and your dashboard will come alive with reminders, progress and streaks."
            action={addButton}
          />
        </section>
      ) : (
        <>
          <section className="stat-grid" aria-label="Study overview">
            <StatCard icon="list" label="Total sessions" value={stats.total} tone="violet" />
            <StatCard icon="check" label="Completed" value={stats.completed} tone="green" />
            <StatCard icon="clock" label="Pending" value={stats.pending} tone="amber" />
            <StatCard icon="timer" label="Minutes studied" value={stats.minutesStudied} hint={formatDuration(stats.minutesStudied)} tone="cyan" />
          </section>

          <div className="grid-2">
            <section className="card today-card">
              <ProgressRing value={todayStats.percent} size={144} stroke={12} label={`${todayStats.percent}% of today's sessions completed`}>
                <strong className="ring-big">{todayStats.percent}%</strong>
                <span className="ring-small">today</span>
              </ProgressRing>
              <div className="today-info">
                <p className="eyebrow">Today's progress</p>
                {todayStats.total === 0 ? (
                  <p className="today-line">Nothing scheduled for today.</p>
                ) : (
                  <>
                    <p className="today-line">
                      <strong>{todayStats.completed}</strong> of <strong>{todayStats.total}</strong> sessions completed
                    </p>
                    <p className="muted">
                      {formatDuration(todayStats.minutesCompleted)} studied of {formatDuration(todayStats.minutesPlanned)} planned
                    </p>
                  </>
                )}
              </div>
            </section>
            <StreakCard streak={streak} />
          </div>

          <section className="card" aria-labelledby="reminder-title">
            <div className="card-head">
              <h2 id="reminder-title">
                <Icon name="bell" size={20} /> Reminder centre
              </h2>
              <span className="live">
                <i aria-hidden="true" /> Updates every 30s
              </span>
            </div>

            {attention === 0 ? (
              <EmptyState icon="check" title="All caught up" text="Nothing is due right now and nothing is overdue. Nice work." />
            ) : (
              <>
                {groups.dueNow.length > 0 && (
                  <div className="reminder-group">
                    <h3 className="group-title due">Due now ({groups.dueNow.length})</h3>
                    <SessionList sessions={groups.dueNow} now={now} showDate />
                  </div>
                )}
                {groups.overdue.length > 0 && (
                  <div className="reminder-group">
                    <h3 className="group-title overdue">Overdue ({groups.overdue.length})</h3>
                    <SessionList sessions={groups.overdue} now={now} showDate />
                  </div>
                )}
              </>
            )}
          </section>

          <div className="grid-2 wide-left">
            <section className="card" aria-labelledby="today-title">
              <div className="card-head">
                <h2 id="today-title">Today's sessions</h2>
                <Link to="/calendar" className="link-arrow">
                  Calendar <Icon name="arrow-right" size={14} />
                </Link>
              </div>
              <SessionList
                sessions={groups.today}
                now={now}
                empty={<EmptyState icon="calendar" title="A free day" text="No sessions today. Add one to keep your streak alive." action={addButton} />}
              />
            </section>

            <section className="card" aria-labelledby="upcoming-title">
              <div className="card-head">
                <h2 id="upcoming-title">Upcoming</h2>
                <Link to="/schedule" className="link-arrow">
                  All sessions <Icon name="arrow-right" size={14} />
                </Link>
              </div>
              <SessionList
                sessions={groups.upcoming}
                now={now}
                showDate
                empty={<EmptyState icon="clock" title="Nothing upcoming" text="Plan ahead by scheduling your next study session." />}
              />
            </section>
          </div>
        </>
      )}
    </div>
  );
}
