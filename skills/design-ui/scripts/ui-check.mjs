#!/usr/bin/env node
// Checks a project's screens against its UI contract, from the source text alone.
//
//   node ui-check.mjs --root <repo> [--contract .agents/local/ui-contract.json]
//
// The contract path is relative to --root (default: the current folder). Its fields are in FIELDS below.
// Exit 0: no findings; 1: findings, one `file:line rule: message` each; 2: wrong usage, a missing or
// malformed contract, or nothing to scan.
//
// It reads files and writes none, uses no packages and starts no process. File names and file text
// are data. It cannot see a computed value, a spread prop, a named colour in CSS or a framework's
// own palette classes, and it never opens the app: that is verify-app's job.

import { existsSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const CONTRACT = ".agents/local/ui-contract.json";
const UI_FILE = /\.(?:tsx|jsx|ts|js|vue|svelte|css)$/;
const IGNORE = new Set(["node_modules", "dist", ".git", ".agents", ".claude", "worktrees"]);
const TEST_FILE = /\.(?:test|spec)\.[a-z]+$|(?:^|\/)__(?:tests|mocks|fixtures)__\/|^(?:tests?|e2e)\//;
class Usage extends Error {}

// ---------------------------------------------------------------- the contract
const text = (v) => typeof v === "string" && v.trim() !== "";
const oneOf = (...names) => [(v) => names.includes(v), `one of ${names.join(", ")}`];
const isPath = (v) => text(v) && !isAbsolute(v) && !v.includes("\\") && !v.split("/").includes("..");
const paths = (v) => Array.isArray(v) && v.every(isPath);
const PATHS = "a list of paths inside the repository; * and ** are allowed";
// field: [is it valid, what it must be, its default]. No default means the field is required.
const FIELDS = {
  stack: [text, "the locked framework and CSS approach, in words"],
  token_files: [(v) => paths(v) && v.length > 0, `${PATHS}, at least one`],
  font: [text, "the one font family"],
  primitives: [text, "the import path of the shared UI layer"],
  numerals: [...oneOf("tabular-nums"), "tabular-nums"],
  icon_pack: [(v) => v === null || text(v), "the one icon package, or null", null],
  density: [...oneOf("compact", "comfortable"), "compact"],
  variance: [...oneOf("low", "medium"), "low"],
  max_motion_ms: [(v) => Number.isFinite(v) && v >= 0 && v <= 1000, "a number from 0 to 1000", 300],
  allow_gradient_text: [(v) => typeof v === "boolean", "true or false", false],
  ui_roots: [(v) => paths(v) && v.length > 0, `${PATHS}, at least one`, ["."]],
  ignore: [paths, PATHS, []],
};

export function readContract(file) {
  if (!existsSync(file)) throw new Usage(`no UI contract at ${file}; write one first (design-ui, Setup)`);
  let raw;
  try { raw = JSON.parse(readFileSync(file, "utf8")); } catch { throw new Usage(`${file} is not valid JSON`); }
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) throw new Usage(`${file} must hold one JSON object`);
  const errors = Object.keys(raw).filter((k) => !Object.hasOwn(FIELDS, k)).map((k) => `${k} is not a contract field`);
  const contract = {};
  for (const [name, [valid, what, fallback]] of Object.entries(FIELDS)) {
    contract[name] = Object.hasOwn(raw, name) ? raw[name] : fallback;
    if (contract[name] === undefined) errors.push(`${name} is missing: ${what}`);
    else if (!valid(contract[name])) errors.push(`${name} must be ${what}`);
  }
  if (errors.length) throw new Usage(`${file} is not a valid UI contract:\n  ${errors.join("\n  ")}`);
  return contract;
}

