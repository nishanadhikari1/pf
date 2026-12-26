import { test } from "node:test";
import assert from "node:assert/strict";
import { parseResume, readCareer } from "../lib/career.mjs";
import {
  eligible,
  evaluate,
  selectProjects,
  portfolioProjects,
  defaults,
} from "../lib/selection.mjs";
import { refreshProjects } from "../lib/github.js";

const education =
  "Education\nB.E. Computer Engineering | IOE Pulchowk Campus, Tribhuvan University       2023 – Present";
const position = "Software Engineer | Example Inc. | Feb 2024 – Present";
test("the existing export supplies a degree, never an invented job", () => {
  const cv = parseResume(
    "Profile Summary\nExperience building web apps.\nProjects\nApp | Team | 2023 - 2024\n" +
      education,
  );
  assert.equal(cv.experience, undefined);
  assert.deepEqual(cv.education, [
    {
      title: "B.E. Computer Engineering",
      organization: "IOE Pulchowk Campus, Tribhuvan University",
      start: "2023",
      end: "Present",
    },
  ]);
});
test("experience handles headings, duplicates, newest first and one detail", () => {
  const result = parseResume(
    "WORK EXPERIENCE:\r\nIntern | Example Inc. | 2022 - 2023\n" +
      position +
      "\n" +
      position +
      "\n• Built the API.\n• Other detail.\nProjects\nProduct | Example | 2020 - 2021\n" +
      education,
  );
  assert.equal(result.experience.length, 2);
  assert.equal(result.experience[0].detail, "Built the API.");
  assert.equal(result.experience[1].title, "Intern");
  assert.equal(result.education.length, 1);
});
test("malformed dates and login screens cannot become public entries", async () => {
  assert.deepEqual(
    parseResume("Experience\nRole | Employer | 2024 - 2022"),
    {},
  );
  assert.deepEqual(parseResume("<html>\n" + education), {});
  assert.deepEqual(await readCareer("https://example.com/document/d/123"), {});
});
const repo = {
  id: 1,
  full_name: "sample/example",
  name: "example",
  private: false,
  visibility: "public",
  description: "Example app",
  size: 12,
  pushed_at: "2025-01-01",
};
const base = {
  repo,
  commits: 2,
  merges: 0,
  team: false,
  readme: "",
  languages: { Go: 100 },
  files: [],
};
test("public work only, without untouched forks, boilerplate or exclusions", () => {
  assert(eligible(repo, new Set()));
  for (const bad of [
    { archived: true },
    { disabled: true },
    { private: true },
    { visibility: "internal" },
    { fork: true },
    { name: "example-starter" },
  ]) {
    assert(!eligible({ ...repo, ...bad }, new Set()));
  }
  assert(!eligible(repo, new Set(["example"])));
  assert.equal(evaluate({ ...base, team: true, commits: 1 }), undefined);
});
test("a tested collaboration displaces a high-commit repository", () => {
  const rows = [1, 2, 3].map((id) =>
    evaluate({
      ...base,
      repo: { ...repo, id, name: "repo" + id },
      commits: 500,
    }),
  );
  const strong = evaluate({
    ...base,
    team: true,
    merges: 1,
    repo: { ...repo, id: 4 },
    files: [{ type: "blob", path: "test/demo.js" }],
    readme: "Architecture and demo\nnpm run build",
  });
  const result = selectProjects([...rows, strong], []);
  assert.equal(result.length, 3);
  assert(result[0].team);
  assert.equal(result[0].id, 4);
});
test("separate copies and name variants cannot take two slots", () => {
  const rows = ["chat-room", "Chat_Room"].map((name, i) =>
    evaluate({ ...base, repo: { ...repo, name, id: 1 + i } }),
  );
  const result = selectProjects(rows, []);
  assert.equal(result.length, 3);
  assert.equal(
    result.filter((p) => p.name.toLowerCase().startsWith("chat")).length,
    1,
  );
});
test("on partial failure retain the last trio unless a repo is now private", async (t) => {
  const projects = defaults.slice(0, 3);
  const stale = {
    id: 500,
    name: "example",
    href: "https://github.com/other/example",
  };
  t.mock.method(globalThis, "fetch", async (url) => {
    if (url.endsWith("/repos/other/example"))
      return Response.json({
        ...repo,
        id: 500,
        private: true,
        visibility: "private",
      });
    return new Response("busy", { status: 503 });
  });
  const result = await refreshProjects("sample", [], {
    projects: [stale, ...projects.slice(0, 2)],
  });
  assert(!result.complete);
  assert(result.blocked.includes(500));
  assert.deepEqual(result.projects, projects);
  assert.deepEqual(selectProjects([], projects, new Set(), false), projects);
});
test("a team project can be discovered by a public merged PR", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => {
    if (url.includes("/users/")) return Response.json([]);
    if (url.includes("/search/"))
      return Response.json({
        total_count: 1,
        items: url.includes("/issues?")
          ? [
              {
                user: { login: "sample" },
                repository_url: "https://api.github.com/repos/team/tool",
                title: "Implement queue",
              },
            ]
          : [],
      });
    if (url.endsWith("/team/tool"))
      return Response.json({
        ...repo,
        full_name: "team/tool",
        name: "tool",
        owner: { login: "team" },
        default_branch: "main",
      });
    if (url.endsWith("/languages")) return Response.json({ Go: 5 });
    if (url.includes("/git/trees/")) return Response.json({ tree: [] });
    return new Response(null, { status: 404 });
  });
  const result = await refreshProjects("sample", []);
  assert(result.complete);
  assert.equal(result.projects[0].href, "https://github.com/team/tool");
  assert(result.projects[0].team);
});

test("an old ML selection cannot reappear in the fallback after a failed refresh", () => {
  const stale = [
    { name: "ANN_IN_C", id: 750930488 },
    { name: "Volt_Vision", id: 750927124 },
    { name: "ANN-in-C", id: 672569336 },
  ];
  const result = selectProjects([], stale, new Set(), false);
  assert.deepEqual(
    result.map((p) => p.name),
    ["nids", "Chat-Room", "test-api"],
  );
  assert(!eligible({ ...repo, topics: ["machine-learning"] }, new Set()));
  assert(
    !evaluate({
      ...base,
      repo: { ...repo, description: "A neural network in Go" },
    }),
  );
  assert(
    eligible(
      { ...repo, id: 1129096667, language: "Jupyter Notebook", name: "nids" },
      new Set(),
    ),
  );
});
test("feature three software repositories and a separate BGP simulation without a source link", () => {
  const publicRows = defaults.map((p) =>
    evaluate({
      ...base,
      repo: { ...repo, ...p, full_name: "sample/" + p.name },
    }),
  );
  const projects = portfolioProjects(selectProjects(publicRows, []));
  assert.deepEqual(
    projects.map((p) => p.name),
    ["nids", "bgp", "Chat-Room", "test-api"],
  );
  assert.equal(projects[1].href, undefined);
  assert.equal(projects.filter((p) => p.href).length, 3);
  assert.doesNotMatch(
    JSON.stringify(projects),
    /neural network|machine learning|backpropagation|XGBoost/i,
  );
});
