import { fallbackProjects } from "./seed-content.mjs";

// Curated copy is optional. A new project can win any slot without a code change.
const captions = {
  750927124: [
    "Volt Vision",
    "Volt Vision forecasts electricity demand. A ZenML pipeline connects model training to deployment, with MLflow tracking the experiments.",
  ],
  1129096667: [
    "Network intrusion detection",
    "Three detection methods inspect the same traffic. A FastAPI service combines signatures, behavioral rules and an XGBoost model in a live dashboard.",
  ],
  750930488: [
    "Neural network in C",
    "A handwritten digit becomes 784 pixel values. A neural network built in C learns to read them using backpropagation, without an external ML library.",
  ],
  821370847: [
    "Real-time chat",
    "A C++ server broadcasts messages across concurrent TCP connections. A GTK desktop client gives each participant a view of the conversation.",
  ],
  923977509: [
    "Sudoku solver",
    "Step through a backtracking algorithm as it places digits, catches conflicts and retraces its choices on a Sudoku board.",
  ],
};
captions[672569336] = captions[750930488];
export const defaults = fallbackProjects.map((p) => ({
  ...p,
  title: captions[p.id][0],
  description: captions[p.id][1],
}));

export function isPublic(repo) {
  return repo?.visibility === "public" && repo.private === false;
}

export function eligible(repo, excluded) {
  return (
    isPublic(repo) &&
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
  const known = fallbackProjects.find(
    (p) => p.id === (repo.id === 672569336 ? 750930488 : repo.id),
  );
  const custom =
    captions[repo.id] ||
    (repo.name.toLowerCase() === "eventflow" &&
    team &&
    /certificate distribution/i.test(readme)
      ? [
          "Eventflow",
          "From registration to check-in, Eventflow tracks attendance with QR codes and issues certificates through a role-based web app.",
        ]
      : null);
  const description =
    custom?.[1] || known?.description || repo.description || summarize(readme);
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
    /architecture|design|pipeline|algorithm|under the hood|how it works|implementation|backpropagation|concurrency|thread|training/i.test(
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
  const title =
    custom?.[0] ||
    repo.name.replace(/[-_]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  const summary =
    description.length <= 215
      ? description
      : description.slice(0, 210).replace(/\s+\S*$/, "") + "…";
  return {
    score,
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
        repo.id === 750927124 ||
        /(?:team members|created by .+ and |contributors:)/i.test(readme) ||
        known?.team ||
        false,
      category: tags[0] || repo.language || "Software",
      tags:
        repo.id === 750927124
          ? ["Python", "ZenML", "MLflow"]
          : (
              known?.tags || (tags.length ? tags : Object.keys(languages))
            ).slice(0, 4),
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
  const prior = [...previous, ...defaults];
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
    if (blocked.has(p.id) || chosen.has(p.id) || identities.has(identity))
      continue;
    identities.add(identity);
    chosen.set(p.id, p);
  }
  return [...chosen.values()].slice(0, 3);
}
