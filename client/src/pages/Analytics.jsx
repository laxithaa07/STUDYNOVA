import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import ProgressRing from '../components/ProgressRing.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import BarChart from '../components/BarChart.jsx';
import Donut from '../components/Donut.jsx';
import Icon from '../components/Icon.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/States.jsx';
import { useSessions } from '../context/SessionsContext.jsx';
import useApi from '../hooks/useApi.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { getDailyAnalytics, getSubjectAnalytics, getWeeklyAnalytics } from '../services/analyticsService.js';
import { subjectColor } from '../utils/colors.js';
import { formatDuration, formatShortDate } from '../utils/dates.js';

export default function Analytics() {
  useDocumentTitle('Analytics');
  const { version } = useSessions();
  const daily = useApi(() => getDailyAnalytics(14), [version]);
  const weekly = useApi(getWeeklyAnalytics, [version]);
  const subjects = useApi(getSubjectAnalytics, [version]);

  const firstError = daily.error || weekly.error || subjects.error;
  const ready = daily.data && weekly.data && subjects.data;

  if (firstError) {
    return (
      <div className="page">
        <PageHeader title="Study analytics" />
        <ErrorState
          message={firstError}
          onRetry={() => {
            daily.reload();
            weekly.reload();
            subjects.reload();
          }}
        />
      </div>
    );
  }
  if (!ready) return <LoadingState label="Crunching your study data..." />;

  const d = daily.data;
  const w = weekly.data;
  const s = subjects.data;
  const hasData = s.overall.total > 0;

  const minutesDelta = w.totals.completedMinutes - w.previousWeek.completedMinutes;
  const overall = s.overall;
  const completedShare = overall.total ? Math.round((overall.completed / overall.total) * 100) : 0;

  return (
    <div className="page">
      <PageHeader title="Study analytics" subtitle="Everything below is calculated from the sessions you have saved." />

      {!hasData ? (
        <section className="card">
          <EmptyState
            icon="chart"
            title="No data to analyse yet"
            text="Add a few study sessions and complete some of them. Your charts will fill in automatically."
            action={
              <Link to="/sessions/new" className="btn btn-primary">
                <Icon name="plus" size={18} /> New session
              </Link>
            }
          />
        </section>
      ) : (
        <>
          <section className="kpi-grid" aria-label="Key numbers">
            <div className="card kpi">
              <ProgressRing value={w.totals.productivityPercent} size={110} stroke={10} label={`Weekly productivity ${w.totals.productivityPercent}%`}>
                <strong className="ring-mid">{w.totals.productivityPercent}%</strong>
              </ProgressRing>
              <div>
                <p className="eyebrow">Weekly productivity</p>
                <p className="muted">
                  {w.totals.completed} of {w.totals.sessions} sessions completed this week
                </p>
              </div>
            </div>

            <div className="card kpi">
              <ProgressRing value={w.consistency.percent} size={110} stroke={10} label={`Study consistency ${w.consistency.percent}%`}>
                <strong className="ring-mid">{w.consistency.percent}%</strong>
              </ProgressRing>
              <div>
                <p className="eyebrow">Study consistency</p>
                <p className="muted">Studied on {w.consistency.activeDaysLast7} of the last 7 days</p>
              </div>
            </div>

            <div className="card kpi kpi-text">
              <p className="eyebrow">This week</p>
              <p className="kpi-number">{formatDuration(w.totals.completedMinutes)}</p>
              <p className={`delta ${minutesDelta >= 0 ? 'up' : 'down'}`}>
                <Icon name="trend" size={16} />
                {minutesDelta === 0 ? 'Same as last week' : `${minutesDelta > 0 ? '+' : '-'}${formatDuration(Math.abs(minutesDelta))} vs last week`}
              </p>
            </div>
          </section>

          <section className="card" aria-labelledby="daily-title">
            <div className="card-head">
              <h2 id="daily-title">Daily study minutes</h2>
              <span className="muted">Last 14 days - completed sessions</span>
            </div>
            <BarChart
              ariaLabel="Completed study minutes per day for the last 14 days"
              formatValue={(v) => `${v}m`}
              data={d.days.map((day) => ({ key: day.date, label: day.date.slice(8), value: day.completedMinutes, active: day.date === d.today.date }))}
            />
          </section>

          <div className="grid-2">
            <section className="card" aria-labelledby="weekly-title">
              <div className="card-head">
                <h2 id="weekly-title">Weekly activity</h2>
                <span className="muted">
                  {formatShortDate(w.weekStart)} - {formatShortDate(w.weekEnd)}
                </span>
              </div>
              <BarChart
                ariaLabel="Planned and completed minutes for each day of this week"
                formatValue={(v) => `${v}m`}
                data={w.days.map((day) => ({ key: day.date, label: day.weekday, value: day.completedMinutes, ghost: day.plannedMinutes, active: day.date === d.today.date }))}
              />
              <p className="chart-note">
                <i className="swatch solid" /> Completed <i className="swatch ghost" /> Planned
              </p>
            </section>

            <section className="card" aria-labelledby="trend-title">
              <div className="card-head">
                <h2 id="trend-title">4-week trend</h2>
                <span className="muted">Productivity per week</span>
              </div>
              <ul className="trend-list">
                {w.trend.map((t, i) => (
                  <li key={t.weekStart}>
                    <div className="row-between">
                      <span>{i === w.trend.length - 1 ? 'This week' : `Week of ${formatShortDate(t.weekStart)}`}</span>
                      <strong>
                        {t.productivityPercent}% <small>{formatDuration(t.completedMinutes)}</small>
                      </strong>
                    </div>
                    <ProgressBar value={t.productivityPercent} label={`Productivity week of ${t.weekStart}`} />
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="grid-2">
            <section className="card" aria-labelledby="subject-title">
              <div className="card-head">
                <h2 id="subject-title">Subject distribution</h2>
                <span className="muted">{s.basis === 'completed' ? 'Share of minutes studied' : 'Share of minutes planned'}</span>
              </div>
              <div className="distribution">
                <Donut
                  ariaLabel="Share of study time by subject"
                  segments={s.subjects.map((x) => ({ label: x.subject, value: s.basis === 'completed' ? x.completedMinutes : x.plannedMinutes, color: subjectColor(x.subject) }))}
                >
                  <strong className="ring-mid">{formatDuration(s.basis === 'completed' ? overall.completedMinutes : overall.plannedMinutes)}</strong>
                  <span className="ring-small">{s.basis === 'completed' ? 'studied' : 'planned'}</span>
                </Donut>
                <ul className="legend">
                  {s.subjects.map((x) => (
                    <li key={x.subject}>
                      <i style={{ background: subjectColor(x.subject) }} />
                      <span>{x.subject}</span>
                      <strong>{x.sharePercent}%</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="card" aria-labelledby="cvp-title">
              <div className="card-head">
                <h2 id="cvp-title">Completed vs pending</h2>
                <span className="muted">All sessions</span>
              </div>
              <div className="split-bar" role="img" aria-label={`${overall.completed} completed and ${overall.pending} pending sessions`}>
                <div className="split-done" style={{ width: `${completedShare}%` }} />
              </div>
              <div className="split-legend">
                <div>
                  <strong>{overall.completed}</strong>
                  <span>
                    <i className="swatch solid" /> Completed ({completedShare}%)
                  </span>
                </div>
                <div>
                  <strong>{overall.pending}</strong>
                  <span>
                    <i className="swatch ghost" /> Pending ({overall.total ? 100 - completedShare : 0}%)
                  </span>
                </div>
              </div>

              <h3 className="mini-title">Completion by subject</h3>
              <ul className="trend-list">
                {s.subjects.map((x) => (
                  <li key={x.subject}>
                    <div className="row-between">
                      <span>{x.subject}</span>
                      <strong>
                        {x.completedSessions}/{x.totalSessions}
                      </strong>
                    </div>
                    <ProgressBar value={x.completionPercent} color={subjectColor(x.subject)} label={`${x.subject} completion`} />
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
