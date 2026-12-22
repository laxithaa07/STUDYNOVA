import { REMINDER } from '../utils/reminders.js';

const CLASS = {
  [REMINDER.UPCOMING]: 'badge-upcoming',
  [REMINDER.DUE_NOW]: 'badge-due',
  [REMINDER.OVERDUE]: 'badge-overdue',
  [REMINDER.COMPLETED]: 'badge-done',
};

export default function StatusBadge({ status }) {
  return (
    <span className={`badge ${CLASS[status]}`}>
      {status === REMINDER.DUE_NOW && <span className="badge-pulse" aria-hidden="true" />}
      {status}
    </span>
  );
}
