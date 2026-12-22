const StudySession = require('../models/StudySession');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { isValidDateKey, todayKeyUTC } = require('../utils/dateKeys');
const { dailyAnalytics, weeklyAnalytics, subjectAnalytics } = require('../utils/analyticsCalc');

/**
 * "Today" depends on the student's time zone, so the browser sends its own local date
 * as ?today=YYYY-MM-DD. If it is omitted we fall back to the server's UTC date.
 */
function resolveToday(query) {
  if (query.today === undefined) return todayKeyUTC();
  if (!isValidDateKey(query.today)) throw new ApiError(400, 'today must be a valid date in YYYY-MM-DD format.');
  return query.today;
}

const loadSessions = (userId) => StudySession.find({ user: userId }).select('subject studyDate duration status').lean();

// GET /api/analytics/daily?today=YYYY-MM-DD&days=7
const getDaily = asyncHandler(async (req, res) => {
  const today = resolveToday(req.query);
  const days = req.query.days === undefined ? 7 : Number(req.query.days);
  if (!Number.isInteger(days) || days < 1 || days > 31) throw new ApiError(400, 'days must be a whole number between 1 and 31.');

  const sessions = await loadSessions(req.user._id);
  res.json({ success: true, data: dailyAnalytics(sessions, today, days) });
});

// GET /api/analytics/weekly?today=YYYY-MM-DD
const getWeekly = asyncHandler(async (req, res) => {
  const today = resolveToday(req.query);
  const sessions = await loadSessions(req.user._id);
  res.json({ success: true, data: weeklyAnalytics(sessions, today) });
});

// GET /api/analytics/subjects
const getSubjects = asyncHandler(async (req, res) => {
  const sessions = await loadSessions(req.user._id);
  res.json({ success: true, data: subjectAnalytics(sessions) });
});

module.exports = { getDaily, getWeekly, getSubjects };
