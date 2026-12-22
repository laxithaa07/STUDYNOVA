const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Each validator returns an object { field: 'message' }. An empty object means valid. */

export function validateLogin({ email, password }) {
  const errors = {};
  if (!EMAIL_RE.test((email || '').trim())) errors.email = 'Enter a valid email address.';
  if (!password) errors.password = 'Password is required.';
  return errors;
}

export function passwordProblem(password) {
  if (!password || password.length < 8) return 'Password must be at least 8 characters.';
  if (password.length > 72) return 'Password must be at most 72 characters.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Use at least one letter and one number.';
  return '';
}

export function validateRegister({ name, email, password, confirmPassword }) {
  const errors = {};
  const trimmed = (name || '').trim();
  if (trimmed.length < 2 || trimmed.length > 50) errors.name = 'Name must be 2 to 50 characters.';
  if (!EMAIL_RE.test((email || '').trim())) errors.email = 'Enter a valid email address.';
  const pw = passwordProblem(password);
  if (pw) errors.password = pw;
  if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.';
  return errors;
}

export function validateSessionForm({ subject, topic, studyDate, duration, reminderTime, notes }) {
  const errors = {};
  if (!(subject || '').trim()) errors.subject = 'Subject is required.';
  else if (subject.trim().length > 60) errors.subject = 'Keep the subject under 60 characters.';

  if (!(topic || '').trim()) errors.topic = 'Topic is required.';
  else if (topic.trim().length > 120) errors.topic = 'Keep the topic under 120 characters.';

  if (!studyDate) errors.studyDate = 'Choose a study date.';

  const minutes = Number(duration);
  if (duration === '' || duration === null || duration === undefined) errors.duration = 'Duration is required.';
  else if (!Number.isInteger(minutes) || minutes <= 0) errors.duration = 'Enter a whole number of minutes greater than 0.';
  else if (minutes > 1440) errors.duration = 'Duration cannot exceed 1440 minutes.';

  if (!TIME_RE.test(reminderTime || '')) errors.reminderTime = 'Choose a reminder time.';
  if ((notes || '').length > 500) errors.notes = 'Notes must be 500 characters or fewer.';
  return errors;
}
