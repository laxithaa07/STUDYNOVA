import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import Icon from '../components/Icon.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/States.jsx';
import { useSessions } from '../context/SessionsContext.jsx';
import useApi from '../hooks/useApi.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { getSubjectAnalytics } from '../services/analyticsService.js';
import { subjectColor } from '../utils/colors.js';
import { formatDuration } from '../utils/dates.js';

export default function Subjects() {
  useDocumentTitle('Subjects');
  const { version } = useSessions();
  const { data, loading, error, reload } = useApi(getSubjectAnalytics, [version]);

  if (loading && !data) return <LoadingState label="Loading subjects..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const subjects = data.subjects;

  return (
    <div className="page">
      <PageHeader
        title="Subjects"
        subtitle="Each subject has its own colour and statistics. A subject appears here as soon as you plan a session for it."
        actions={
          <Link to="/sessions/new" className="btn btn-primary">
            <Icon name="plus" size={18} /> New session
          </Link>
        }
      />

      {subjects.length === 0 ? (
        <section className="card">
          <EmptyState icon="book" title="No subjects yet" text="Create a study session and type a subject name. It will show up here with its own colour." />
        </section>
      ) : (
        <div className="subject-grid">
          {subjects.map((s) => {
            const color = subjectColor(s.subject);
            return (
              <article key={s.subject} className="card subject-card" style={{ '--subject': color }}>
                <div className="subject-head">
                  <span className="subject-dot" aria-hidden="true" />
                  <h3>{s.subject}</h3>
                </div>

                <div className="subject-numbers">
                  <div>
                    <strong>{s.totalSessions}</strong>
                    <span>sessions</span>
                  </div>
                  <div>
                    <strong>{s.completedSessions}</strong>
                    <span>completed</span>
                  </div>
                  <div>
                    <strong>{s.pendingSessions}</strong>
                    <span>pending</span>
                  </div>
                </div>

                <div className="subject-progress">
                  <div className="row-between">
                    <span>Completion</span>
                    <strong>{s.completionPercent}%</strong>
                  </div>
                  <ProgressBar value={s.completionPercent} color={color} label={`${s.subject} completion`} />
                </div>

                <p className="muted">
                  {formatDuration(s.completedMinutes)} studied of {formatDuration(s.plannedMinutes)} planned
                </p>

                <div className="subject-actions">
                  <Link to={`/schedule?subject=${encodeURIComponent(s.subject)}&filter=all`} className="btn btn-ghost btn-sm">
                    View sessions
                  </Link>
                  <Link to={`/sessions/new?subject=${encodeURIComponent(s.subject)}`} className="btn btn-ghost btn-sm">
                    <Icon name="plus" size={14} /> Add
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
