import { request } from './api.js';

export const registerUser = (form) => request('/auth/register', { method: 'POST', body: form, auth: false });

export const loginUser = (form) => request('/auth/login', { method: 'POST', body: form, auth: false });

export const fetchCurrentUser = () => request('/auth/me');

export const updateUserProfile = (profile) => request('/auth/me', { method: 'PATCH', body: profile });
