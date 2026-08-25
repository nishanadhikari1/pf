// Seeds MongoDB with the canonical content from lib/seed-content.mjs.
//
//   npm run seed          (loads .env.local, then runs this)
//
// Idempotent: each collection holds a single document that gets replaced, so
// you can re-run it any time you edit lib/seed-content.mjs.

import { MongoClient } from "mongodb";
import { profile, skills, settings } from "../lib/seed-content.mjs";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "portfolio";

if (!uri) {
  console.error(
    "✗ MONGODB_URI is not set. Copy .env.example to .env.local and fill it in."
  );
  process.exit(1);
}

const client = new MongoClient(uri);

try {
  await client.connect();
  const db = client.db(dbName);

  await db.collection("profile").replaceOne({}, profile, { upsert: true });
  await db
    .collection("skills")
    .replaceOne({}, { groups: skills }, { upsert: true });
  await db.collection("settings").replaceOne({}, settings, { upsert: true });

  console.log(`✓ Seeded database "${dbName}": profile, skills, settings.`);
} catch (err) {
  console.error("✗ Seed failed:", err.message);
  process.exitCode = 1;
} finally {
  await client.close();
}
