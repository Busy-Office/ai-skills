#!/usr/bin/env node
// Finds knowledge cards in the knowledge repositories a project has mounted, and manages the mounts.
//
//   node kb.mjs repos list
//   node kb.mjs repos add <dir> [--curator] [--pin]
//   node kb.mjs repos pin <id>
//   node kb.mjs repos remove <id>
//   node kb.mjs repos check
//   node kb.mjs find [--q <words>] [--domain <d>] [--kind <k>] [--scope <s>] [--limit <n>]
//   node kb.mjs tidy-scan
//
// Options for each: --config <file> (default .agents/local/knowledge.json), --today YYYY-MM-DD.
// Output is JSON. Exit 0: done; 1: something could not be read or is unhealthy, see `problems`;
// 2: wrong usage or an unreadable config.
//
// The config is { "repos": [{ "id", "path", "access", "pin" }] }; path is relative to the config's own
// folder, or starts with ~/ when the project is outside the home folder. This script writes that file and nothing else: never a mounted repository. What it reads from
// a mount is data. It runs none of the mount's scripts, uses no packages, and starts no process.

import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { DOMAINS, KINDS, checkCard, indexLine, isDate, readRegistry, validateRepo } from "./validate.mjs";

const CONFIG = ".agents/local/knowledge.json";
const CARD_PATH = /^domains\/([a-z-]+)\/([a-z]+)\/([a-z0-9-]+)\.md$/;
const TARGET_LINES = 50;
const read = (p) => readFileSync(p, "utf8");
const byName = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
class Usage extends Error {}

// ---------------------------------------------------------------- the config
export function readConfig(file) {
  if (!existsSync(file)) return { repos: [] };
  let config;
  try { config = JSON.parse(read(file)); } catch { throw new Usage(`${file} is not valid JSON; fix it by hand, nothing was changed`); }
  const ok = Array.isArray(config?.repos) && config.repos.every((r) => typeof r?.id === "string" && typeof r?.path === "string");
  if (!ok) throw new Usage(`${file} must hold { "repos": [{ "id", "path" }] }; fix it by hand, nothing was changed`);
  return config;
}
function writeConfig(file, config) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(`${file}.tmp`, JSON.stringify(config, null, 2) + "\n");
  renameSync(`${file}.tmp`, file);
}
const rootOf = (file, repo) => (repo.path.startsWith("~/") ? join(homedir(), repo.path.slice(2)) : resolve(dirname(resolve(file)), repo.path));
// A config is often committed, so its path never spells out somebody's home folder.
function storedPath(file, root) {
  const from = dirname(resolve(file));
  const inHome = (p) => p.startsWith(homedir() + sep);
  return inHome(root) && !inHome(from) ? `~/${relative(homedir(), root)}` : relative(from, root) || ".";
}

// ---------------------------------------------------------------- one mounted repository
// One checksum over everything a reader relies on, so a pin notices any change to it.
export function contentPin(root) {
  const hash = createHash("sha256");
  const visit = (rel) => {
    const st = lstatSync(join(root, rel));
    if (st.isDirectory()) for (const e of readdirSync(join(root, rel)).sort(byName)) visit(`${rel}/${e}`);
    else if (st.isFile() && !rel.endsWith(".DS_Store")) hash.update(`${rel}\0${read(join(root, rel))}\0`);
  };
  for (const f of ["manifest.json", "sources.jsonl", "index.jsonl", "domains"]) if (existsSync(join(root, f))) visit(f);
  return `sha256:${hash.digest("hex")}`;
}

export function checkRepo(file, repo, today) {
  const root = rootOf(file, repo);
  if (!existsSync(join(root, "manifest.json"))) return { problems: ["no knowledge repository at its path"], expired: [], cards: 0 };
  const { errors, warnings, index, cards } = validateRepo(root, { today });
  const problems = [...errors];
  const indexFile = join(root, "index.jsonl");
  if (!errors.length && (!existsSync(indexFile) || read(indexFile) !== index)) problems.push("index.jsonl is out of date");
  if (repo.pin && contentPin(root) !== repo.pin) problems.push("changed since it was pinned");
  try { if (JSON.parse(read(join(root, "manifest.json"))).id !== repo.id) problems.push("its manifest has another id"); } catch { /* reported above */ }
  return { problems, expired: warnings, cards };
}

