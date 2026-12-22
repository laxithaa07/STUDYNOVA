import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeApiUrl } from '../src/utils/apiUrl.js';

test('normalizeApiUrl appends /api only when missing', () => {
  assert.equal(normalizeApiUrl('https://studynova-o673.onrender.com'), 'https://studynova-o673.onrender.com/api');
  assert.equal(normalizeApiUrl('https://studynova-o673.onrender.com/'), 'https://studynova-o673.onrender.com/api');
  assert.equal(normalizeApiUrl('https://studynova-o673.onrender.com/api'), 'https://studynova-o673.onrender.com/api');
  assert.equal(normalizeApiUrl(' https://x.onrender.com/api/ '), 'https://x.onrender.com/api');
  assert.equal(normalizeApiUrl('http://localhost:5000/api'), 'http://localhost:5000/api');
});
