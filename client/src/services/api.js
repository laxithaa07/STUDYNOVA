import { normalizeApiUrl } from '../utils/apiUrl.js';

const API_URL = normalizeApiUrl(import.meta.env.VITE_API_URL || 'http://localhost:5000/api');
const TOKEN_KEY = 'studynova_token';

export const tokenStore = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      /* storage unavailable: the session just won't persist */
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
  },
};

/** Error thrown for every failed API call. status 0 means the server could not be reached. */
export class ApiError extends Error {
  constructor(message, status = 0, errors = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }

  /** { fieldName: 'message' } built from the server's validation errors. */
  get fieldErrors() {
    return Object.fromEntries((this.errors || []).map((e) => [e.field, e.message]));
  }
}

let unauthorizedHandler = null;
/** AuthContext registers a callback here so an expired token logs the user out everywhere. */
export const setUnauthorizedHandler = (fn) => {
  unauthorizedHandler = fn;
};

/**
 * Reusable fetch wrapper (async/await). Adds the JWT, parses JSON and throws ApiError on failure.
 */
export async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = tokenStore.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the StudyNova server. Make sure the backend is running and VITE_API_URL is correct.', 0);
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    /* non-JSON response */
  }

  if (!response.ok || (payload && payload.success === false)) {
    if (response.status === 401 && auth && unauthorizedHandler) unauthorizedHandler();
    throw new ApiError((payload && payload.message) || `Request failed (${response.status}).`, response.status, (payload && payload.errors) || []);
  }

  return payload;
}
