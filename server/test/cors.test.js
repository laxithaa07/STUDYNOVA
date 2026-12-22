const test = require('node:test');
const assert = require('node:assert/strict');
const { isAllowedClientOrigin, config } = require('../config/env');

test('deployed frontend origins are allowed by default', () => {
  assert.ok(isAllowedClientOrigin('https://studynova-jet-zeta.vercel.app'));
  assert.ok(isAllowedClientOrigin('https://studynova-qm9zte0cq-studynova2.vercel.app'));
  assert.ok(config.clientUrls.length > 0);
});

test('wildcard entries match exactly one subdomain label and nothing else', () => {
  const allowed = ['https://studynova-*-studynova2.vercel.app', 'http://localhost:5173'];
  assert.ok(isAllowedClientOrigin('http://localhost:5173/', allowed));
  assert.ok(!isAllowedClientOrigin('https://evil.com', allowed));
  assert.ok(!isAllowedClientOrigin('https://studynova-a.b-studynova2.vercel.app', allowed));
  assert.ok(!isAllowedClientOrigin('https://studynova-x-studynova2.vercel.app.evil.com', allowed));
  assert.ok(!isAllowedClientOrigin('https://studynova-jet-zeta.vercel.app', allowed));
  assert.ok(!isAllowedClientOrigin(undefined, allowed));
});
