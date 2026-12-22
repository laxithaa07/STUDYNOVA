const { config, getConfigProblems } = require('./config/env');

const problems = getConfigProblems();
if (problems.length) {
  console.error('\n✖ StudyNova cannot start because of configuration problems:\n');
  problems.forEach((p) => console.error(`  - ${p}`));
  console.error('\nFix server/.env (copy it from server/.env.example) and run again.\n');
  process.exit(1);
}

const mongoose = require('mongoose');
const { connectDB } = require('./config/db');
const app = require('./app');

async function start() {
  try {
    // The API only starts listening after MongoDB is really connected.
    await connectDB(config.mongoUri);
  } catch (err) {
    console.error(`\n✖ ${err.message}\n`);
    process.exit(1);
  }

  const server = app.listen(config.port, () => {
    console.log(`✔ StudyNova API running on http://localhost:${config.port}  (health: /api/health)`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') console.error(`\n✖ Port ${config.port} is already in use. Close the other program or change PORT in server/.env.\n`);
    else console.error('\n✖ Server error:', err.message);
    process.exit(1);
  });

  const shutdown = async () => {
    console.log('\nShutting down...');
    server.close();
    await mongoose.connection.close();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();
