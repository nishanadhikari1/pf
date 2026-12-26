import {
  defaults,
  eligible,
  evaluate,
  isPublic,
  selectProjects,
} from "./selection.mjs";

async function request(path) {
  const url = "https://api.github.com" + path;
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-site",
  };
  if (process.env.GITHUB_TOKEN)
    headers.Authorization = "Bearer " + process.env.GITHUB_TOKEN;
  const res = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(6000),
    next: { revalidate: 3600 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("GitHub response " + res.status);
  return res.json();
}

async function search(kind, user, from, to, budget) {
  const isPR = kind === "issues";
  const query =
    "author:" +
    user +
    " is:public " +
    (isPR ? "is:pr is:merged merged:" : "author-date:") +
    from +
    ".." +
    to;
  const page = async (n) => {
    if (--budget.remaining < 0) throw new Error("Search budget reached");
    const result = await request(
      "/search/" +
        kind +
        "?q=" +
        encodeURIComponent(query) +
        "&per_page=100&page=" +
        n,
    );
    if (!result || result.incomplete_results)
      throw new Error("Incomplete GitHub search");
    return result;
  };
  const first = await page(1);
  if (first.total_count > 1000) {
    if (from === to) throw new Error("Search window too large");
    const mid =
      Math.floor((Date.parse(from) + Date.parse(to)) / 2 / 86400000) * 86400000;
    const day = (ms) => new Date(ms).toISOString().slice(0, 10);
    return [
      ...(await search(kind, user, from, day(mid), budget)),
      ...(await search(kind, user, day(mid + 86400000), to, budget)),
    ];
  }
  const results = [...first.items];
  for (let n = 2; n <= Math.ceil(first.total_count / 100); n++)
    results.push(...(await page(n)).items);
  return results;
}

async function owned(user) {
  const all = [];
  for (let n = 1; ; n++) {
    const page = await request(
      "/users/" + user + "/repos?per_page=100&page=" + n,
    );
    if (!Array.isArray(page)) throw new Error("Repository list unavailable");
    all.push(...page.filter(isPublic));
    if (page.length < 100) return all;
  }
}

async function discover(user) {
  const until = new Date().toISOString().slice(0, 10);
  const budget = { remaining: process.env.GITHUB_TOKEN ? 26 : 9 };
  const [repos, commits, merged] = await Promise.all([
    owned(user),
    search("commits", user, "2008-01-01", until, budget),
    search("issues", user, "2008-01-01", until, budget),
  ]);
  const evidence = new Map();
  function record(name, field) {
    const key = name.toLowerCase();
    const entry = evidence.get(key) || { commits: 0, merges: 0 };
    entry[field]++;
    evidence.set(key, entry);
  }
  for (const hit of commits) {
    if (
      !hit.repository.private &&
      hit.author?.login?.toLowerCase() === user &&
      !/^(merge |docs?:|chore:|typo|update readme)/i.test(hit.commit.message)
    )
      record(hit.repository.full_name, "commits");
  }
  for (const hit of merged) {
    if (
      hit.user?.login?.toLowerCase() === user &&
      !/^(docs?:|chore:|typo|update readme)/i.test(hit.title)
    )
      record(hit.repository_url.split("/").slice(-2).join("/"), "merges");
  }
  return { repos, evidence };
}

async function inspect(repo, user, evidence) {
  const base = "/repos/" + repo.full_name;
  const team = repo.owner.login.toLowerCase() !== user;
  const { commits, merges } = evidence || { commits: 0, merges: 0 };
  if (team && commits < 3 && !merges) return;
  const [readme, languages, tree, history] = await Promise.all([
    request(base + "/readme"),
    request(base + "/languages"),
    request(
      base +
        "/git/trees/" +
        encodeURIComponent(repo.default_branch) +
        "?recursive=1",
    ),
    !team && !commits
      ? request(base + "/commits?author=" + user + "&per_page=12")
      : null,
  ]);
  if (!tree || !languages || tree.truncated)
    throw new Error("Incomplete repository");
  return evaluate({
    repo,
    languages,
    files: tree.tree,
    team,
    merges,
    commits: commits || history?.length || 0,
    readme: Buffer.from(readme?.content || "", "base64").toString("utf8"),
  });
}

// Keep previously discovered collaborators in the candidate pool. Recheck
// visibility even when the search endpoint has failed or lost an older hit.
export async function refreshProjects(username, exclude, snapshot = {}) {
  const user = username.toLowerCase();
  const blocked = new Set(snapshot.blocked);
  const previous = snapshot.projects || [];
  const excluded = new Set([user, ...exclude.map((s) => s.toLowerCase())]);
  let complete = true;
  const { repos, evidence } = await discover(user).catch(() => {
    complete = false;
    return { repos: [], evidence: new Map() };
  });
  const known = new Map(repos.map((r) => [r.full_name.toLowerCase(), r]));
  const prior = new Map(
    [...defaults, ...previous].map((p) => [
      p.href.split("/").slice(-2).join("/").toLowerCase(),
      p.id,
    ]),
  );
  for (const [name, id] of prior) {
    if (excluded.has(name.split("/")[1])) blocked.add(id);
  }
  const names = [
    ...new Set([
      ...prior.keys(),
      ...evidence.keys(),
      ...(snapshot.candidates || []),
      ...known.keys(),
    ]),
  ];
  const rows = [],
    candidates = [],
    seen = new Set();
  // Limit fan-out on cold starts. A failed request is not a zero score.
  async function worker() {
    while (names.length) {
      const name = names.shift();
      if (!/^[\w.-]+\/[\w.-]+$/.test(name)) continue;
      try {
        const repo = known.get(name) || (await request("/repos/" + name));
        if (
          !repo ||
          !eligible(repo, excluded) ||
          (prior.has(name) && prior.get(name) !== repo.id)
        ) {
          if (prior.has(name)) blocked.add(prior.get(name));
          continue;
        }
        if (seen.has(repo.id)) continue;
        seen.add(repo.id);
        blocked.delete(repo.id);
        if (!known.has(name)) candidates.push(name);
        if (!complete) continue;
        const row = await inspect(repo, user, evidence.get(name));
        if (row) rows.push(row);
      } catch {
        complete = false;
      }
    }
  }
  await Promise.all(Array.from({ length: 5 }, worker));
  const projects = selectProjects(rows, previous, blocked, complete);
  return {
    projects,
    blocked: [...blocked],
    candidates: complete ? candidates : snapshot.candidates || [],
    complete,
  };
}

// Retained for existing API consumers only. No profile stats on the homepage.
export async function getStats(username) {
  const user = await request("/users/" + username);
  return (
    user && [
      { label: "Public Repos", value: String(user.public_repos) },
      { label: "Followers", value: String(user.followers) },
      {
        label: "On GitHub Since",
        value: String(new Date(user.created_at).getFullYear()),
      },
    ]
  );
}
