/** Load the hub network into MongoDB. Safe to re-run — it upserts by hubId. */
import 'dotenv/config';
import mongoose from 'mongoose';

import { connectDB, isConnected } from './config/db.js';
import { hubs } from './data/hubs.js';
import Hub from './models/Hub.js';

await connectDB();

if (!isConnected()) {
  console.error('[seed] no database connection — set MONGODB_URI in server/.env first.');
  process.exit(1);
}

const result = await Hub.bulkWrite(
  hubs.map((hub) => ({
    updateOne: { filter: { hubId: hub.hubId }, update: { $set: hub }, upsert: true },
  })),
);

console.log(
  `[seed] ${result.upsertedCount} inserted, ${result.modifiedCount} updated, ${hubs.length} total.`,
);

await mongoose.disconnect();