// A path covers itself and everything below it; * stays inside one folder, ** crosses folders.
function matcher(patterns) {
  const all = patterns.map((p) => {
    const clean = p.replace(/^\.\//, "").replace(/\/+$/, "");
    if (clean === "." || clean === "") return /^/;
    const body = clean.replace(/[.+^${}()|[\]\\?]/g, "\\$&")
      .replace(/\*\*\/|\*\*|\*/g, (g) => (g === "**/" ? "(?:.*/)?" : g === "**" ? ".*" : "[^/]*"));
    return new RegExp(`^${body}(?:/|$)`);
  });
  return (path) => all.some((re) => re.test(path));
}

function listFiles(root, rel = "", out = []) {
  for (const e of readdirSync(join(root, rel), { withFileTypes: true })) {
    if (IGNORE.has(e.name)) continue;
    const path = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) listFiles(root, path, out);
    else if (e.isFile()) out.push(path);
  }
  return out.sort();
}

// ---------------------------------------------------------------- reading source text
// Blanking keeps every offset, so a finding's line stays right.
const blank = (s) => s.replace(/[^\n]/g, " ");
const COMMENT_OR_STRING = /("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\[\s\S]|[^`\\])*`)|\/\*(?:[\s\S]*?\*\/|[\s\S]*$)|(?<!:)\/\/[^\n]*/g;
const dropJsComments = (src) => src.replace(COMMENT_OR_STRING, (all, string) => (string === undefined ? blank(all) : all));
const CSS_COMMENT_OR_STRING = /("(?:\\[\s\S]|[^"\\\n])*"|'(?:\\[\s\S]|[^'\\\n])*')|\/\*(?:[\s\S]*?\*\/|[\s\S]*$)/g;
const dropCssComments = (src) => src.replace(CSS_COMMENT_OR_STRING, (all, string) => (string === undefined ? blank(all) : all));

// A .vue or .svelte file holds both: its <style> blocks are CSS, the rest is markup and script.
function split(path, src) {
  if (path.endsWith(".css")) return { css: dropCssComments(src), code: "" };
  if (!/\.(?:vue|svelte)$/.test(path)) return { css: "", code: dropJsComments(src) };
  const plain = src.replace(/<!--(?:[\s\S]*?-->|[\s\S]*$)/g, blank);
  let css = "", code = "", at = 0;
  for (const m of plain.matchAll(/(<style\b[^>]*>)([\s\S]*?)<\/style>/g)) {
    const from = m.index + m[1].length, to = from + m[2].length;
    css += blank(plain.slice(at, from)) + plain.slice(from, to);
    code += plain.slice(at, from) + blank(plain.slice(from, to));
    at = to;
  }
  return { css: dropCssComments(css), code: dropJsComments(code + plain.slice(at)) };
}

// Every `property: value` and every at-rule, each with its offset. Nested rules need no special case.
function readCss(css) {
  const declarations = [], atRules = [];
  let start = 0, depth = 0;
  const end = (at, opensBlock) => {
    const raw = css.slice(start, at), lead = raw.length - raw.trimStart().length, body = raw.trim(), offset = start + lead;
    const m = !opensBlock && body.match(/^([-\w]+)\s*:\s*([\s\S]*)$/);
    if (body.startsWith("@")) atRules.push({ body, at: offset });
    else if (m) declarations.push({ prop: m[1].toLowerCase(), value: m[2], at: offset, valueAt: offset + body.length - m[2].length });
    start = at + 1; depth = 0;
  };
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === "\\") i++;
    else if (c === '"' || c === "'") i = skipString(css, i);
    else if (c === "(") depth++;
    else if (c === ")") depth = Math.max(0, depth - 1);
    else if (depth === 0 && (c === ";" || c === "{" || c === "}")) end(i, c === "{");
  }
  end(css.length, false);
  return { declarations, atRules };
}

// The index of the closing quote, or of the opening one when it is only an apostrophe in text.
function skipString(src, i, multiline = src[i] === "`") {
  for (let j = i + 1; j < src.length; j++) {
    if (src[j] === "\\") j++;
    else if (src[j] === src[i]) return j;
    else if (src[j] === "\n" && !multiline) return i;
  }
  return i;
}
// One attribute is never this long; without a limit, broken markup makes the scan quadratic.
const LONGEST = 50000;
function skipBraces(src, i) {
  let depth = 0;
  for (let j = i; j < src.length && j < i + LONGEST; j++) {
    if (src[j] === "{") depth++;
    else if (src[j] === "}" && --depth === 0) return j;
    else if (src[j] === '"' || src[j] === "'" || src[j] === "`") j = skipString(src, j);
  }
  return -1;
}

