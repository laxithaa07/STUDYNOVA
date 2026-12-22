import { request } from './api.js';

export const listSessions = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return request(`/sessions${query ? `?${query}` : ''}`);
};

export const getSession = (id) => request(`/sessions/${id}`);

export const createSession = (data) => request('/sessions', { method: 'POST', body: data });

export const updateSession = (id, data) => request(`/sessions/${id}`, { method: 'PUT', body: data });

export const deleteSession = (id) => request(`/sessions/${id}`, { method: 'DELETE' });

export const setSessionStatus = (id, status) => request(`/sessions/${id}/status`, { method: 'PATCH', body: { status } });
