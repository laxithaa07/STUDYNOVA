import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import SessionList from '../components/SessionList.jsx';
import Icon from '../components/Icon.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/States.jsx';
import { useSessions } from '../context/SessionsContext.jsx';
import useNow from '../hooks/useNow.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { formatLongDate, sessionDateKey, toDateKey } from '../utils/dates.js';
import { getReminderStatus, REMINDER, bySchedule } from '../utils/reminders.js';

const FILTERS = [
  ['pending', 'Pending'],
  ['today', 'Today'],
  ['dueNow', 'Due now'],
  ['overdue', 'Overdue'],
  ['upcoming', 'Upcoming'],
  ['completed', 'Completed'],
  ['all', 'All'],
];

export default function Schedule() {
  useDocumentTitle('Schedule');
  const { sessions, loading, error, refresh } = useSessions();
  const now = useNow(30000);
  const today = toDateKey(now);
  const [params, setParams] = useSearchParams();

  const filter = FILTERS.some(([k]) => k === params.get('filter')) ? params.get('filter') : 'pending';
  const subject = params.get('subject') || '';

  const subjects = useMemo(() => [...new Set(sessions.map((s) => s.subject))].sort((a, b) => a.localeCompare(b)), [sessions]);

  const matchesFilter = (s, key) => {
    const status = getReminderStatus(s, now);
    switch (key) {
      case 'pending':
        return s.status === 'Pending';
      case 'today':
        return sessionDateKey(s) === today;
      case 'dueNow':
        return status === REMINDER.DUE_NOW;
      case 'overdue':
        return status === REMINDER.OVERDUE;
      case 'upcoming':
        return status === REMINDER.UPCOMING;
      case 'completed':
        return s.status === 'Completed';
      default:
        return true;
    }
  };

  const inSubject = useMemo(() => (subject ? sessions.filter((s) => s.subject.toLowerCase() === subject.toLowerCase()) : sessions), [sessions, subject]);
  const counts = useMemo(() => Object.fromEntries(FILTERS.map(([k]) => [k, inSubject.filter((s) => matchesFilter(s, k)).length])), [inSubject, now, today]); // eslint-disable-line react-hooks/exhaustive-deps

  const visible = useMemo(() => {
    const list = inSubject.filter((s) => matchesFilter(s, filter)).sort(bySchedule);
    return filter === 'completed' ? list.reverse() : list;
  }, [inSubject, filter, now, today]); // eslint-disable-line react-hooks/exhaustive-deps

  const grouped = useMemo(() => {
    const map = new Map();
    for (const s of visible) {
      const key = sessionDateKey(s);
      map.set(key, [...(map.get(key) || []), s]);
    }
    return [...map.entries()];
  }, [visible]);

  const update = (next) => {
    const merged = new URLSearchParams(params);
    Object.entries(next).forEach(([k, v]) => (v ? merged.set(k, v) : merged.delete(k)));
    setParams(merged, { replace: true });
  };

  if (loading && sessions.length === 0) return <LoadingState label="Loading your schedule..." />;
  if (error && sessions.length === 0) return <ErrorState message={error} onRetry={refresh} />;

  return (
    <div className="page">
      <PageHeader
        title="Study schedule"
        subtitle="Every session you have planned, sorted by date and time."
        actions={
          <Link to="/sessions/new" className="btn btn-primary">
            <Icon name="plus" size={18} /> New session
          </Link>
        }
      />

      <div className="toolbar">
        <div className="chips" role="tablist" aria-label="Filter sessions">
          {FILTERS.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={filter === key} className={`chip ${filter === key ? 'active' : ''}`} onClick={() => update({ filter: key === 'pending' ? '' : key })}>
              {label} <span>{counts[key]}</span>
            </button>
          ))}
        </div>
        {subjects.length > 0 && (
          <select className="select" value={subject} onChange={(e) => update({ subject: e.target.value })} aria-label="Filter by subject">
            <option value="">All subjects</option>
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}
      </div>

      {grouped.length === 0 ? (
        <section className="card">
          <EmptyState
            icon={sessions.length === 0 ? 'sparkles' : 'list'}
            title={sessions.length === 0 ? 'No study sessions yet' : 'No sessions match this filter'}
            text={sessions.length === 0 ? 'Create your first session to start building your plan.' : 'Try another filter or subject, or add a new session.'}
            action={
              <Link to="/sessions/new" className="btn btn-primary">
                <Icon name="plus" size={18} /> New session
              </Link>
            }
          />
        </section>
      ) : (
        grouped.map(([key, list]) => (
          <section className="day-group" key={key}>
            <h2 className="day-title">
              {formatLongDate(key)} {key === today && <span className="pill small">Today</span>}
            </h2>
            <SessionList sessions={list} now={now} />
          </section>
        ))
      )}
    </div>
  );
}