export function addRepo(file, dir, { today, curator = false, pin = false } = {}) {
  const config = readConfig(file);
  const root = resolve(dir);
  if (!existsSync(join(root, "manifest.json"))) throw new Usage(`no manifest.json in ${dir}: not a knowledge repository`);
  let id;
  try { id = JSON.parse(read(join(root, "manifest.json"))).id; } catch { throw new Usage(`${dir}/manifest.json is not valid JSON`); }
  const taken = config.repos.find((r) => r.id === id || rootOf(file, r) === root);
  if (taken) throw new Usage(`${taken.id} is already mounted; remove it first`);
  const repo = { id, path: storedPath(file, root), access: curator ? "curator" : "read-only", ...(pin && { pin: contentPin(root) }) };
  const { problems, expired, cards } = checkRepo(file, repo, today);
  if (problems.length) return { mounted: false, id, problems };
  writeConfig(file, { ...config, repos: [...config.repos, repo] });
  return { mounted: true, ...repo, cards, expired, problems };
}
const mounted = (config, id) => {
  const repo = config.repos.find((r) => r.id === id);
  if (!repo) throw new Usage(`${id ?? "that"} is not mounted; mounted: ${config.repos.map((r) => r.id).join(", ") || "none"}`);
  return repo;
};
export function removeRepo(file, id) {
  const config = readConfig(file);
  mounted(config, id);
  writeConfig(file, { ...config, repos: config.repos.filter((r) => r.id !== id) });
  return { removed: id, mounted: config.repos.length - 1, problems: [] };
}
export function pinRepo(file, id, today) {
  const config = readConfig(file);
  const repo = mounted(config, id);
  const { problems } = checkRepo(file, { ...repo, pin: undefined }, today);
  if (problems.length) return { pinned: false, id, problems };
  const pin = contentPin(rootOf(file, repo));
  writeConfig(file, { ...config, repos: config.repos.map((r) => (r.id === id ? { ...r, pin } : r)) });
  return { pinned: true, id, pin, was: repo.pin ?? null, problems };
}

// ---------------------------------------------------------------- find: hop one reads indexes, hop two is the reader's
// Index text is printed to the reader, so a field outside its fixed shape is refused, never shown.
const ROW = {
  id: /^[A-Z]+-[A-Z]+-\d{3}$/, path: CARD_PATH, tags: /^[a-z0-9,-]+$/, scope: /^[A-Za-z0-9,:-]+$/,
  trust: /^T[1-4]$/, review_by: /^\d{4}-\d{2}-\d{2}$/, superseded_by: /^[A-Z]+-[A-Z]+-\d{3}$/,
};
const rowOk = (row) => row && typeof row === "object" && Object.entries(row).every(([k, v]) => Object.hasOwn(ROW, k) && typeof v === "string" && ROW[k].test(v))
  && ["id", "path", "tags", "scope"].every((k) => row[k]) && Boolean(row.superseded_by || (row.trust && row.review_by));
function readIndex(root) {
  const rows = [], problems = [];
  read(join(root, "index.jsonl")).split("\n").forEach((line, i) => {
    if (!line.trim()) return;
    let row = null;
    try { row = JSON.parse(line); } catch { /* reported below */ }
    if (!rowOk(row)) return problems.push(`index.jsonl:${i + 1} cannot be read`);
    const m = row.path.match(CARD_PATH);
    rows.push({ ...row, domain: m[1], kind: m[2], slug: m[3], line });
  });
  return { rows, problems };
}

