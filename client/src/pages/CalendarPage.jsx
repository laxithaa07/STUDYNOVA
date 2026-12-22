import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import SessionList from '../components/SessionList.jsx';
import Icon from '../components/Icon.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/States.jsx';
import { useSessions } from '../context/SessionsContext.jsx';
import useNow from '../hooks/useNow.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { formatLongDate, formatMonthYear, keyToDate, monthGrid, sessionDateKey, toDateKey, WEEKDAYS_SHORT } from '../utils/dates.js';
import { bySchedule } from '../utils/reminders.js';
import { subjectColor } from '../utils/colors.js';

export default function CalendarPage() {
  useDocumentTitle('Calendar');
  const { sessions, loading, error, refresh } = useSessions();
  const now = useNow(30000);
  const today = toDateKey(now);

  const [cursor, setCursor] = useState(() => ({ year: now.getFullYear(), month: now.getMonth() }));
  const [selected, setSelected] = useState(today);

  const byDate = useMemo(() => {
    const map = new Map();
    for (const s of sessions) {
      const key = sessionDateKey(s);
      map.set(key, [...(map.get(key) || []), s]);
    }
    return map;
  }, [sessions]);

  const grid = useMemo(() => monthGrid(cursor.year, cursor.month), [cursor]);
  const selectedSessions = useMemo(() => (byDate.get(selected) || []).slice().sort(bySchedule), [byDate, selected]);

  const shiftMonth = (delta) =>
    setCursor(({ year, month }) => {
      const d = new Date(year, month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const goToday = () => {
    setCursor({ year: now.getFullYear(), month: now.getMonth() });
    setSelected(today);
  };

  const pick = (key) => {
    setSelected(key);
    const d = keyToDate(key);
    if (d.getMonth() !== cursor.month || d.getFullYear() !== cursor.year) setCursor({ year: d.getFullYear(), month: d.getMonth() });
  };

  if (loading && sessions.length === 0) return <LoadingState label="Loading your calendar..." />;
  if (error && sessions.length === 0) return <ErrorState message={error} onRetry={refresh} />;

  return (
    <div className="page">
      <PageHeader title="Study calendar" subtitle="Pick a day to see what is planned." />

      <div className="calendar-layout">
        <section className="card calendar" aria-label="Monthly calendar">
          <div className="cal-head">
            <h2>{formatMonthYear(cursor.year, cursor.month)}</h2>
            <div className="cal-nav">
              <button type="button" className="icon-btn" onClick={() => shiftMonth(-1)} aria-label="Previous month">
                <Icon name="chevron-left" />
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={goToday}>
                Today
              </button>
              <button type="button" className="icon-btn" onClick={() => shiftMonth(1)} aria-label="Next month">
                <Icon name="chevron-right" />
              </button>
            </div>
          </div>

          <div className="cal-weekdays" aria-hidden="true">
            {WEEKDAYS_SHORT.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          <div className="cal-grid">
            {grid.map((key) => {
              const list = byDate.get(key) || [];
              const inMonth = keyToDate(key).getMonth() === cursor.month;
              const done = list.filter((s) => s.status === 'Completed').length;
              return (
                <button
                  key={key}
                  type="button"
                  className={`cal-cell ${inMonth ? '' : 'muted'} ${key === today ? 'today' : ''} ${key === selected ? 'selected' : ''}`}
                  onClick={() => pick(key)}
                  aria-label={`${formatLongDate(key)}: ${list.length} session${list.length === 1 ? '' : 's'}${list.length ? `, ${done} completed` : ''}`}
                  aria-pressed={key === selected}
                >
                  <span className="cal-day">{keyToDate(key).getDate()}</span>
                  <span className="cal-dots">
                    {list.slice(0, 4).map((s) => (
                      <i key={s._id} className={s.status === 'Completed' ? 'done' : 'pending'} style={{ '--subject': subjectColor(s.subject) }} />
                    ))}
                    {list.length > 4 && <em>+{list.length - 4}</em>}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="cal-legend">
            <span>
              <i className="done" /> Completed
            </span>
            <span>
              <i className="pending" /> Pending
            </span>
          </div>
        </section>

        <section className="card day-panel" aria-live="polite">
          <div className="card-head">
            <div>
              <p className="eyebrow">Selected day</p>
              <h2>{formatLongDate(selected)}</h2>
            </div>
          </div>
          <SessionList
            sessions={selectedSessions}
            now={now}
            empty={<EmptyState icon="calendar" title="Nothing planned" text="This day is free. Add a study session to make use of it." />}
          />
          <Link to={`/sessions/new?date=${selected}&from=calendar`} className="btn btn-primary btn-block day-add">
            <Icon name="plus" size={18} /> Add session on this day
          </Link>
        </section>
      </div>
    </div>
  );
}
