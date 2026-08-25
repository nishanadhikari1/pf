// The data-access layer the whole site reads through. Content (profile, skills,
// settings) comes from MongoDB with the bundled seed content as a graceful
// fallback; projects and stats come live from GitHub. Server Components call
// these directly; the /api routes expose the same data over HTTP.

import { getDb } from "./mongodb";
import * as gh from "./github";
import {
  profile as seedProfile,
  skills as seedSkills,
  settings as seedSettings,
  fallbackProjects,
  fallbackStats,
} from "./seed-content.mjs";

function strip(doc) {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  return rest;
}

async function docFromDb(collection, fallback) {
  try {
    const db = await getDb();
    if (!db) return fallback;
    const doc = await db.collection(collection).findOne({});
    return doc ? strip(doc) : fallback;
  } catch {
    return fallback; // Atlas unreachable → serve bundled content
  }
}

export async function getProfile() {
  return docFromDb("profile", seedProfile);
}

export async function getSkills() {
  const doc = await docFromDb("skills", null);
  return doc?.groups ?? seedSkills;
}

export async function getSettings() {
  return docFromDb("settings", seedSettings);
}

export async function getProjects(settings) {
  const s = settings || (await getSettings());
  const username = s.githubUsername || seedSettings.githubUsername;
  try {
    const projects = await gh.getTopProjects(username, {
      count: s.projectCount ?? 5,
      exclude: s.excludeRepos ?? [],
    });
    return projects.length ? projects : fallbackProjects;
  } catch {
    return fallbackProjects;
  }
}

export async function getStats(settings) {
  const s = settings || (await getSettings());
  const username = s.githubUsername || seedSettings.githubUsername;
  try {
    return (await gh.getStats(username)) ?? fallbackStats;
  } catch {
    return fallbackStats;
  }
}

/** Everything the home page needs, fetched concurrently. */
export async function getSiteData() {
  const [profile, skills, settings] = await Promise.all([
    getProfile(),
    getSkills(),
    getSettings(),
  ]);

  const [projects, stats] = await Promise.all([
    getProjects(settings),
    getStats(settings),
  ]);

  return {
    profile,
    skills,
    projects,
    stats,
    sections: settings.sections ?? seedSettings.sections,
  };
}
