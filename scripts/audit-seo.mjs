/**
 * Audit SEO du HTML prérendu : à lancer APRÈS `npm run build`.
 * Signale titres et descriptions hors limites, doublons, canonicals absents, <h1> multiples et
 * JSON-LD illisibles. Code de sortie 1 si au moins un problème est trouvé.
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(".next/server/app");
const TITLE_MAX = 65;
const DESCRIPTION_MIN = 70;
const DESCRIPTION_MAX = 165;

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? htmlFiles(full) : [full];
    }),
  );
  return files.flat().filter((file) => file.endsWith(".html"));
}

const match = (html, regex) => html.match(regex)?.[1]?.trim();

const problems = [];
const titles = new Map();
const descriptions = new Map();

let files;
try {
  files = await htmlFiles(ROOT);
} catch {
  console.error("Aucun HTML prérendu : lancez d'abord `npm run build`.");
  process.exit(1);
}

for (const file of files) {
  const page =
    "/" +
    path
      .relative(ROOT, file)
      .replace(/\\/g, "/")
      .replace(/(^|\/)index\.html$/, "")
      .replace(/\.html$/, "");
  if (/_not-found|_global-error/.test(page)) continue;
  const html = await readFile(file, "utf8");
  const note = (message) => problems.push(`${page} : ${message}`);

  const title = match(html, /<title>([^<]*)<\/title>/);
  const description = match(html, /<meta name="description" content="([^"]*)"/);
  const canonical = match(html, /<link rel="canonical" href="([^"]*)"/);
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);
  const h1Count = (html.match(/<h1[\s>]/g) ?? []).length;

  if (!title) note("titre absent");
  else if (title.length > TITLE_MAX) note(`titre trop long (${title.length})`);
  if (!description) note("description absente");
  else if (description.length < DESCRIPTION_MIN || description.length > DESCRIPTION_MAX)
    note(`description hors limites (${description.length})`);
  if (!canonical) note("canonical absent");
  if (h1Count !== 1) note(`${h1Count} balise(s) <h1> (1 attendue)`);

  if (title) titles.set(title, [...(titles.get(title) ?? []), page]);
  if (description) descriptions.set(description, [...(descriptions.get(description) ?? []), page]);

  for (const [, json] of html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  )) {
    try {
      JSON.parse(json);
    } catch {
      note("JSON-LD illisible");
    }
  }
  console.log(`${noindex ? "noindex" : "index  "} ${page}`);
}

for (const [label, map] of [
  ["titre", titles],
  ["description", descriptions],
]) {
  for (const [value, pages] of map) {
    if (pages.length > 1)
      problems.push(`${label} en doublon sur ${pages.join(", ")} : « ${value.slice(0, 60)} »`);
  }
}

if (problems.length > 0) {
  console.error(`\n${problems.length} problème(s) :\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("\nAudit SEO : aucun problème.");
