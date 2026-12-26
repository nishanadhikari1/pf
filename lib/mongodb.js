import { MongoClient } from "mongodb";

// Serverless-safe Mongo connection. On Vercel each warm lambda reuses the same
// client across invocations, and in dev the global cache survives HMR reloads —
// so we never open a fresh connection per request.

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "portfolio";

let cached = globalThis.__mongo;
if (!cached) cached = globalThis.__mongo = { promise: null };

export function isDbConfigured() {
  return Boolean(uri);
}

/**
 * Returns a connected `Db`, or `null` when `MONGODB_URI` is not set so callers
 * can fall back to the bundled seed content instead of crashing.
 */
export async function getDb() {
  if (!uri) return null;

  if (!cached.promise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 3500,
    });
    cached.promise = client.connect().catch((err) => {
      cached.promise = null; // let the next call retry a failed connect
      throw err;
    });
  }

  const client = await cached.promise;
  return client.db(dbName);
}
