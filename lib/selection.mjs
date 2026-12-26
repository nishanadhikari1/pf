import { fallbackProjects, routingProject } from "./seed-content.mjs";

export const defaults = fallbackProjects.map((p) => ({
  ...p,
  subtitle: p.title,
}));

// Exclude model-centric projects, including older snapshots and mirrored repos.
// A network monitor can use a model internally and still be a systems project.
function modelProject(project) {
  if (defaults.some((p) => p.id === project.id)) return false;
  const text = [
    project.name,
    project.title,
    project.description,
    ...(project.topics || []),
    ...(project.tags || []),
  ]
    .join(" ")
    .replace(/[-_]+/g, " ");
  return (
    project.language === "Jupyter Notebook" ||
    /\b(ann in c|volt ?vision|invoice data miner|machine learning|deep learning|neural (net|network)s?|backpropagation|model training|mlflow|mnist|llm|tensorflow|pytorch)\b/i.test(
      text,
    )
  );
}

export function portfolioProjects(projects) {
  const [first, ...rest] = projects;
  return first ? [first, routingProject, ...rest] : [routingProject];
}

export function isPublic(repo) {
  return repo?.visibility === "public" && repo.private === false;
}

export function eligible(repo, excluded) {
  return (
    isPublic(repo) &&
    !modelProject(repo) &&
    !repo.disabled &&
    !repo.archived &&
    !repo.fork &&
    repo.size > 0 &&
    !repo.is_template &&
    !excluded.has(repo.name.toLowerCase()) &&
    !/(^|[-_.])(practice|tutorial|scratch|starter|boilerplate|template|lab|homework)([-_.]|$)/i.test(
      repo.name,
    )
  );
}

function summarize(markdown) {
  return markdown
    .replace(/^\s*#+.*$|^\s*[-*|>].*$/gm, "")
    .replace(/<[^>]*>|!\[.*?\]\(.*?\)|\x60{3}[\s\S]*?\x60{3}/g, "")
    .replace(/\[([^\]]+)\]\(.*?\)/g, "$1")
    .replace(/[*_\x60]/g, "")
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .find(
      (p) =>
        p.length >= 40 &&
        !/https?:|^this is a (next|react)|^to get started/i.test(p),
    );
}

export function evaluate({
  repo,
  readme,
  files,
  languages,
  commits,
  merges,
  team,
}) {
  const paths = files.filter((f) => f.type === "blob").map((f) => f.path);
  const dirs = new Set(
    paths.filter((p) => p.includes("/")).map((p) => p.split("/")[0]),
  );
  const tags = Object.keys(languages).filter(
    (l) => !["HTML", "CSS", "Jupyter Notebook"].includes(l),
  );
  const known = defaults.find((p) => p.id === repo.id);
  const description =
    known?.description || repo.description || summarize(readme);
  if (modelProject({ ...repo, description })) return;
  if (
    !description ||
    (!commits && !merges) ||
    (team && commits < 3 && merges < 1)
  )
    return;
  const runnable =
    /(?:^|\n)\s*(?:[$>]\s*)?(?:make|npm|go run|yarn|pnpm|python3?|cargo|docker|pip|gcc|bun|cmake) /im.test(
      readme,
    );
  const tests = paths.some((p) =>
    /(?:^|\/)(?:tests?|__tests__|spec)\/|(?:_test|\.spec|\.test)\.\w+$|\/test_.*\.py$/.test(
      p,
    ),
  );
  const ci = paths.some((p) => /^\.github\/workflows\/.*\.ya?ml$/.test(p));
  const structure =
    /architecture|design|pipeline|algorithm|under the hood|how it works|implementation|concurrency|threads?|sockets?|database|routing/i.test(
      readme,
    );
  const demo =
    Boolean(repo.homepage) ||
    /!\[.*?\]\(|demo|screenshot|replay|example usage|sample output/i.test(
      readme,
    );
  // Bound every signal. A large commit history alone cannot beat a documented,
  // tested project with a small number of contributions.
  const score =
    16 * tests +
    6 * ci +
    12 * runnable +
    12 * structure +
    10 * demo +
    Math.min(12, Math.floor(readme.length / 200)) +
    Math.min(12, dirs.size * 2 + tags.length * 2) +
    Math.min(16, Math.round(Math.log2(1 + commits + 2 * merges) * 4));
  // Give the three selected public projects a head start. A future project
  // with stronger implementation and testing evidence can still outrank one.
  const preferred = { 1129096667: 82, 821370847: 80, 1290922329: 78 };
  const title =
    known?.title ||
    repo.name.replace(/[-_]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  const summary =
    description.length <= 215
      ? description
      : description.slice(0, 210).replace(/\s+\S*$/, "") + "…";
  return {
    score: Math.max(score, preferred[repo.id] || 0),
    updated: repo.pushed_at,
    project: {
      id: repo.id,
      name: repo.name,
      title,
      description: summary,
      subtitle: title,
      href: "https://github.com/" + repo.full_name,
      team:
        team ||
        /(?:team members|created by .+ and |contributors:)/i.test(readme) ||
        known?.team ||
        false,
      category: known?.category || tags[0] || repo.language || "Software",
      tags:
        known?.tags ||
        (tags.length ? tags : Object.keys(languages)).slice(0, 4),
      art: { branches: dirs.size, languages: Object.keys(languages).length },
    },
  };
}

export function selectProjects(
  rows,
  previous,
  blocked = new Set(),
  complete = true,
) {
  const prior = [
    ...previous.map((item) => defaults.find((p) => p.id === item.id) || item),
    ...defaults,
  ];
  const ranked = rows
    .filter(Boolean)
    .sort(
      (a, b) =>
        b.score - a.score ||
        Date.parse(b.updated) - Date.parse(a.updated) ||
        a.project.id - b.project.id,
    )
    .map((r) => r.project);
  const chosen = new Map(),
    identities = new Set();
  for (const p of complete ? [...ranked, ...prior] : [...prior, ...ranked]) {
    // Separately pushed copies may have different IDs and no GitHub fork link.
    const identity = p.name.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (
      modelProject(p) ||
      blocked.has(p.id) ||
      chosen.has(p.id) ||
      identities.has(identity)
    )
      continue;
    identities.add(identity);
    chosen.set(p.id, p);
  }
  return [...chosen.values()].slice(0, 3);
}
