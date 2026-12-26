// Parse only the résumé's public career sections. A missing section is not a deletion.
const month =
  "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
const date = "(?:" + month + "\\s+)?(?:19|20)\\d\\d";
const range = new RegExp(
  "\\b(" + date + ")\\s*(?:[–—-]|to)\\s*(" + date + "|present|current|now)\\b",
  "i",
);
const headings =
  /^(?:profile summary|summary|projects|selected projects|skills|technical skills|awards|languages|references|certifications|interests|volunteering|publications|activities|achievements|contact|leadership)$/i;

function parseEntry(text) {
  const dates = text.match(range);
  if (!dates) return;
  const [start, end] = dates.slice(1);
  const endTime = /^(present|current|now)$/i.test(end)
    ? Date.now()
    : Date.parse(end);
  if (
    !Number.isFinite(endTime) ||
    !Number.isFinite(Date.parse(start)) ||
    Date.parse(start) > endTime
  )
    return;
  const fields = text
    .replace(range, "")
    .replace(/^[\s|,–—-]+|[\s|,–—-]+$/g, "")
    .split(/\s*(?:\||•|\t|\n)\s*|\s{3,}|\s+(?:at|[–—-])\s+|,\s+(?=[^,]+$)/i);
  if (fields.length < 2 || !fields.every((x) => x && x.length <= 120)) return;
  return {
    title: fields[0],
    organization: fields.slice(1).join(", "),
    start,
    end,
  };
}

export function parseResume(text) {
  if (!text || /<!doctype|<html\b/i.test(text)) return {};
  const sections = { education: [], experience: [] };
  let section,
    pending = "",
    entry;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim().replace(/:$/, "");
    if (!line) continue;
    const heading = /^(?:work |professional )?experience$/i.test(line)
      ? "experience"
      : /^education$/i.test(line)
        ? "education"
        : null;
    if (heading || headings.test(line)) {
      section = heading;
      pending = "";
      entry = null;
      continue;
    }
    if (!section) continue;
    if (/^[•*●-]\s/.test(line)) {
      if (
        section === "experience" &&
        entry &&
        !entry.detail &&
        line.length < 230
      ) {
        entry.detail = line.slice(2).trim();
      }
      continue;
    }
    if (!range.test(line)) {
      pending = line;
      continue;
    }
    entry = parseEntry(line) || (pending && parseEntry(pending + "\n" + line));
    pending = "";
    if (entry) sections[section].push(entry);
  }
  const result = {};
  for (const [key, entries] of Object.entries(sections)) {
    const unique = new Map(
      entries.map((item) => [
        [item.title, item.organization, item.start].join("|").toLowerCase(),
        item,
      ]),
    );
    if (unique.size)
      result[key] = [...unique.values()].sort(
        (a, b) => Date.parse(b.start) - Date.parse(a.start),
      );
  }
  return result;
}

export async function readCareer(url) {
  const match =
    /^https:\/\/docs\.google\.com\/document\/d\/([\w-]+)(?:\/|$)/.exec(url);
  if (!match) return {};
  const response = await fetch(
    "https://docs.google.com/document/d/" + match[1] + "/export?format=txt",
    {
      signal: AbortSignal.timeout(6500),
      next: { revalidate: 3600 },
    },
  );
  if (
    !response.ok ||
    !response.headers.get("content-type")?.includes("text/plain")
  )
    return {};
  return parseResume(await response.text());
}
