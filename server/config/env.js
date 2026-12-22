const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const PLACEHOLDER = /^YOUR_/i;

// Always allowed in addition to CLIENT_URL, so the hosted frontend works even if CLIENT_URL is missing or stale.
const DEPLOYED_CLIENT_URLS = ['https://studynova-jet-zeta.vercel.app', 'https://studynova-*-studynova2.vercel.app'];

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: (process.env.MONGO_URI || '').trim(),
  jwtSecret: (process.env.JWT_SECRET || '').trim(),
  jwtExpiresIn: '7d',
  clientUrls: [
    ...new Set(
      [...(process.env.CLIENT_URL || 'http://localhost:5173').split(','), ...DEPLOYED_CLIENT_URLS]
        .map((url) => url.trim().replace(/\/+$/, ''))
        .filter(Boolean)
    ),
  ],
};

/**
 * True when origin matches one of the allowed client URLs. An entry may use "*"
 * for a single subdomain label, e.g. "https://studynova-*-studynova2.vercel.app"
 * to allow Vercel preview deployments.
 */
function isAllowedClientOrigin(origin, allowed = config.clientUrls) {
  if (!origin) return false;
  const normalized = origin.replace(/\/+$/, '');
  return allowed.some((entry) => {
    if (!entry.includes('*')) return entry === normalized;
    const pattern = entry
      .split('*')
      .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
      .join('[a-z0-9-]+');
    return new RegExp(`^${pattern}$`, 'i').test(normalized);
  });
}

/**
 * Returns a list of human-readable problems with the environment.
 * An empty list means the server is safe to start.
 */
function getConfigProblems() {
  const problems = [];

  if (!config.mongoUri || PLACEHOLDER.test(config.mongoUri)) {
    problems.push(
      'MONGO_URI is not set. Open server/.env and paste your MongoDB Atlas connection string (see README, "MongoDB Atlas setup").'
    );
  } else if (!/^mongodb(\+srv)?:\/\//.test(config.mongoUri)) {
    problems.push('MONGO_URI must start with "mongodb://" or "mongodb+srv://".');
  }

  if (!config.jwtSecret || PLACEHOLDER.test(config.jwtSecret)) {
    problems.push('JWT_SECRET is not set. Put a long random string in server/.env.');
  } else if (config.jwtSecret.length < 16) {
    problems.push('JWT_SECRET is too short. Use at least 16 characters (32+ recommended).');
  }

  return problems;
}

module.exports = { config, getConfigProblems, isAllowedClientOrigin };
