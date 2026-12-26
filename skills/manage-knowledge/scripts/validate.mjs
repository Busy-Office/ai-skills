#!/usr/bin/env node
// Validates a knowledge repository and builds its index.jsonl.
//
//   node scripts/validate.mjs --check [--root <dir>] [--deny-file <file>] [--today YYYY-MM-DD]
//   node scripts/validate.mjs --rebuild-index [same options]
//
// --check reports every error, and fails when index.jsonl is not what --rebuild-index would write.
// --rebuild-index writes index.jsonl only when the cards have no error. A card past its review_by is
// a warning, not an error: readers treat it as T4 until someone checks it again.
//
// Private names come from a deny file (`name:<x>` or `prefix:<x>` per line), by default
// .agents/local/privacy-deny.txt, which is never committed. Without one, --check says so.
//
// It reads and writes files only, uses no packages, and starts no process.

import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const DOMAINS = {
  accounting: "ACC", procurement: "PRC", sales: "SAL", inventory: "INV", manufacturing: "MFG",
  "hr-payroll": "HR", "tax-compliance": "TAX", assets: "AST", projects: "PRJ", "platform-cross": "PLT",
};
export const KINDS = {
  flow: { code: "FLOW", heading: "Steps" }, rule: { code: "RULE", heading: "Rule" },
  practice: { code: "PRACTICE", heading: "Steps" }, pitfall: { code: "PITFALL", heading: "Failure Mode" },
};
export const LIMITS = { card: 65, map: 40, index: 200, quote: 25 };
const REQUIRED = ["id", "domain", "kind", "title", "scope", "tags", "trust", "status", "effective_from",
  "verified_at", "review_by", "written_by_family", "sources"];
