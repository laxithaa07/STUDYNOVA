import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import StatusBadge from './StatusBadge.jsx';
import { describeReminder, REMINDER } from '../utils/reminders.js';
import { formatDuration, formatShortDate, formatTime, sessionDateKey } from '../utils/dates.js';
import { subjectColor } from '../utils/colors.js';

export default function SessionCard({ session, now, showDate = false, busy = false, onToggle, onDelete }) {
  const { status, label } = describeReminder(session, now);
  const done = status === REMINDER.COMPLETED;
  const color = subjectColor(session.subject);

  return (
    <article className={`session-card state-${status.toLowerCase().replace(' ', '-')}`} style={{ '--subject': color }}>
      <div className="session-time">
        <strong>{formatTime(session.reminderTime)}</strong>
        <span>{formatDuration(session.duration)}</span>
      </div>

      <div className="session-main">
        <div className="session-top">
          <span className="subject-chip">
            <i aria-hidden="true" />
            {session.subject}
          </span>
          <StatusBadge status={status} />
        </div>
        <h3 className={done ? 'is-done' : ''}>{session.topic}</h3>
        <p className="session-meta">
          {showDate && <span>{formatShortDate(sessionDateKey(session))} - </span>}
          {label}
        </p>
        {session.notes && <p className="session-notes">{session.notes}</p>}
      </div>

      <div className="session-actions">
        <button
          type="button"
          className={`icon-btn check-btn ${done ? 'is-on' : ''}`}
          onClick={() => onToggle(session)}
          disabled={busy}
          aria-label={done ? `Mark "${session.topic}" as pending` : `Mark "${session.topic}" as completed`}
          title={done ? 'Move back to pending' : 'Mark as completed'}
        >
          <Icon name="check" size={18} strokeWidth={2.4} />
        </button>
        {!done && (
          <Link className="icon-btn" to={`/focus?session=${session._id}`} aria-label={`Start focus mode for "${session.topic}"`} title="Start focus mode">
            <Icon name="timer" size={18} />
          </Link>
        )}
        <Link className="icon-btn" to={`/sessions/${session._id}/edit`} aria-label={`Edit "${session.topic}"`} title="Edit">
          <Icon name="edit" size={18} />
        </Link>
        <button type="button" className="icon-btn danger" onClick={() => onDelete(session)} aria-label={`Delete "${session.topic}"`} title="Delete">
          <Icon name="trash" size={18} />
        </button>
      </div>
    </article>
  );
}
