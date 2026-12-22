const StudySession = require('../models/StudySession');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { validateSession, validateStatus, STATUSES } = require('../utils/validators');
const { parseDateKey } = require('../utils/dateKeys');
const { findOverlaps } = require('../utils/overlap');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Loads a session and makes sure it belongs to the logged-in user. */
async function loadOwnedSession(id, userId) {
  const session = await StudySession.findById(id);
  if (!session) throw new ApiError(404, 'Study session not found.');
  if (!session.user.equals(userId)) throw new ApiError(403, 'You do not have access to this study session.');
  return session;
}

/** Other sessions of the same user, on the same date, whose time range overlaps. */
async function overlapsFor(session) {
  const sameDay = await StudySession.find({
    user: session.user,
    studyDate: session.studyDate,
    _id: { $ne: session._id },
  })
    .select('subject topic reminderTime duration')
    .lean();
  return findOverlaps(sameDay, session);
}

// POST /api/sessions
const createSession = asyncHandler(async (req, res) => {
  const { errors, value } = validateSession(req.body);
  if (errors.length) throw new ApiError(400, 'Please fix the highlighted fields.', errors);

  const session = await StudySession.create({ ...value, user: req.user._id });
  const overlaps = await overlapsFor(session);

  res.status(201).json({ success: true, message: 'Study session created.', data: { session, overlaps } });
});

// GET /api/sessions?status=&subject=&date=&from=&to=
const getSessions = asyncHandler(async (req, res) => {
  const { status, subject, date, from, to } = req.query;
  const filter = { user: req.user._id };

  if (status !== undefined) {
    if (typeof status !== 'string' || !STATUSES.includes(status)) throw new ApiError(400, 'status must be Pending or Completed.');
    filter.status = status;
  }
  if (subject !== undefined) {
    if (typeof subject !== 'string' || !subject.trim()) throw new ApiError(400, 'subject must be a non-empty string.');
    filter.subject = new RegExp(`^${escapeRegex(subject.trim())}$`, 'i');
  }
  if (date !== undefined) {
    const d = parseDateKey(date);
    if (!d) throw new ApiError(400, 'date must be in YYYY-MM-DD format.');
    filter.studyDate = d;
  }
  if (from !== undefined || to !== undefined) {
    const range = {};
    if (from !== undefined) {
      const f = parseDateKey(from);
      if (!f) throw new ApiError(400, 'from must be in YYYY-MM-DD format.');
      range.$gte = f;
    }
    if (to !== undefined) {
      const t = parseDateKey(to);
      if (!t) throw new ApiError(400, 'to must be in YYYY-MM-DD format.');
      range.$lte = t;
    }
    if (!filter.studyDate) filter.studyDate = range;
  }

  const sessions = await StudySession.find(filter).sort({ studyDate: 1, reminderTime: 1 });
  res.json({ success: true, data: { sessions, count: sessions.length } });
});

// GET /api/sessions/:id
const getSession = asyncHandler(async (req, res) => {
  const session = await loadOwnedSession(req.params.id, req.user._id);
  res.json({ success: true, data: { session } });
});

// PUT /api/sessions/:id
const updateSession = asyncHandler(async (req, res) => {
  const session = await loadOwnedSession(req.params.id, req.user._id);

  const { errors, value } = validateSession(req.body);
  if (errors.length) throw new ApiError(400, 'Please fix the highlighted fields.', errors);

  session.set(value);
  await session.save();
  const overlaps = await overlapsFor(session);

  res.json({ success: true, message: 'Study session updated.', data: { session, overlaps } });
});

// DELETE /api/sessions/:id
const deleteSession = asyncHandler(async (req, res) => {
  const session = await loadOwnedSession(req.params.id, req.user._id);
  await session.deleteOne();
  res.json({ success: true, message: 'Study session deleted.', data: { id: req.params.id } });
});

// PATCH /api/sessions/:id/status
const updateStatus = asyncHandler(async (req, res) => {
  const session = await loadOwnedSession(req.params.id, req.user._id);

  const { errors, value } = validateStatus(req.body);
  if (errors.length) throw new ApiError(400, 'Please fix the highlighted fields.', errors);

  session.status = value.status;
  await session.save();

  res.json({
    success: true,
    message: value.status === 'Completed' ? 'Session marked as completed.' : 'Session moved back to pending.',
    data: { session },
  });
});

module.exports = { createSession, getSessions, getSession, updateSession, deleteSession, updateStatus };
