const mongoose = require('mongoose');

/** Turns raw driver errors into messages a beginner can act on. */
function explainConnectionError(err) {
  const msg = String((err && err.message) || err);

  if (/bad auth|authentication failed/i.test(msg)) {
    return 'MongoDB rejected the username or password in MONGO_URI. Check the database user in Atlas (Database Access) and URL-encode special characters in the password (for example "@" becomes "%40").';
  }
  if (/ENOTFOUND|querySrv|getaddrinfo/i.test(msg)) {
    return 'The MongoDB host in MONGO_URI could not be found. Re-copy the connection string from Atlas (Connect -> Drivers) and check your internet connection.';
  }
  if (/invalid scheme|invalid connection string|must be of the form/i.test(msg)) {
    return 'MONGO_URI is not a valid MongoDB connection string. It should look like mongodb+srv://user:password@cluster.mongodb.net/studynova';
  }
  if (/ReplicaSetNoPrimary|server selection|timed out|ECONNREFUSED|ETIMEDOUT/i.test(msg)) {
    return 'Could not reach MongoDB Atlas within 10 seconds. In Atlas open Network Access and add your current IP address (or 0.0.0.0/0 while learning), then try again.';
  }
  return `MongoDB connection failed: ${msg}`;
}

async function connectDB(uri) {
  mongoose.set('strictQuery', true);

  mongoose.connection.on('disconnected', () => console.warn('! MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => console.log('✔ MongoDB reconnected'));
  mongoose.connection.on('error', (err) => console.error('! MongoDB error:', err.message));

  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log(`✔ MongoDB connected: ${conn.connection.host} / ${conn.connection.name}`);
    return conn;
  } catch (err) {
    throw new Error(explainConnectionError(err));
  }
}

module.exports = { connectDB, explainConnectionError };
