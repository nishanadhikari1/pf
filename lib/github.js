// Live GitHub data for the projects + stats sections. Every call is cached for
// an hour via Next's fetch cache, so a cold render costs a handful of requests
// and everything after is served from the ISR cache. Set GITHUB_TOKEN to lift
// the rate limit from 60/hr to 5000/hr.

const API = "https://api.github.com";
const REVALIDATE = 60 * 60; // 1 hour

function headers() {
  const h = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "portfolio-site",
  };
  if (process.env.GITHUB_TOKEN) {
    h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return h;
}

function ghFetch(path) {
  return fetch(`${API}${path}`, {
    headers: headers(),
    next: { revalidate: REVALIDATE },
  });
}

async function ghJson(path, fallback = null) {
  try {
    const res = await ghFetch(path);
    if (!res.ok) return fallback;
    return await res.json();
  } catch {
    return fallback;
  }
}

export async function getUser(username) {
  return ghJson(`/users/${username}`);
}

export async function listRepos(username) {
  const repos = await ghJson(
    `/users/${username}/repos?per_page=100&sort=pushed`,
    []
  );
  return Array.isArray(repos) ? repos : [];
}

/**
 * Number of commits authored by `author` in a repo — our proxy for "how much
 * work went into this". Reads the total from the paginated `Link` header so it
 * costs a single request per repo.
 */
async function commitCount(owner, repo, author) {
  try {
    const res = await ghFetch(
      `/repos/${owner}/${repo}/commits?author=${author}&per_page=1`
    );
    if (!res.ok) return 0;
    const link = res.headers.get("link");
    const match = link && link.match(/[?&]page=(\d+)>;\s*rel="last"/);
    if (match) return parseInt(match[1], 10);
    const data = await res.json();
    return Array.isArray(data) ? data.length : 0;
  } catch {
    return 0;
  }
}

async function getLanguages(owner, repo) {
  const langs = await ghJson(`/repos/${owner}/${repo}/languages`, {});
  return Object.keys(langs || {});
}

async function getReadmeText(owner, repo) {
  const data = await ghJson(`/repos/${owner}/${repo}/readme`);
  if (!data?.content) return "";
  try {
    return Buffer.from(data.content, data.encoding || "base64").toString(
      "utf8"
    );
  } catch {
    return "";
  }
}

function cleanInline(text) {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") // [label](url) -> label
    .replace(/[*_`>#]/g, "") // markdown emphasis / code / quote / heading marks
    .replace(/\s+/g, " ")
    .trim();
}

/** Pulls a human first heading + first prose paragraph out of a README. */
function parseReadme(md) {
  if (!md) return { heading: "", paragraph: "" };

  const lines = md.replace(/\r/g, "").split("\n");
  let heading = "";
  const paragraphs = [];
  let buffer = [];
  let inCode = false;

  const flush = () => {
    if (buffer.length) {
      paragraphs.push(buffer.join(" ").trim());
      buffer = [];
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith("```")) {
      inCode = !inCode;
      flush();
      continue;
    }
    if (inCode) continue;
    if (/^#{1,6}\s/.test(line)) {
      if (!heading) heading = cleanInline(line.replace(/^#{1,6}\s+/, ""));
      flush();
      continue;
    }
    if (!line) {
      flush();
      continue;
    }
    if (/^!?\[.*\)\s*$/.test(line)) continue; // badge / image-only line
    if (/^<.*>$/.test(line)) continue; // raw HTML line
    if (/^[-=*_]{3,}$/.test(line)) continue; // horizontal rule
    buffer.push(line);
  }
  flush();

  const paragraph =
    paragraphs.find((p) => p.split(" ").length >= 5) || paragraphs[0] || "";
  return { heading, paragraph: cleanInline(paragraph) };
}

function truncate(text, max) {
  if (!text) return text;
  const s = text.trim();
  if (s.length <= max) return s;
  return s.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

/** Shapes a raw repo (enriched with languages + README) into a project card. */
async function toProject(owner, repo) {
  const [languages, readme] = await Promise.all([
    getLanguages(owner, repo.name),
    getReadmeText(owner, repo.name),
  ]);

  const { heading, paragraph } = parseReadme(readme);
  const topics = Array.isArray(repo.topics) ? repo.topics : [];
  const primary = repo.language || languages[0] || "Code";

  const subtitle = repo.description
    ? repo.description
    : heading && heading.toLowerCase() !== repo.name.toLowerCase()
      ? heading
      : `${primary} project`;

  const description =
    paragraph || repo.description || `A ${primary} project by ${owner}.`;

  const tags = (topics.length ? topics : languages).slice(0, 6);

  return {
    name: repo.name,
    subtitle: truncate(subtitle, 90),
    category: primary,
    description: truncate(description, 340),
    tags: tags.length ? tags : [primary],
    href: repo.html_url, // link comes straight from GitHub — never stale
    stars: repo.stargazers_count ?? 0,
    updatedAt: repo.pushed_at,
  };
}

/**
 * Auto-picks the top `count` repos ranked by how much work went into them
 * (commits authored by the user), skipping `exclude`d names and forks the user
 * never committed to. Descriptions are derived from each repo's README.
 */
export async function getTopProjects(username, { count = 5, exclude = [] } = {}) {
  const repos = await listRepos(username);
  if (!repos.length) return [];

  const skip = new Set(
    [username, ...exclude].map((name) => name.toLowerCase())
  );
  const candidates = repos.filter(
    (r) => !r.archived && !skip.has(r.name.toLowerCase())
  );

  const scored = await Promise.all(
    candidates.map(async (repo) => ({
      repo,
      commits: await commitCount(username, repo.name, username),
    }))
  );

  const ranked = scored
    .filter((s) => s.commits > 0)
    .sort(
      (a, b) =>
        b.commits - a.commits ||
        (b.repo.stargazers_count ?? 0) - (a.repo.stargazers_count ?? 0) ||
        new Date(b.repo.pushed_at) - new Date(a.repo.pushed_at)
    )
    .slice(0, count);

  return Promise.all(ranked.map(({ repo }) => toProject(username, repo)));
}

/** The hero stat strip: live public-repo / follower counts and join year. */
export async function getStats(username) {
  const user = await getUser(username);
  if (!user) return null;
  return [
    { label: "Public Repos", value: String(user.public_repos ?? 0) },
    { label: "Followers", value: String(user.followers ?? 0) },
    {
      label: "On GitHub Since",
      value: String(new Date(user.created_at).getFullYear()),
    },
  ];
}
