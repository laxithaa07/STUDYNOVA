import { request } from './api.js';
import { toDateKey } from '../utils/dates.js';

// The browser sends its own local date so "today" matches the student's time zone.
const withToday = (path, extra = '') => `${path}?today=${toDateKey()}${extra}`;

export const getDailyAnalytics = (days = 7) => request(withToday('/analytics/daily', `&days=${days}`));

export const getWeeklyAnalytics = () => request(withToday('/analytics/weekly'));

export const getSubjectAnalytics = () => request('/analytics/subjects');
