const { parseDateKey } = require('./dateKeys');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const STATUSES = ['Pending', 'Completed'];

const text = (v) => (typeof v === 'string' ? v.trim() : '');

function validateRegister(body = {}) {
  const errors = [];
  const name = text(body.name);
  const email = text(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

  if (name.length < 2 || name.length > 50) errors.push({ field: 'name', message: 'Name must be 2 to 50 characters.' });
  if (!EMAIL_RE.test(email) || email.length > 120) errors.push({ field: 'email', message: 'Enter a valid email address.' });

  if (password.length < 8) {
    errors.push({ field: 'password', message: 'Password must be at least 8 characters.' });
  } else if (password.length > 72) {
    errors.push({ field: 'password', message: 'Password must be at most 72 characters.' });
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.push({ field: 'password', message: 'Password must contain at least one letter and one number.' });
  }

  if (confirmPassword !== password) errors.push({ field: 'confirmPassword', message: 'Passwords do not match.' });

  return { errors, value: { name, email, password } };
}

function validateLogin(body = {}) {
  const errors = [];
  const email = text(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  if (!EMAIL_RE.test(email)) errors.push({ field: 'email', message: 'Enter a valid email address.' });
  if (!password) errors.push({ field: 'password', message: 'Password is required.' });
  return { errors, value: { email, password } };
}

function validateProfile(body = {}) {
  const errors = [];
  const name = text(body.name);
  const avatarUrl = text(body.avatarUrl);

  if (name.length < 2 || name.length > 50) errors.push({ field: 'name', message: 'Name must be 2 to 50 characters.' });
  if (avatarUrl.length > 500) errors.push({ field: 'avatarUrl', message: 'Profile image URL must be 500 characters or fewer.' });
  if (avatarUrl) {
    try {
      if (new URL(avatarUrl).protocol !== 'https:') throw new Error('Invalid protocol');
    } catch {
      errors.push({ field: 'avatarUrl', message: 'Enter a valid HTTPS image URL.' });
    }
  }

  return { errors, value: { name, avatarUrl } };
}

function validateSession(body = {}) {
  const errors = [];
  const subject = text(body.subject);
  const topic = text(body.topic);
  const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
  const reminderTime = text(body.reminderTime);
  const duration = typeof body.duration === 'number' || typeof body.duration === 'string' ? Number(body.duration) : NaN;
  const studyDate = parseDateKey(text(body.studyDate));

  if (!subject) errors.push({ field: 'subject', message: 'Subject is required.' });
  else if (subject.length > 60) errors.push({ field: 'subject', message: 'Subject must be 60 characters or fewer.' });

  if (!topic) errors.push({ field: 'topic', message: 'Topic is required.' });
  else if (topic.length > 120) errors.push({ field: 'topic', message: 'Topic must be 120 characters or fewer.' });

  if (!studyDate) errors.push({ field: 'studyDate', message: 'Choose a valid study date.' });
  else if (studyDate.getUTCFullYear() < 2000 || studyDate.getUTCFullYear() > 2100) {
    errors.push({ field: 'studyDate', message: 'Study date must be between the years 2000 and 2100.' });
  }

  if (!Number.isInteger(duration) || duration <= 0) {
    errors.push({ field: 'duration', message: 'Duration must be a whole number of minutes greater than 0.' });
  } else if (duration > 1440) {
    errors.push({ field: 'duration', message: 'Duration cannot be more than 1440 minutes (24 hours).' });
  }

  if (!TIME_RE.test(reminderTime)) errors.push({ field: 'reminderTime', message: 'Choose a reminder time (HH:MM).' });
  if (notes.length > 500) errors.push({ field: 'notes', message: 'Notes must be 500 characters or fewer.' });

  const value = { subject, topic, studyDate, duration, reminderTime, notes };

  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) errors.push({ field: 'status', message: 'Status must be Pending or Completed.' });
    else value.status = body.status;
  }

  return { errors, value };
}

function validateStatus(body = {}) {
  const errors = [];
  if (!STATUSES.includes(body.status)) errors.push({ field: 'status', message: 'Status must be Pending or Completed.' });
  return { errors, value: { status: body.status } };
}

module.exports = { EMAIL_RE, TIME_RE, STATUSES, validateRegister, validateLogin, validateProfile, validateSession, validateStatus };