// Opening tags with their attributes, for JSX, Vue and Svelte. `attrs` maps a name to its raw value.
function readTags(code) {
  const tags = [];
  for (const m of code.matchAll(/<([A-Za-z][\w.:-]*)(?=[\s/>])/g)) {
    const tag = { name: m[1], at: m.index, attrs: new Map(), spread: false };
    let i = m.index + m[0].length;
    for (;;) {
      while (i < code.length && /[\s/]/.test(code[i])) i++;
      if (i >= code.length || code[i] === "<") break;
      if (code[i] === ">") { tags.push(tag); break; }
      if (code[i] === "{") {
        const close = skipBraces(code, i);
        if (close < 0) break;
        const inner = code.slice(i + 1, close).trim();
        if (inner.startsWith("...")) tag.spread = true;
        else if (/^[\w$]+$/.test(inner)) tag.attrs.set(inner.toLowerCase(), { raw: `{${inner}}`, at: i });
        i = close + 1;
        continue;
      }
      const at = i;
      while (i < code.length && !/[\s=>/{}"'<]/.test(code[i])) i++;
      if (i === at) break;
      const name = code.slice(at, i);
      let j = i, raw = "";
      while (/\s/.test(code[j] ?? "")) j++;
      if (code[j] === "=") {
        j++;
        while (/\s/.test(code[j] ?? "")) j++;
        const from = j;
        if (code[j] === '"' || code[j] === "'") { const e = skipString(code, j, true); if (e === j) break; j = e + 1; }
        else if (code[j] === "{") { const e = skipBraces(code, j); if (e < 0) break; j = e + 1; }
        else while (j < code.length && !/[\s>]/.test(code[j])) j++;
        raw = code.slice(from, j);
        i = j;
      }
      if (/^v-bind$/.test(name)) tag.spread = true;
      // One name per meaning: onClick, onclick, @click, v-on:click and on:click; alt, :alt and v-bind:alt.
      const plain = name.replace(/^(?:v-on:|on:|@)/, "on").replace(/^(?:v-bind)?:/, "").replace(/[.|].*$/, "").toLowerCase();
      tag.attrs.set(plain, { raw, at, bound: /^(?:v-bind)?:/.test(name) });
    }
  }
  return tags;
}

// ---------------------------------------------------------------- the rules
const COLOR_FN = /(?<![\w.$-])(?:rgba?|hsla?|hwb|oklab|oklch|lab|lch)\(\s*[-.\d][^)]*\)?/gi;
const HEX = /#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})(?![\w-])/gi;
const dynamic = (s) => s.includes("var(") || s.includes("${");

function colorsIn(value) {
  // A url(#gradient) and a quoted string are names, not colours.
  const plain = value.replace(/url\([^)]*\)|"[^"]*"|'[^']*'/gi, blank);
  return [...plain.matchAll(HEX), ...plain.matchAll(COLOR_FN)].filter((m) => !dynamic(m[0]));
}
// In code a # also starts a link, a selector or an order number, so a hex needs a colour's place.
const NOT_A_COLOR = /(?:\b(?:href|to|src|xlink:?href)\s*=\s*\{?\s*|(?:querySelector(?:All)?|closest|matches|locator|\$)\(\s*)["'`]$|url\(["']?$/i;
const COLOR_PLACE = /["'`[,_:]$|[\w-]\($|(?:\b(?:solid|dashed|dotted|double|inset|gradient)\b[^"'`;]*|\b0|\d(?:px|rem|em|%)|\b(?:color|background|border[a-z-]*|fill|stroke|outline|shadow)\s*:)\s+$/i;
function colorsInCode(code) {
  const hex = [...code.matchAll(HEX)].filter((m) => {
    const before = code.slice(Math.max(0, m.index - 120), m.index).split("\n").at(-1);
    return COLOR_PLACE.test(before) && !NOT_A_COLOR.test(before) && !/^#\d{4}$/.test(m[0]);
  });
  return [...hex, ...[...code.matchAll(COLOR_FN)].filter((m) => !dynamic(m[0]))];
}

const ICON_LIBRARY = new RegExp(`^(?:${["@heroicons/", "@phosphor-icons/", "phosphor-react", "react-icons", "lucide",
  "@lucide/", "@tabler/icons", "@fortawesome/", "@mui/icons-material", "@material-ui/icons", "@material-design-icons/", "material-icons",
  "@mdi/", "@radix-ui/react-icons", "@ant-design/icons", "@iconify/", "@iconify-json/", "~icons/", "feather-icons", "react-feather",
  "bootstrap-icons", "react-bootstrap-icons", "@primer/octicons", "@carbon/icons", "@remixicon/", "remixicon", "@fluentui/react-icons",
  "ionicons", "boxicons", "@hugeicons/", "iconoir", "@icon-park/"].join("|")})(?=$|/|-|(?<=/))`);
const IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*|@import\s+(?:url\(\s*)?)(["'])([^"'\n]+)\1/g;

const LAYOUT = /^(?:(?:min-|max-)?(?:width|height|inline-size|block-size)|top|right|bottom|left|inset(?:-.+)?|margin(?:-.+)?|padding(?:-.+)?)$/;
const NOT_A_PROPERTY = /^(?:ease(?:-in|-out|-in-out)?|linear|step-start|step-end|allow-discrete|normal|!important)$/;
const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const inMs = (n, unit) => Number(n) * (unit.toLowerCase() === "s" ? 1000 : 1);

// What is wrong with one transition value. `prop` is transition, transition-property or transition-duration.
function transitionProblems(prop, value, limit) {
  if (/^\s*(?:none|inherit|initial|unset|revert(?:-layer)?)\b/.test(value)) return [];
  const problems = [];
  // Commas inside cubic-bezier() do not separate transitions.
  let flat = value, before;
  do { before = flat; flat = flat.replace(/([\w-]*)\([^()]*\)/g, (_, name) => (name === "var" ? " --unknown " : " ")); } while (flat !== before);
  for (const part of flat.split(",")) {
    const words = part.trim().split(/\s+/).filter(Boolean);
    const times = words.map((w) => w.match(/^(\d*\.?\d+)(ms|s)$/i)).filter(Boolean).map((m) => inMs(m[1], m[2]));
    const names = words.filter((w) => !/^[\d.]/.test(w) && !NOT_A_PROPERTY.test(w)).map(kebab);
    if (prop !== "transition-duration") {
      if (names.includes("all") || (prop === "transition" && !names.length && times.length)) problems.push("transitions every property; name transform or opacity");
      for (const n of names.filter((n) => LAYOUT.test(n))) problems.push(`transitions ${n}, which moves the layout; use transform or opacity`);
    }
    // The first time is the duration, the second the delay; a duration list holds durations only.
    if (prop !== "transition-property" && times[0] > limit) problems.push(`a ${times[0]}ms transition is over the ${limit}ms limit`);
  }
  return problems;
}
const isTransition = (prop) => prop.replace(/^-(?:webkit|moz|o)-/, "").match(/^transition(?:-property|-duration)?$/)?.[0];

const NAMED_COLOR_KEY = /color|background|fill|stroke/i;
const NO_COLOR = /^(?:transparent|currentcolor|inherit|initial|unset|none)$/i;
const UNITLESS = /^(?:opacity|z-?index|order|flex.*|font-?weight|line-?height|grid.*|column.*|zoom|scale|orphans|widows|tab-?size|aspect-?ratio|.*opacity|.*iterationcount)$/i;
// The entries of `{ a: 1, "--b": x }` or of `a: 1; b: 2`, split at the top level only.
function styleEntries(attr) {
  const raw = attr.raw.trim();
  const object = raw.match(/^\{\s*\{([\s\S]*)\}\s*\}$/)?.[1] ?? (attr.bound ? raw.match(/^["']\s*\{([\s\S]*)\}\s*["']$/)?.[1] : undefined);
  const css = object === undefined && !attr.bound && /^["']/.test(raw) ? raw.slice(1, -1) : undefined;
  const body = object ?? css;
  if (body === undefined) return [];
  const parts = [];
  let depth = 0, from = 0;
  for (let i = 0; i <= body.length; i++) {
    if (i === body.length || (depth === 0 && body[i] === (css === undefined ? "," : ";"))) { parts.push(body.slice(from, i)); from = i + 1; }
    else if (/[({[]/.test(body[i])) depth++;
    else if (/[)}\]]/.test(body[i])) depth--;
    else if (/["'`]/.test(body[i])) i = skipString(body, i);
  }
  return parts.map((p) => p.match(/^\s*["'`[]*([-\w$]+)["'`\]]*\s*:\s*([\s\S]*?)\s*$/)).filter(Boolean).map((m) => ({ key: m[1], value: m[2], css: css !== undefined }));
}
function inlineHack({ key, value, css }) {
  if (key.startsWith("--")) return null;
  if ([...value.matchAll(HEX), ...value.matchAll(COLOR_FN)].some((m) => !dynamic(m[0]))) return `${key} holds a colour`;
  const literal = css ? value : value.match(/^(["'`])([^"'`$]*)\1$/)?.[2];
  if (NAMED_COLOR_KEY.test(key) && literal !== undefined && /^[a-z]+$/i.test(literal) && !NO_COLOR.test(literal)) return `${key} holds a colour`;
  if (/(?<![\w.])(?!0+(?:\.0+)?px)[\d.]+px\b/.test(value)) return `${key} holds pixels`;
  if (!css && /^-?[\d.]+$/.test(value) && Number(value) !== 0 && !UNITLESS.test(key)) return `${key} holds pixels`;
  return null;
}

const CLASS_START = "(?<![\\w-])";
function classProblems(code, contract, report) {
  for (const m of code.matchAll(new RegExp(`${CLASS_START}transition-(all(?![\\w-])|\\[[^\\]\\s]+\\])`, "g"))) {
    const names = m[1].replace(/^\[|\]$/g, "").replaceAll("_", " ");
    for (const p of transitionProblems("transition-property", names, contract.max_motion_ms)) report(m.index, "motion", p);
  }
  for (const m of code.matchAll(new RegExp(`${CLASS_START}duration-(?:(\\d+)(?![\\w-])|\\[(\\d*\\.?\\d+)(ms|s)\\])`, "g"))) {
    const ms = m[1] ? Number(m[1]) : inMs(m[2], m[3]);
    if (ms > contract.max_motion_ms) report(m.index, "motion", `a ${ms}ms transition is over the ${contract.max_motion_ms}ms limit`);
  }
  if (!contract.allow_gradient_text) for (const m of code.matchAll(new RegExp(`${CLASS_START}bg-clip-text(?![\\w-])`, "g"))) report(m.index, "gradient-text", GRADIENT);
}
const GRADIENT = "gradient text; use one semantic text colour";
const RAW = (s) => `${s.trim()} is a raw colour; use a semantic token`;

function checkCss(css, contract, report) {
  const { declarations, atRules } = readCss(css);
  let motion = atRules.find((r) => /^@(?:-webkit-)?keyframes\b/i.test(r.body))?.at;
  for (const d of declarations) {
    for (const m of colorsIn(d.value)) report(d.valueAt + m.index, "raw-color", RAW(m[0]));
    const prop = isTransition(d.prop);
    if (prop) {
      for (const p of transitionProblems(prop, d.value, contract.max_motion_ms)) report(d.at, "motion", p);
      if (!/^\s*none\b/.test(d.value)) motion = Math.min(motion ?? Infinity, d.at);
    }
    if (!contract.allow_gradient_text && /^(?:-webkit-)?background-clip$/.test(d.prop) && /\btext\b/.test(d.value)) report(d.at, "gradient-text", GRADIENT);
  }
  for (const r of atRules) if (/^@apply\b/.test(r.body)) classProblems(r.body, contract, (at, ...rest) => report(r.at + at, ...rest));
  return motion;
}

const KEYS = ["onkeydown", "onkeyup", "onkeypress"];
const unquote = (raw) => raw.replace(/^\{?\s*["'`]|["'`]\s*\}?$/g, "");
function checkTags(code, report) {
  const labels = [...code.matchAll(/<(\/?)label(?=[\s/>])/gi)].map((m) => ({ at: m.index, opens: !m[1] }));
  let next = 0;
  for (const { name, at, attrs, spread } of readTags(code)) {
    while (next < labels.length && labels[next].at < at) next++;
    const inLabel = labels[next - 1]?.opens;
    if (attrs.has("style")) {
      const style = attrs.get("style");
      for (const why of styleEntries(style).map(inlineHack).filter(Boolean)) report(style.at, "inline-style", `inline ${why}; use a token, a class or a --variable`);
    }
    // A spread may carry the missing attribute, so nothing can be said about it.
    if (spread) continue;
    if ((name === "div" || name === "span") && attrs.has("onclick")) {
      const role = unquote(attrs.get("role")?.raw ?? "");
      const decorative = role === "presentation" || role === "none";
      if (!decorative && !(role && KEYS.some((k) => attrs.has(k)))) report(at, "a11y", `a clickable ${name} needs a role and a key handler; use a button`);
    }
    if (name === "img" && !attrs.has("alt")) report(at, "a11y", 'an img needs alt, or alt="" when it only decorates');
    if (name === "input" && !attrs.has("hidden") && !/^(?:hidden|submit|reset|button)$/.test(unquote(attrs.get("type")?.raw ?? ""))) {
      const named = ["id", "aria-label", "aria-labelledby"].some((a) => attrs.has(a));
      if (!named && !inLabel) report(at, "a11y", "an input needs a label: wrap it, or give it an id or an aria-label");
    }
  }
}

function checkCode(code, contract, report) {
  for (const m of colorsInCode(code)) report(m.index, "raw-color", RAW(m[0]));
  classProblems(code, contract, report);
  for (const m of code.matchAll(/(?<![\w$.])(transition(?:-property|-duration|Property|Duration)?)["']?\s*:\s*(?:(["'`])([^"'`\n]*)\2|([^"'`;{}\n]{1,300});)/g)) {
    const prop = kebab(m[1]), value = m[3] ?? m[4];
    // `transition` is also a common option name; only a value with a time in it is CSS.
    if (prop === "transition" && !/\d(?:ms|s)\b/.test(value)) continue;
    for (const p of transitionProblems(prop, value.replace(/\$\{[^}]*\}/g, "var()"), contract.max_motion_ms)) report(m.index, "motion", p);
  }
  if (!contract.allow_gradient_text) {
    for (const m of code.matchAll(/\b(?:Webkit|webkit)?[bB]ackgroundClip["']?\s*:\s*["'`]text["'`]|(?<![\w-])(?:-webkit-)?background-clip\s*:\s*text\b/g)) report(m.index, "gradient-text", GRADIENT);
  }
  checkTags(code, report);
}

function checkImports(source, contract, report) {
  if (contract.icon_pack === null) return;
  const pack = contract.icon_pack.replace(/\/\*?$/, "");
  for (const m of source.matchAll(IMPORT)) {
    const from = m[2];
    if (ICON_LIBRARY.test(from) && from !== pack && !from.startsWith(`${pack}/`)) report(m.index, "icon-pack", `${from} is not the approved icon pack (${contract.icon_pack})`);
  }
}

// ---------------------------------------------------------------- the whole project
function lineFinder(source) {
  const starts = [0];
  for (let i = source.indexOf("\n"); i >= 0; i = source.indexOf("\n", i + 1)) starts.push(i + 1);
  return (at) => {
    let low = 0, high = starts.length;
    while (high - low > 1) { const mid = (low + high) >> 1; if (starts[mid] <= at) low = mid; else high = mid; }
    return low + 1;
  };
}

export function checkUi(root, contract) {
  const all = listFiles(root);
  const [isToken, inRoots, isIgnored] = [contract.token_files, contract.ui_roots, contract.ignore].map(matcher);
  const stale = [["token_files", contract.token_files], ["ui_roots", contract.ui_roots]]
    .flatMap(([field, list]) => list.filter((p) => !all.some(matcher([p]))).map((p) => `${field}: ${p} matches no file`));
  if (stale.length) throw new Usage(`the UI contract is out of date:\n  ${stale.join("\n  ")}`);
  const files = all.filter((f) => UI_FILE.test(f) && inRoots(f) && !isToken(f) && !isIgnored(f) && !TEST_FILE.test(f));
  if (!files.length) throw new Usage("no UI file to check under ui_roots, so this proves nothing");

  const findings = [], moving = [];
  // A reduced-motion guard often sits beside the tokens, so those files count for it, and only for it.
  let guarded = all.filter((f) => UI_FILE.test(f) && isToken(f)).some((f) => split(f, readFileSync(join(root, f), "utf8")).css.includes("prefers-reduced-motion"));
  for (const file of files) {
    const source = readFileSync(join(root, file), "utf8");
    const { css, code } = split(file, source);
    const lineOf = lineFinder(source);
    const report = (at, rule, message) => findings.push({ file, line: lineOf(at), rule, message });
    for (const part of [css, code]) checkImports(part, contract, report);
    checkCode(code, contract, report);
    const motion = checkCss(css, contract, report);
    guarded ||= css.includes("prefers-reduced-motion");
    if (motion !== undefined) moving.push(() => report(motion, "reduced-motion", "this file moves things and no scanned CSS has a prefers-reduced-motion rule"));
  }
  if (!guarded) for (const add of moving) add();
  const order = new Map(files.map((f, i) => [f, i]));
  findings.sort((a, b) => order.get(a.file) - order.get(b.file) || a.line - b.line);
  return { findings, files: files.length };
}

// ---------------------------------------------------------------- the command line
// A file name may hold control characters; printed raw, they could rewrite the terminal.
const printable = (s) => s.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, "?");

export function run(argv) {
  const opts = { root: ".", contract: CONTRACT };
  for (let i = 0; i < argv.length; i += 2) {
    const name = argv[i].slice(2);
    if (!argv[i].startsWith("--") || !Object.hasOwn(opts, name) || !text(argv[i + 1])) throw new Usage("usage: ui-check.mjs --root <repo> [--contract <file>]");
    opts[name] = argv[i + 1];
  }
  const root = resolve(opts.root);
  if (!existsSync(root)) throw new Usage(`no folder at ${root}`);
  const contract = readContract(resolve(root, opts.contract));
  const { findings, files } = checkUi(root, contract);
  const lines = findings.map((f) => printable(`${f.file}:${f.line} ${f.rule}: ${f.message}`));
  if (contract.icon_pack === null) lines.push("icon imports not checked: the contract names no icon_pack");
  lines.push(`${findings.length ? "✗" : "✓"} ${findings.length} finding${findings.length === 1 ? "" : "s"} in ${files} file${files === 1 ? "" : "s"}; source text only, so also run the app (verify-app)`);
  return { findings, lines };
}

let direct = false;
try { direct = realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]); } catch {}
if (direct) {
  try {
    const { findings, lines } = run(process.argv.slice(2));
    console.log(lines.join("\n"));
    process.exitCode = findings.length ? 1 : 0;
  } catch (e) {
    // A file that cannot be read is not a clean result either.
    if (!(e instanceof Usage) && !e.code) throw e;
    console.error(e.message.split("\n").map(printable).join("\n"));
    process.exitCode = 2;
  }
}