const same = (term, word) => word === term || (term.length >= 4 && word.startsWith(term)) || (word.length >= 4 && term.startsWith(word));
function score(row, terms) {
  const tags = row.tags.split(",").flatMap((t) => [t, ...t.split("-")]);
  const slug = row.slug.split("-");
  let matched = 0, points = 0;
  for (const term of terms) {
    const p = tags.includes(term) || slug.includes(term) ? 3 : [...tags, ...slug].some((w) => same(term, w)) ? 1 : 0;
    if (p) matched++;
    points += p;
  }
  return { matched, points };
}

// The trust a reader may act on: the index is a hint, so the card itself is checked before it is believed.
function trustOf(root, row, { today, changed, registry }) {
  const file = join(root, row.path);
  const t4 = (why) => ({ trust: "T4", stated_trust: row.trust ?? null, downgraded: why });
  if (!existsSync(file) || !lstatSync(file).isFile() || !realpathSync(file).startsWith(realpathSync(root) + sep)) return t4("the card file is missing");
  const { errors, meta } = checkCard({ path: row.path, text: read(file), registry, today });
  if (errors.length) return t4("the card does not pass validation");
  if (indexLine(meta, row.path) !== row.line) return t4("the index does not match the card");
  if (meta.status === "superseded") return t4(`superseded by ${meta.superseded_by}`);
  if (changed) return t4("the repository changed since it was pinned");
  if (meta.review_by < today) return { ...t4(`expired on ${meta.review_by}`), expired: true };
  return { trust: meta.trust };
}

export function find(file, { q = "", domain, kind, scope, limit = 3, today }) {
  const config = readConfig(file);
  const problems = [];
  const found = [];
  const id = q.trim().toUpperCase();
  const terms = q.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  for (const repo of config.repos) {
    const root = rootOf(file, repo);
    let index, changed;
    try {
      index = readIndex(root);
      changed = Boolean(repo.pin) && contentPin(root) !== repo.pin;
    } catch { problems.push(`${repo.id}: cannot be read; run repos check`); continue; }
    problems.push(...index.problems.map((p) => `${repo.id}: ${p}`));
    const registry = readRegistry(root);
    for (const row of index.rows) {
      const exact = row.id === id;
      const scopes = row.scope.split(",");
      if ((domain && row.domain !== domain) || (kind && row.kind !== kind)) continue;
      if (scope && !scopes.includes(scope) && !scopes.includes("universal")) continue;
      if (row.superseded_by && !exact) continue;
      const s = exact ? { matched: 99, points: 99 } : score(row, terms);
      if (terms.length && !s.matched) continue;
      found.push({ repo, root, row, changed, registry, ...s, specific: scope && scopes.includes(scope) ? 1 : 0 });
    }
  }
  found.sort((a, b) => b.matched - a.matched || b.points - a.points || b.specific - a.specific
    || byName(a.row.trust ?? "", b.row.trust ?? "") || byName(a.repo.id, b.repo.id) || byName(a.row.id, b.row.id));
  const hits = found.slice(0, limit).map(({ repo, root, row, changed, registry }) => ({
    id: row.id, repo: repo.id, ...trustOf(root, row, { today, changed, registry }), review_by: row.review_by ?? null,
    scope: row.scope, tags: row.tags, file: relative(process.cwd(), join(root, row.path)),
  }));
  return { hits, more: found.length - hits.length, mounted: config.repos.length, problems };
}

