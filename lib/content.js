import { cache } from "react";
import { readCareer } from "./career.mjs";
import { defaults, portfolioProjects } from "./selection.mjs";

import { getDb } from "./mongodb";
import * as gh from "./github";
import {
  profile as seedProfile,
  skills as seedSkills,
  settings as seedSettings,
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

export const getProfile = cache(async function getProfile() {
  const stored = await docFromDb("profile", seedProfile);
  // Use the same editorial copy in the page, metadata and profile API even
  // when the database still contains the original portfolio biography.
  const { role, tagline, about, stack, focus } = seedProfile;
  return { ...stored, role, tagline, about, stack, focus };
});

export async function getSkills() {
  const doc = await docFromDb("skills", null);
  return doc?.groups ?? seedSkills;
}

export async function getSettings() {
  return docFromDb("settings", seedSettings);
}

// Store only the public, parsed result. Cold starts can reuse a complete
// snapshot across deployments even if one of the upstreams is down.
const memory = new Map();
async function snapshot(key, load) {
  let db,
    prior = memory.get(key);
  try {
    db = (await getDb())?.collection("portfolio_snapshots");
    const saved = await db?.findOne({ _id: key });
    if (saved && (!prior || saved.time > prior.time)) prior = saved;
  } catch {
    db = null;
  }
  if (prior && Date.now() - prior.time < 3600000) return prior.data;
  const data = await load(prior?.data);
  if (!data) return prior?.data;
  const updated = { time: Date.now(), data };
  memory.set(key, updated);
  if (db && process.env.PORTFOLIO_READ_ONLY !== "1") {
    await db
      .updateOne({ _id: key }, { $set: updated }, { upsert: true })
      .catch(() => {
        console.warn("Portfolio cache is only available in memory.");
      });
  }
  return data;
}

export async function getProjects(settings) {
  const s = settings || (await getSettings());
  const username = s.githubUsername || seedSettings.githubUsername;
  // Earlier database seeds excluded the API workspace as a scratch repo.
  const exclude = (s.excludeRepos || seedSettings.excludeRepos).filter(
    (name) => name.toLowerCase() !== "test-api",
  );
  const result = await snapshot(
    "work:software:" + username + ":" + exclude.join(","),
    async (prior) => {
      const next = await gh.refreshProjects(username, exclude, prior);
      if (!next.complete)
        console.warn("GitHub refresh incomplete. Retaining verified work.");
      return next;
    },
  );
  return portfolioProjects(result?.projects ?? defaults.slice(0, 3));
}

const initialEducation = [
  {
    title: "B.E. Computer Engineering",
    organization: "IOE Pulchowk Campus, Tribhuvan University",
    start: "2023",
    end: "Present",
  },
];

async function getCareer(url) {
  const result = await snapshot("career:" + url, async (prior) => {
    const fresh = await readCareer(url).catch(() => ({}));
    if (!fresh.education && !fresh.experience) return null;
    return { ...prior, ...fresh };
  });
  return {
    education: url === seedProfile.resumeUrl ? initialEducation : [],
    experience: [],
    ...result,
  };
}

export async function getPortfolio() {
  const profilePromise = getProfile();
  const [profile, projects, career] = await Promise.all([
    profilePromise,
    getProjects(),
    profilePromise.then((p) => getCareer(p.resumeUrl)),
  ]);
  const sections = [
    { id: "work", label: "Work" },
    ...(career.experience.length
      ? [{ id: "experience", label: "Experience" }]
      : []),
    ...(career.education.length
      ? [{ id: "education", label: "Education" }]
      : []),
    { id: "contact", label: "Contact" },
  ];
  return { profile, projects, career, sections };
}

export async function getStats() {
  const s = await getSettings();
  return (
    (await gh
      .getStats(s.githubUsername || seedSettings.githubUsername)
      .catch(() => null)) ?? fallbackStats
  );
}

// Maintain the aggregate API for existing clients, separate from the homepage.
export async function getSiteData() {
  const [site, skills, stats] = await Promise.all([
    getPortfolio(),
    getSkills(),
    getStats(),
  ]);
  return { ...site, skills, stats };
}
