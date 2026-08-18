import mongoose from 'mongoose';

let connected = false;

/** True once Mongo is reachable. Repositories fall back to memory when false. */
export const isConnected = () => connected;

/**
 * Connect if MONGODB_URI is set. A missing or unreachable database is not
 * fatal: the site is a public landing page and must still render, so we log
 * loudly and let the repositories serve the seed dataset from memory.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    console.warn('[db] MONGODB_URI not set — running with the in-memory dataset.');
    return false;
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    connected = true;
    console.log(`[db] connected to ${mongoose.connection.name}`);

    mongoose.connection.on('disconnected', () => {
      connected = false;
      console.warn('[db] disconnected — falling back to the in-memory dataset.');
    });
    mongoose.connection.on('connected', () => {
      connected = true;
    });

    return true;
  } catch (err) {
    connected = false;
    console.warn(`[db] connection failed (${err.message}) — using the in-memory dataset.`);
    return false;
  }
}
