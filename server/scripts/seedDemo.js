/**
 * Creates (or refreshes) a DEMO account with realistic study sessions so you can
 * explore every screen right away.   Run:  npm run seed
 *
 *   Email:    demo@studynova.app
 *   Password: Demo@1234
 *
 * The data is inserted into YOUR MongoDB Atlas database; the dashboard then reads it
 * back through the normal API. Re-running this script resets the demo account's sessions.
 */
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { config, getConfigProblems } = require('../config/env');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const StudySession = require('../models/StudySession');
const { addDays, parseDateKey } = require('../utils/dateKeys');

const DEMO = { name: 'Demo Student', email: 'demo@studynova.app', password: 'Demo@1234' };

// [dayOffset from today, subject, topic, duration, "HH:MM", status]
const PLAN = [
  [-13, 'Data Structures', 'Linked lists', 60, '09:00', 'Completed'],
  [-12, 'Mathematics', 'Linear algebra: eigenvalues', 45, '18:00', 'Completed'],
  [-11, 'Machine Learning', 'Gradient descent', 60, '10:00', 'Completed'],
  [-9, 'Computer Networks', 'OSI model revision', 40, '17:30', 'Completed'],
  [-8, 'DBMS', 'Normalisation (1NF-BCNF)', 50, '19:00', 'Completed'],
  [-8, 'Data Structures', 'Stacks and queues', 30, '21:00', 'Completed'],
  [-6, 'Machine Learning', 'Bias and variance', 60, '09:30', 'Completed'],
  [-5, 'Mathematics', 'Probability basics', 45, '16:00', 'Completed'],
  [-5, 'Computer Networks', 'TCP handshake', 30, '20:00', 'Pending'],
  [-4, 'DBMS', 'SQL joins practice', 60, '10:00', 'Completed'],
  [-3, 'Data Structures', 'Binary trees', 75, '09:00', 'Completed'],
  [-3, 'Machine Learning', 'Decision trees', 45, '14:00', 'Completed'],
  [-2, 'Mathematics', 'Statistics: variance', 40, '18:30', 'Completed'],
  [-1, 'Computer Networks', 'Routing algorithms', 50, '17:00', 'Completed'],
  [-1, 'DBMS', 'Transactions and ACID', 45, '20:00', 'Completed'],
  [0, 'Data Structures', 'Graph traversal (BFS/DFS)', 60, '07:30', 'Completed'],
  [0, 'Machine Learning', 'Cross-validation', 45, '13:00', 'Pending'],
  [0, 'Mathematics', 'Revision: calculus', 30, '18:00', 'Pending'],
  [0, 'Computer Networks', 'Subnetting practice', 40, '21:00', 'Pending'],
  [1, 'DBMS', 'Indexing and B-trees', 60, '09:00', 'Pending'],
  [1, 'Data Structures', 'Heaps', 45, '16:00', 'Pending'],
  [2, 'Machine Learning', 'Regularisation', 60, '10:30', 'Pending'],
  [3, 'Mathematics', 'Discrete maths: graphs', 50, '17:00', 'Pending'],
  [4, 'Computer Networks', 'Application layer protocols', 45, '19:00', 'Pending'],
];

async function main() {
  if (config.nodeEnv === 'production') {
    console.error('Refusing to seed demo data when NODE_ENV=production.');
    process.exit(1);
  }
  const problems = getConfigProblems();
  if (problems.length) {
    problems.forEach((p) => console.error(`✖ ${p}`));
    process.exit(1);
  }

  await connectDB(config.mongoUri);

  let user = await User.findOne({ email: DEMO.email });
  if (!user) {
    user = await User.create({ name: DEMO.name, email: DEMO.email, password: await bcrypt.hash(DEMO.password, 12) });
  }
  await StudySession.deleteMany({ user: user._id });

  // Today according to this computer's local calendar.
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  const docs = PLAN.map(([offset, subject, topic, duration, reminderTime, status]) => ({
    subject,
    topic,
    duration,
    reminderTime,
    status,
    studyDate: parseDateKey(addDays(today, offset)),
    notes: '',
    user: user._id,
  }));
  await StudySession.insertMany(docs);

  console.log(`✔ Demo data ready: ${docs.length} study sessions`);
  console.log(`  Email:    ${DEMO.email}`);
  console.log(`  Password: ${DEMO.password}`);
  await mongoose.connection.close();
}

main().catch(async (err) => {
  console.error(`✖ ${err.message}`);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