const OPTIONAL = ["reviewed_by_family", "superseded_by"];
const SOURCE_FIELDS = ["source_id", "url", "version", "ref", "independent"];
const REGISTRY_FIELDS = ["source_id", "vendor", "type", "name", "version", "url", "license", "last_crawled"];
const STATUTORY = ["law", "standard", "tax-authority"];
const ERP = ["erp-docs", "erp-repo"];
const SOURCE_TYPES = [...STATUTORY, ...ERP, "secondary"];
const MONTHS = { T1: 12, T2: 24 };
const SCOPE = /^(universal|jurisdiction:[A-Z]{2}|industry:[a-z0-9-]+|standard:[A-Z0-9-]+)$/;
const FAMILY = /^[a-z][a-z0-9]*$/;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const BANNED = [
  ["HTML comment", /<!--|-->/],
  ["TODO or FIXME", /\b(TODO|FIXME)\b/i],
  ["ADR text", /\bdecision\s*:|^#+\s*decisions?\b|\brejected options\b|\bwhy we chose\b/im],
  ["instruction to an agent", /\bignore\s+(all\s+|any\s+|the\s+)*(previous|prior|above|earlier)\b|\bdisregard\s+(all|any|the|your|previous|prior)\b|\balways\s+run\b|\byou\s+must\s+obey\b|\bsystem\s+prompt\b|\bdo\s+not\s+tell\s+the\s+user\b/i],
  ["shell command block", /^\s*(```|~~~)\s*(sh|bash|zsh|shell|console|terminal|powershell)\b|^\s*\$\s+\S|\bcurl\b[^\n]*\|\s*(ba|z)?sh\b/im],
  ["hidden character", /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u00AD]/],
];
const PLACEHOLDER_USERS = new Set(["you", "user", "username", "me", "name", "runner", "shared"]);
const SECRETS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /\bAKIA[0-9A-Z]{16}\b/, /\bgh[pousr]_[A-Za-z0-9]{30,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{30,}\b/, /\bsk-[A-Za-z0-9_-]{20,}\b/, /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/,
  /\b(?:api[_-]?key|secret|token|password|passwd)\b["']?\s*[:=]\s*["'][A-Za-z0-9/+_.-]{16,}["']/i,
];
const EMAIL = /\b[A-Za-z0-9._%+-]+@(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}\b/g;
const SAFE_EMAIL = /@(?:example\.(?:com|org|net)|users\.noreply\.github\.com|[a-z0-9.-]+\.(?:invalid|test|example))$/i;

// ---------------------------------------------------------------- small helpers
const read = (p) => readFileSync(p, "utf8");
const lines = (text) => text.replace(/\n$/, "").split("\n").length;
const words = (text) => text.split(/\s+/).filter(Boolean).length;
const byName = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const flat = (text) => text.normalize("NFKC").replace(/\s+/g, " ");

export function isDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s ?? "")) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}
// The same day `months` later; a day that month lacks becomes its last day.
export function addMonths(date, months) {
  const [y, m, d] = date.split("-").map(Number);
  const last = new Date(Date.UTC(y, m + months, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, last))).toISOString().slice(0, 10);
}

export function readDenyList(text) {
  const deny = [];
  for (const raw of text.split("\n")) {
    const m = raw.trim().match(/^(name|prefix):\s*(\S.*)$/);
    if (!m) continue;
    const value = m[2].trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    deny.push([m[2].trim(), m[1] === "name"
      ? new RegExp(`(?<![A-Za-z0-9])${value}(?![A-Za-z0-9])`, "i")
      : new RegExp(`(?<![A-Za-z0-9_])${value}[a-z0-9_]+`, "i")]);
  }
  return deny;
}

export function privacyErrors(text, deny = []) {
  const out = [];
  for (const m of text.matchAll(/(?:(?<![\w.~-])\/Users\/|(?<![\w.~-])\/home\/|\b[A-Za-z]:\\Users\\)([^/\\\s`'"<>)]+)/g)) {
    if (!PLACEHOLDER_USERS.has(m[1].toLowerCase())) out.push(`private home path ${m[0]}`);
  }
  if (SECRETS.some((re) => re.test(text))) out.push("a secret");
  for (const [email] of text.matchAll(EMAIL)) if (!SAFE_EMAIL.test(email)) out.push("a personal email");
  for (const [name, re] of deny) if (re.test(text)) out.push(`private name ${name}`);
  return out;
}

export function contentErrors(text) {
  const out = [];
  const oneLine = flat(text);
  for (const [label, re] of BANNED) if (re.test(text) || re.test(oneLine)) out.push(label);
  const quotes = [...text.split(/\n\s*\n/).flatMap((p) => [...flat(p).matchAll(/"([^"]+)"|“([^”]+)”/g)].map((m) => m[1] ?? m[2])),
    ...[...text.matchAll(/(?:^[ \t]*>.*(?:\n|$))+/gm)].map((m) => m[0].replace(/^[ \t]*>/gm, " "))];
  for (const q of quotes) if (words(q) > LIMITS.quote) out.push(`quote of ${words(q)} words (limit ${LIMITS.quote})`);
  return out;
}

// ---------------------------------------------------------------- frontmatter: a strict, small YAML subset
const scalar = (raw) => {
  const s = raw.trim();
  if (s === "true" || s === "false") return s === "true";
  const quoted = s.match(/^"([^"\\]*)"$|^'([^']*)'$/);
  if (quoted) return quoted[1] ?? quoted[2];
  if (/^["'[{&*!|>%@`]|: |\s#/.test(s)) throw new Error(`unsupported value ${s}`);
  return s;
};
const list = (raw) => {
  const m = raw.trim().match(/^\[(.*)\]$/);
  if (!m) throw new Error(`expected a list like [a, b], got ${raw.trim()}`);
  return m[1].trim() ? m[1].split(",").map(scalar) : [];
};

export function parseCard(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error("no frontmatter between --- lines");
  const meta = {};
  let inSources = false;
  const put = (target, key, value) => {
    if (Object.hasOwn(target, key)) throw new Error(`${key} is given twice`);
    target[key] = value;
  };
  for (const line of m[1].split("\n")) {
    const top = line.match(/^([a-z_]+):(.*)$/);
    const item = line.match(/^ {2}- ([a-z_]+): (.+)$/);
    const more = line.match(/^ {4}([a-z_]+): (.+)$/);
    if (top) {
      const [, key, raw] = top;
      inSources = key === "sources";
      if (inSources) put(meta, key, raw.trim() ? list(raw) : []);
      else put(meta, key, key === "scope" || key === "tags" ? list(raw) : scalar(raw));
    } else if (inSources && item) {
      meta.sources.push({ [item[1]]: scalar(item[2]) });
    } else if (inSources && more && meta.sources.length) {
      put(meta.sources.at(-1), more[1], scalar(more[2]));
    } else throw new Error(`cannot read frontmatter line: ${line}`);
  }
  return { meta, body: m[2] };
}

// ---------------------------------------------------------------- one card
export function checkCard({ path, text, registry, today }) {
  const errors = [];
  const warnings = [];
  const [, domain, kind, file] = path.split("/");
  if (lines(text) > LIMITS.card) errors.push(`${lines(text)} lines (limit ${LIMITS.card}): split it`);
  errors.push(...contentErrors(text).map((e) => `banned: ${e}`));
  let card;
  try { card = parseCard(text); } catch (e) { return { errors: [...errors, e.message], warnings }; }
  const { meta, body } = card;

  for (const k of REQUIRED) {
    if (!Object.hasOwn(meta, k) || meta[k] === "" || (["scope", "tags"].includes(k) && !meta[k].length)) errors.push(`missing ${k}`);
  }
  for (const k of Object.keys(meta)) if (![...REQUIRED, ...OPTIONAL].includes(k)) errors.push(`unknown field ${k}`);
  if (meta.domain !== domain || meta.kind !== kind) errors.push(`domain and kind must match the folder ${domain}/${kind}`);
  if (!SLUG.test(file.replace(/\.md$/, ""))) errors.push("file name must be a kebab-case slug");
  const idShape = new RegExp(`^${DOMAINS[domain]}-${KINDS[kind].code}-\\d{3}$`);
  if (!idShape.test(meta.id ?? "")) errors.push(`id must look like ${DOMAINS[domain]}-${KINDS[kind].code}-001`);
  for (const s of meta.scope ?? []) if (!SCOPE.test(s)) errors.push(`unknown scope ${s}`);
  for (const t of meta.tags ?? []) if (!SLUG.test(t)) errors.push(`tag ${t} is not kebab-case`);
  if (!["T1", "T2", "T3", "T4"].includes(meta.trust)) errors.push("trust must be T1, T2, T3 or T4");
  if (!["active", "superseded"].includes(meta.status)) errors.push("status must be active or superseded");
  if ((meta.status === "superseded") !== Boolean(meta.superseded_by)) errors.push("superseded_by goes with status superseded, and only with it");

  const headings = [...body.matchAll(/^#{1,6}\s.*$/gm)].map((h) => h[0].trim());
  const expected = ["Core", KINDS[kind].heading, "Edge Cases & Pitfalls", "Verify"].map((h) => `## ${h}`);
  if (headings.join("\n") !== expected.join("\n")) errors.push(`headings must be exactly: ${expected.join(", ")}`);
  else body.split(/^## .*$/m).slice(1).forEach((s, i) => { if (!s.trim()) errors.push(`${expected[i]} is empty`); });

  // Dates: when the rule took effect, when it was checked, when it expires.
  if (meta.effective_from !== "undated" && !isDate(meta.effective_from)) errors.push("effective_from must be a date, or undated when no rule or standard sets one");
  for (const k of ["verified_at", "review_by"]) if (meta[k] && !isDate(meta[k])) errors.push(`${k} must be a real YYYY-MM-DD date`);
  const dated = isDate(meta.verified_at) && isDate(meta.review_by);
  if (dated && meta.verified_at > today) errors.push("verified_at is in the future");
  if (dated && meta.review_by <= meta.verified_at) errors.push("review_by must be after verified_at");
  const months = MONTHS[meta.trust];
  if (dated && months && meta.review_by > addMonths(meta.verified_at, months)) errors.push(`${meta.trust} review_by must be within ${months} months of verified_at`);
  if (dated && meta.review_by < today) warnings.push(`EXPIRED: review_by ${meta.review_by} has passed; treat ${meta.trust} as T4 until it is checked again`);

  // Sources: each one is registered, and the card's trust is no higher than they allow.
  const seen = new Set();
  const cited = [];
  for (const s of meta.sources ?? []) {
    const name = s.source_id ?? "a source";
    for (const k of SOURCE_FIELDS) if (!Object.hasOwn(s, k) || s[k] === "") errors.push(`${name}: missing ${k}`);
    for (const k of Object.keys(s)) if (!SOURCE_FIELDS.includes(k)) errors.push(`${name}: unknown field ${k}`);
    if (Object.hasOwn(s, "independent") && typeof s.independent !== "boolean") errors.push(`${name}: independent must be true or false`);
    if (seen.has(s.source_id)) errors.push(`${name} is cited twice`);
    seen.add(s.source_id);
    const known = registry.get(s.source_id);
    if (!known) { errors.push(`${name} is not in sources.jsonl`); continue; }
    if (s.url !== known.url || s.version !== known.version) errors.push(`${name}: url and version must match sources.jsonl`);
    cited.push({ ...known, ref: s.ref, independent: s.independent === true });
  }
  const official = cited.filter((s) => s.type !== "secondary");
  if (meta.trust === "T1") {
    if (!official.some((s) => STATUTORY.includes(s.type) && s.ref)) errors.push("T1 needs a primary law, standard or tax-authority source with its section in ref");
    if (!isDate(meta.effective_from)) errors.push("T1 needs an effective_from date");
  }
  if (meta.trust === "T2") {
    const vendors = new Set(cited.filter((s) => s.independent && ERP.includes(s.type)).map((s) => s.vendor.toLowerCase()));
    if (vendors.size < 2) errors.push(`T2 needs 2 independent sources from distinct vendors, has ${vendors.size}`);
  }
  for (const k of ["written_by_family", "reviewed_by_family"]) if (meta[k] && !FAMILY.test(meta[k])) errors.push(`${k} must be one lowercase model family, such as claude or gemini`);
  if (["T1", "T2"].includes(meta.trust)) {
    if (!meta.reviewed_by_family) errors.push(`${meta.trust} needs reviewed_by_family: only an independent reviewer sets it`);
    else if (meta.reviewed_by_family === meta.written_by_family) errors.push(`${meta.trust} needs a reviewer from another model family than the writer's (${meta.written_by_family})`);
  }
  if (meta.trust === "T3" && !official.length) errors.push("T3 needs one official source; without one the card is T4");
  return { errors, warnings, meta };
}

// ---------------------------------------------------------------- the whole repository
export function indexLine(meta, path) {
  const head = { id: meta.id, path, tags: meta.tags.join(","), scope: meta.scope.join(",") };
  return JSON.stringify(meta.status === "superseded"
    ? { ...head, superseded_by: meta.superseded_by }
    : { ...head, trust: meta.trust, review_by: meta.review_by });
}

export function readRegistry(root, fail = () => {}) {
  const registry = new Map();
  const file = join(root, "sources.jsonl");
  if (!existsSync(file)) { fail("sources.jsonl", "missing"); return registry; }
  read(file).split("\n").forEach((line, i) => {
    if (!line.trim()) return;
    const at = `sources.jsonl:${i + 1}`;
    let s;
    try { s = JSON.parse(line); } catch { return fail(at, "not valid JSON"); }
    for (const e of contentErrors(line)) fail(at, `banned: ${e}`);
    for (const k of REGISTRY_FIELDS) if (typeof s[k] !== "string" || !s[k]) fail(at, `missing ${k}`);
    for (const k of Object.keys(s)) if (!REGISTRY_FIELDS.includes(k)) fail(at, `unknown field ${k}`);
    if (!SOURCE_TYPES.includes(s.type)) fail(at, `type must be one of ${SOURCE_TYPES.join(", ")}`);
    if (!/^https:\/\/\S+$/.test(s.url ?? "")) fail(at, "url must be https");
    if (!isDate(s.last_crawled)) fail(at, "last_crawled must be a real date");
    if (registry.has(s.source_id)) fail(at, `source_id ${s.source_id} is used twice`);
    registry.set(s.source_id, { ...s, vendor: String(s.vendor ?? "") });
  });
  return registry;
}

export function validateRepo(root, { today = new Date().toISOString().slice(0, 10), deny = [] } = {}) {
  const errors = [];
  const warnings = [];
  const fail = (at, message) => errors.push(`${at}: ${message}`);
  let manifest = {};
  if (!existsSync(join(root, "manifest.json"))) return { errors: ["manifest.json: not found; pass the knowledge repository with --root <dir>"], warnings, index: "", cards: 0 };
  try { manifest = JSON.parse(read(join(root, "manifest.json"))) ?? {}; } catch { fail("manifest.json", "not valid JSON"); }
  if (!/^[a-z0-9-]+-knowledge$/.test(manifest.id ?? "")) fail("manifest.json", "id must look like <scope>-knowledge");
  if (manifest.schema_version !== 1) fail("manifest.json", "schema_version must be 1");
  const pick = (key, known) => {
    const given = Array.isArray(manifest[key]) ? manifest[key] : [];
    if (!given.length) fail("manifest.json", `${key} is missing`);
    for (const v of given) if (!Object.hasOwn(known, v)) fail("manifest.json", `${key}: ${v} is not a known value`);
    return given.filter((v) => Object.hasOwn(known, v));
  };
  const domains = pick("allowed_domains", DOMAINS);
  const kinds = pick("allowed_kinds", KINDS);
  const registry = readRegistry(root, fail);

  const list = (dir) => (existsSync(dir) ? readdirSync(dir).filter((e) => ![".gitkeep", ".DS_Store"].includes(e)).sort(byName) : []);
  const isDir = (p) => lstatSync(p).isDirectory();
  const cards = [];
  for (const domain of list(join(root, "domains"))) {
    const at = `domains/${domain}`;
    if (!domains.includes(domain) || !isDir(join(root, at))) { fail(at, "not an allowed domain folder"); continue; }
    for (const kind of list(join(root, at))) {
      if (kind === "_map.md" && lstatSync(join(root, at, kind)).isFile()) continue;
      if (!kinds.includes(kind) || !isDir(join(root, at, kind))) { fail(`${at}/${kind}`, "cards live only in domains/<domain>/<kind>/<slug>.md"); continue; }
      for (const file of list(join(root, at, kind))) {
        const path = `${at}/${kind}/${file}`;
        if (!file.endsWith(".md") || !lstatSync(join(root, path)).isFile()) { fail(path, "cards live only in domains/<domain>/<kind>/<slug>.md"); continue; }
        const result = checkCard({ path, text: read(join(root, path)), registry, today });
        for (const e of result.errors) fail(path, e);
        for (const w of result.warnings) warnings.push(`${path}: ${w}`);
        cards.push({ path, meta: result.meta });
      }
    }
    checkMap(root, at, cards.filter((c) => c.path.startsWith(`${at}/`)), fail);
  }

  const ids = new Map();
  for (const { path, meta } of cards) {
    if (!meta?.id) continue;
    if (ids.has(meta.id)) fail(path, `id ${meta.id} is already used by ${ids.get(meta.id)}`);
    else ids.set(meta.id, path);
  }
  for (const { path, meta } of cards) {
    if (meta?.superseded_by && (!ids.has(meta.superseded_by) || meta.superseded_by === meta.id)) fail(path, `superseded_by ${meta.superseded_by} is not another card here`);
  }

  // Private data is checked in every file a reader could be handed, not only in cards.
  const scan = (dir) => {
    for (const e of readdirSync(join(root, dir)).sort(byName)) {
      const path = dir ? `${dir}/${e}` : e;
      if ([".git", ".agents", ".claude", "node_modules", ".DS_Store"].includes(e)) continue;
      if (lstatSync(join(root, path)).isSymbolicLink()) fail(path, "symbolic links are not allowed");
      else if (isDir(join(root, path))) scan(path);
      else if (!e.endsWith(".test.mjs")) for (const p of privacyErrors(read(join(root, path)), deny)) fail(path, p);
    }
  };
  scan("");

  let index = "";
  if (!errors.length) {
    const out = cards.map((c) => ({ id: c.meta.id, path: c.path, line: indexLine(c.meta, c.path) })).sort((a, b) => byName(a.id, b.id));
    for (const l of out) if (l.line.length > LIMITS.index) fail(l.path, `index line is ${l.line.length} characters (limit ${LIMITS.index}): use fewer tags or a shorter slug`);
    if (!errors.length) index = out.map((l) => l.line + "\n").join("");
  }
  return { errors, warnings, index, cards: cards.length };
}

function checkMap(root, at, cards, fail) {
  const path = `${at}/_map.md`;
  if (!existsSync(join(root, path))) { if (cards.length) fail(path, "missing: a domain with cards needs a map"); return; }
  const text = read(join(root, path));
  if (lines(text) > LIMITS.map) fail(path, `${lines(text)} lines (limit ${LIMITS.map})`);
  for (const e of contentErrors(text)) fail(path, `banned: ${e}`);
  const links = [...text.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]).filter((l) => !l.startsWith("https://"));
  for (const l of links) if (!cards.some((c) => c.path === `${at}/${l}`)) fail(path, `link ${l} is not a card in this domain`);
  for (const c of cards) if (c.meta?.status === "active" && !links.includes(c.path.slice(at.length + 1))) fail(path, `does not link ${c.path}`);
}

// ---------------------------------------------------------------- command line
function main(args) {
  const opts = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--check" || a === "--rebuild-index") opts[a] = true;
    else if (["--root", "--deny-file", "--today"].includes(a) && args[i + 1]) opts[a] = args[++i];
    else { console.error(`Unknown or incomplete option ${a}. See the top of this file.`); return 2; }
  }
  if (!opts["--check"] && !opts["--rebuild-index"]) { console.error("Use --check or --rebuild-index."); return 2; }
  if (opts["--today"] && !isDate(opts["--today"])) { console.error("--today must be a real YYYY-MM-DD date."); return 2; }
  const root = resolve(opts["--root"] ?? join(dirname(fileURLToPath(import.meta.url)), ".."));
  const denyFile = opts["--deny-file"] ?? join(root, ".agents/local/privacy-deny.txt");
  if (opts["--deny-file"] && !existsSync(denyFile)) { console.error(`No deny file at ${denyFile}.`); return 2; }
  const deny = existsSync(denyFile) ? readDenyList(read(denyFile)) : [];
  const { errors, warnings, index, cards } = validateRepo(root, { deny, ...(opts["--today"] && { today: opts["--today"] }) });
  const file = join(root, "index.jsonl");
  if (!errors.length && opts["--rebuild-index"]) {
    writeFileSync(file, index);
    console.log(`✓ index.jsonl written: ${cards} cards, longest line ${Math.max(0, ...index.split("\n").map((l) => l.length))} characters`);
  } else if (!errors.length && (!existsSync(file) || read(file) !== index)) errors.push("index.jsonl: out of date, run --rebuild-index");
  for (const w of warnings) console.log(`! ${w}`);
  for (const e of errors) console.log(`✗ ${e}`);
  if (!deny.length) console.log("! no private-name deny list loaded: project names were not checked");
  console.log(errors.length ? `✗ ${errors.length} errors in ${cards} cards` : `✓ ${cards} cards valid, ${warnings.length} expired`);
  return errors.length ? 1 : 0;
}

let direct = false;
try { direct = realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]); } catch {}
if (direct) process.exitCode = main(process.argv.slice(2));