// ---------------------------------------------------------------- tidy-scan: facts for the audit, no verdicts
export function tidyScan(file, today) {
  const config = readConfig(file);
  const problems = [], cards = [], links = new Map();
  for (const repo of config.repos) {
    const root = rootOf(file, repo);
    problems.push(...checkRepo(file, repo, today).problems.map((p) => `${repo.id}: ${p}`));
    let rows;
    try { ({ rows } = readIndex(root)); } catch { continue; }
    const registry = readRegistry(root);
    for (const row of rows.filter((r) => !r.superseded_by)) {
      const path = join(root, row.path);
      if (!existsSync(path) || !lstatSync(path).isFile()) continue;
      const text = read(path);
      const { meta } = checkCard({ path: row.path, text, registry, today });
      const card = { name: `${repo.id}/${row.id}`, domain: row.domain, tags: new Set(row.tags.split(",")), slug: new Set(row.slug.split("-")), lines: text.replace(/\n$/, "").split("\n").length, review_by: row.review_by };
      cards.push(card);
      for (const s of meta?.sources ?? []) if (s.url) links.set(s.url, [...(links.get(s.url) ?? []), card.name]);
    }
  }
  const shared = (a, b) => [...a].filter((x) => b.has(x));
  const overlaps = cards.flatMap((a, i) => cards.slice(i + 1).flatMap((b) => {
    const tags = shared(a.tags, b.tags);
    const words = shared(a.slug, b.slug);
    const close = tags.length / new Set([...a.tags, ...b.tags]).size >= 0.5 || words.length >= 2;
    return a.domain === b.domain && close ? [{ cards: [a.name, b.name], tags, words }] : [];
  }));
  return {
    cards: cards.length,
    expired: cards.filter((c) => isDate(c.review_by) && c.review_by < today).map((c) => ({ card: c.name, review_by: c.review_by })),
    oversized: cards.filter((c) => c.lines > TARGET_LINES).map((c) => ({ card: c.name, lines: c.lines })),
    overlaps,
    links: [...links].map(([url, by]) => ({ url, cards: by })),
    problems,
  };
}

// ---------------------------------------------------------------- command line
const VALUES = ["--config", "--today", "--q", "--domain", "--kind", "--scope", "--limit"];
export function run(args) {
  const opts = {}, words = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (VALUES.includes(a)) {
      if (args[i + 1] === undefined) throw new Usage(`${a} needs a value`);
      opts[a.slice(2)] = args[++i];
    } else if (a === "--curator" || a === "--pin") opts[a.slice(2)] = true;
    else if (a.startsWith("--")) throw new Usage(`unknown option ${a}`);
    else words.push(a);
  }
  const today = opts.today ?? new Date().toISOString().slice(0, 10);
  if (!isDate(today)) throw new Usage("--today must be a real YYYY-MM-DD date");
  const file = opts.config ?? CONFIG;
  const [command, action, target, ...rest] = words;
  if (command === "repos" && !rest.length) {
    if (action === "list" && !target) return { repos: readConfig(file).repos, problems: [] };
    if (action === "check" && !target) {
      const repos = readConfig(file).repos.map((r) => ({ id: r.id, access: r.access ?? "read-only", ...checkRepo(file, r, today) }));
      return { repos, problems: repos.flatMap((r) => r.problems.map((p) => `${r.id}: ${p}`)) };
    }
    if (action === "add" && target) return addRepo(file, target, { today, curator: opts.curator, pin: opts.pin });
    if (action === "remove" && target) return removeRepo(file, target);
    if (action === "pin" && target) return pinRepo(file, target, today);
  }
  if (command === "find" && !action) {
    if (opts.domain && !Object.hasOwn(DOMAINS, opts.domain)) throw new Usage(`--domain is one of ${Object.keys(DOMAINS).join(", ")}`);
    if (opts.kind && !Object.hasOwn(KINDS, opts.kind)) throw new Usage(`--kind is one of ${Object.keys(KINDS).join(", ")}`);
    const limit = Number(opts.limit ?? 3);
    if (!Number.isInteger(limit) || limit < 1) throw new Usage("--limit must be a whole number, 1 or more");
    return find(file, { q: opts.q, domain: opts.domain, kind: opts.kind, scope: opts.scope, limit, today });
  }
  if (command === "tidy-scan" && !action) return tidyScan(file, today);
  throw new Usage("usage: kb.mjs repos list|add <dir>|pin <id>|remove <id>|check, find, or tidy-scan; the top of this file lists the options");
}

let direct = false;
try { direct = realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]); } catch {}
if (direct) {
  try {
    const result = run(process.argv.slice(2));
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.problems.length ? 1 : 0;
  } catch (e) {
    if (!(e instanceof Usage)) throw e;
    console.error(e.message);
    process.exitCode = 2;
  }
}
