import { sessionStart, sessionEnd } from './dates.js';

export const REMINDER = {
  UPCOMING: 'UPCOMING',
  DUE_NOW: 'DUE NOW',
  OVERDUE: 'OVERDUE',
  COMPLETED: 'COMPLETED',
};

/**
 * Reminder status is calculated from the current date and time:
 *  - COMPLETED : the session is marked completed
 *  - UPCOMING  : the reminder time has not arrived yet
 *  - DUE NOW   : the reminder time has arrived and the session window (start + duration) is still open
 *  - OVERDUE   : the session window has passed and it is still pending
 */
export function getReminderStatus(session, now = new Date()) {
  if (session.status === 'Completed') return REMINDER.COMPLETED;
  if (now < sessionStart(session)) return REMINDER.UPCOMING;
  if (now < sessionEnd(session)) return REMINDER.DUE_NOW;
  return REMINDER.OVERDUE;
}

/** 95 minutes -> "1h 35m", 3000 -> "2 days" */
export function relativeSpan(ms) {
  const minutes = Math.max(0, Math.floor(ms / 60000));
  if (minutes < 1) return 'under a minute';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return minutes % 60 ? `${hours}h ${minutes % 60}m` : `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? '' : 's'}`;
}

/** A short, human label such as "Starts in 2h 15m" or "Missed 3 days ago". */
export function describeReminder(session, now = new Date()) {
  const status = getReminderStatus(session, now);
  const start = sessionStart(session);
  const end = sessionEnd(session);

  switch (status) {
    case REMINDER.COMPLETED:
      return { status, label: 'Completed' };
    case REMINDER.UPCOMING:
      return { status, label: `Starts in ${relativeSpan(start - now)}` };
    case REMINDER.DUE_NOW:
      return { status, label: `Started ${relativeSpan(now - start)} ago - ${relativeSpan(end - now)} left` };
    default:
      return { status, label: `Missed ${relativeSpan(now - end)} ago` };
  }
}

/** Sorts by date then reminder time (earliest first). */
export const bySchedule = (a, b) => {
  const da = String(a.studyDate).slice(0, 10);
  const db = String(b.studyDate).slice(0, 10);
  return da === db ? a.reminderTime.localeCompare(b.reminderTime) : da.localeCompare(db);
};
