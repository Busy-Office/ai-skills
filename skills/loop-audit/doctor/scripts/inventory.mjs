#!/usr/bin/env node
// loop-audit#doctor inventory: find the files that govern a scheduled autonomous
// loop and run the cheap, mechanical checks. Evidence only — no judgment.
//
// Usage: node inventory.mjs [repoPath] [--json-only]
//        node inventory.mjs --self-test
//
// Read-only. Never runs anything in the target repo except `git log`/`git show`.

import { readFileSync, existsSync, readdirSync, statSync, realpathSync } from "node:fs";
import { join, relative, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";

const HERE = dirname(fileURLToPath(import.meta.url));
// Records of what happened — logs, archives, dated notes, earlier reviews —
// mention old cadences and old paths; they are not the loop's current design.
const HISTORY_RE = /(^|\/)(\.roundtable\/|[^/]*archive[^/]*|[^/]*loop-log[^/]*|CHANGELOG[^/]*|history\/)|-\d{4}-\d{2}-\d{2}[^/]*\.md$/i;
const IGNORE = new Set(["node_modules", ".git", "dist", "build", "__archived", "graphify-out", ".next", "coverage", "vendor", "worktrees"]);

function walk(root, maxDepth = 6) {
  const out = [];
  const rec = (dir, depth) => {
    if (depth > maxDepth) return;
    let ents; try { ents = readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      if (e.isDirectory()) { if (!IGNORE.has(e.name)) rec(join(dir, e.name), depth + 1); }
      else out.push(relative(root, join(dir, e.name)));
    }
  };
  rec(root, 0);
  return out;
}

export function inventory(repoPath, opts = {}) {
  let { git = true, system = true } = opts;
  const t0 = Date.now();
  const read = (p) => { try { return readFileSync(join(repoPath, p), "utf8"); } catch { return null; } };
  // Names and headings from the repository go to git as arguments, never through a shell.
  const gitOut = (...args) => execFileSync("git", ["--literal-pathspecs", ...args], { cwd: repoPath, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64e6 }).trim();
  // History belongs to the target only if it is its own repository; a folder
  // inside another repo would otherwise report that repo's commits as its own.
  if (git) { try { git = realpathSync(gitOut("rev-parse", "--show-toplevel")) === realpathSync(repoPath); } catch { git = false; } }
  const files = walk(repoPath);
  const abs = (p) => join(repoPath, p);

  const out = {
    repoPath, collectedAt: new Date().toISOString(),
    triggers: [], drivers: [], docs: [], skills: [], agents: [], stateFiles: [],
    checks: { repeatedSentences: [], danglingRefs: [], numberDisagreements: [], sentinels: [], swallowedErrors: [], singleOsDrivers: [], loadedFiles: [] },
    warnings: [],
  };

  // ------------------------------------------------------------ triggers
  for (const f of files.filter((f) => /^\.github\/workflows\/.*\.ya?ml$/.test(f))) {
    const t = read(f); const m = t?.match(/^\s*schedule:\s*\n(?:\s*-\s*cron:\s*['"]?([^'"\n]+)['"]?\s*\n?)+/m);
    if (m) out.triggers.push({ kind: "github-schedule", file: f, cadence: [...t.matchAll(/-\s*cron:\s*['"]?([^'"\n]+)/g)].map((x) => x[1].trim()) });
  }
  if (system) {
    try { for (const l of execFileSync("crontab", ["-l"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim().split("\n")) if (l.includes(basename(repoPath)) || l.includes(repoPath)) out.triggers.push({ kind: "crontab", line: l.trim() }); } catch { /* none */ }
    const la = join(homedir(), "Library/LaunchAgents");
    if (existsSync(la)) for (const p of readdirSync(la)) { const t = read.call(null, "") ?? ""; try { const body = readFileSync(join(la, p), "utf8"); if (body.includes(repoPath) || body.includes(basename(repoPath))) out.triggers.push({ kind: "launchd", file: join(la, p), interval: body.match(/StartInterval<\/key>\s*<integer>(\d+)/)?.[1] ?? (body.includes("StartCalendarInterval") ? "calendar" : null) }); } catch { /* ignore */ } }
  }
  // Claude Code loop/schedule mentions in docs
  for (const f of files.filter((f) => /\.md$/.test(f))) {
    const t = read(f); if (!t) continue;
    for (const m of t.matchAll(/\/loop\s+(\d+[smh])/g)) out.triggers.push({ kind: "claude-loop-interval", file: f, cadence: m[1] });
    // Cloud routines / scheduled agents are declared outside the repo; the governing docs usually name them.
    // Only governing files count — grill notes and research files mention "routine" constantly.
    if (!HISTORY_RE.test(f) && /(^|\/)(CLAUDE|AGENTS|LOOPS?[-_A-Z]*|LOOP-[A-Z-]+|ORCHESTRATOR[-_A-Z]*|RESUME|README)\.md$/i.test(f))
      for (const m of t.matchAll(/(?:\/schedule(?![\/\w-])|scheduled (?:agent|routine)|cloud routine|routine (?:fires|wakes|runs)|ScheduleWakeup)[^\n]{0,120}/gi)) out.triggers.push({ kind: "cloud-routine-mention", file: f, line: lineOf(t, m.index), text: m[0].slice(0, 140) });
    if (!HISTORY_RE.test(f) && /(^|\/)(CLAUDE|AGENTS|LOOPS?[-_A-Z]*|LOOP-[A-Z-]+|ORCHESTRATOR[-_A-Z]*|RESUME|README)\.md$/i.test(f))
      for (const m of t.matchAll(/(?:tick|wake|cadence|interval)[^\n.]{0,40}?\b(?:every|each|per)\s+(\d+)\s*(?:-|\s)?(min(?:ute)?s?|hours?|h\b)/gi)) out.triggers.push({ kind: "documented-cadence", file: f, cadence: `${m[1]} ${m[2]}`, line: lineOf(t, m.index) });
  }

  // Claude Code's /loop and scheduled tasks leave a lock file; some loops keep a dispatcher marker.
  if (files.includes(".claude/scheduled_tasks.lock")) out.triggers.push({ kind: "claude-scheduled-tasks-lock", file: ".claude/scheduled_tasks.lock" });
  for (const f of files.filter((f) => /(^|\/)DISPATCHER(\.\w+)?$/.test(f))) out.triggers.push({ kind: "dispatcher-file", file: f });

  // ------------------------------------------------------------ drivers
  for (const f of files.filter((f) => /\.(sh|ps1|py|mjs|js|ts)$/.test(f) && !/test|spec|node_modules/.test(f))) {
    const t = read(f); if (!t || t.length > 400e3) continue;
    const callsClaude = /\bclaude\s+(-p|--print)/.test(t) || /\bclaude\b.*\/loop/.test(t);
    const loops = /\bwhile\s+(true|\$|\[|:)|\bfor\s+.*\bin\b.*\.\./.test(t) || /for\s*\(\s*\$i|foreach|range\(/.test(t);
    const sleeps = /\bsleep\b|Start-Sleep|time\.sleep/.test(t);
    const namedLikeDriver = /(^|\/)(loop(-run|-driver)?|orchestrat\w*|tick|wake)\.(sh|ps1|py|mjs|js|ts)$/i.test(f);
    if (callsClaude || namedLikeDriver || (loops && sleeps && /loop|tick|wake/i.test(f + t.slice(0, 2000)))) {
      const stops = [...t.matchAll(/(STATUS:\s*[A-Z-]+|MVP-COMPLETE|NEEDS-HUMAN|budget\.exhausted|exit\s+[01])/g)].map((m) => m[1]);
      out.drivers.push({ file: f, callsClaude, loops, sleeps, stopMarkers: [...new Set(stops)], lines: lineCount(t) });
      const sw = [...t.matchAll(/\|\|\s*true|2>\s*\/dev\/null|-ErrorAction\s+SilentlyContinue|except\s*:\s*pass/g)];
      if (sw.length) out.checks.swallowedErrors.push({ file: f, count: sw.length, lines: sw.slice(0, 5).map((m) => lineOf(t, m.index)) });
    }
  }
  for (const d of out.drivers.filter((d) => d.file.endsWith(".ps1"))) {
    const stem = d.file.replace(/\.ps1$/, "");
    if (!files.some((f) => f === stem + ".sh" || f === stem + ".py" || f === stem + ".mjs")) out.checks.singleOsDrivers.push({ file: d.file, note: "PowerShell-only driver; no .sh/.py sibling" });
  }

  // ------------------------------------------------------------ docs, skills, agents
  // (instructed scripts are collected after the governing docs are known, below)
  const docRe = /(^|\/)(LOOPS?([-_][A-Z-]+)?|LOOP-[A-Z-]+|ORCHESTRATOR[-_A-Z]*|DEFINITION-OF-DONE|HUMAN-GATES-LOG|RESUME|DoD)\.md$/i;
  for (const f of files) {
    if (docRe.test(f)) out.docs.push(docEntry(f, read(f)));
    else if (/(^|\/)(CLAUDE|AGENTS)\.md$/.test(f)) { const t = read(f); const secs = loopSections(t); if (secs.length) out.docs.push({ ...docEntry(f, t), loopSections: secs }); }
    else if (/\.claude\/skills\/[^/]*(loop|orchestrat|tick|routine)[^/]*\/SKILL\.md$/i.test(f) || /\.claude\/commands\/[^/]*(loop|tick)[^/]*\.md$/i.test(f) || /\.agents\/skills\/[^/]*loop[^/]*\/SKILL\.md$/i.test(f)) out.skills.push(docEntry(f, read(f)));
    else if (/\.claude\/agents\/[^/]+\.md$/.test(f)) { const t = read(f) ?? ""; out.agents.push({ file: f, name: basename(f, ".md"), tools: t.match(/^tools:\s*(.+)$/m)?.[1] ?? null, readOnly: /^tools:.*$/m.test(t) && !/Write|Edit|Bash/.test(t.match(/^tools:.*$/m)?.[0] ?? "") }); }
    else if (/docs\/specs\/LOOP_CONTRACT|loop-orchestrator\.md$|LOOP_CONTRACT/i.test(f)) out.docs.push(docEntry(f, read(f)));
  }
  // optional per-project manifest: .claude/loop-doctor.json { intent, queue: [...], governing: [...] }
  let manifest = {};
  try { manifest = JSON.parse(read(".claude/loop-doctor.json") ?? "{}"); } catch { out.warnings.push(".claude/loop-doctor.json is not valid JSON — ignored."); }
  out.manifest = Object.keys(manifest).length ? manifest : null;
  for (const g of manifest.governing ?? []) if (files.includes(g) && !out.docs.some((d) => d.file === g)) out.docs.push({ ...docEntry(g, read(g)), pinned: true });

  // purpose anchor: the project's stated *why* — wherever it lives. Manifest wins; then common file names; then a section.
  out.intent = null;
  let intentFile = manifest.intent && (files.includes(manifest.intent) || existsSync(abs(manifest.intent.split("#")[0]))) ? manifest.intent
    : files.find((f) => /^(intent|INTENT|OBJECTIVE|CHARTER|VISION|PURPOSE|CONTEXT)\.md$/.test(f)) ?? files.find((f) => /^docs\/(intent|INTENT|OBJECTIVE|CHARTER|VISION|PURPOSE|CONTEXT)\.md$/.test(f)) ?? null;
  if (manifest.intent && !intentFile) out.warnings.push(`manifest names intent "${manifest.intent}" but it does not exist.`);
  // Intent is sometimes a section, not a file: "## Objective — …" at the top of the roadmap or README.
  if (!intentFile) for (const f of ["ROADMAP.md", "docs/ROADMAP.md", "README.md", "CLAUDE.md"]) { const t = read(f); const m = t?.match(/^##\s+(Objective|Intent|Purpose|Mission|North star)\b.*$/mi); if (m) { intentFile = `${f}#${m[1]}`; break; } }
  if (intentFile || out.docs.length) {
    const govNames = [...out.docs, ...out.skills].map((d) => d.file);
    const refs = [];
    const needle = !intentFile ? "(intent\\.md|## Objective)" : intentFile.includes("#") ? `\\b${escapeRe(intentFile.split("#")[1])}\\b` : escapeRe(basename(intentFile));
    for (const g of govNames) { if (intentFile && g === intentFile.split("#")[0]) continue; const t = read(g) ?? ""; const m = t.match(new RegExp(needle, "i")); if (m) refs.push({ file: g, line: lineOf(t, m.index) }); }
    const objectiveStep = govNames.some((g) => /objective (loop|review)|re-?plan|empty queue|queue (is|runs|becomes) (empty|dry)|no unblocked|nothing (left|to do)|steady state/i.test(read(g) ?? ""));
    let agentWrites = null;
    if (git && intentFile) {
      try {
        const [file, section] = intentFile.split("#");
        // A section's history, not the whole file's: git log -L over the heading's next 40 lines.
        const args = section ? ["-s", "--no-textconv", "--format=%an", "-L", `/^##* *${section.replace(/["\\/]/g, "")}/,+40:${file}`] : ["--format=%an", "--", file];
        const authors = gitOut("log", ...args).split("\n").filter((x) => x && !/^(diff|---|\+\+\+|@@)/.test(x));
        agentWrites = { commits: authors.length, authors: [...new Set(authors)].slice(0, 5) };
      } catch { /* none */ }
    }
    out.intent = { file: intentFile, referencedBy: refs, emptyQueueOrObjectiveRule: objectiveStep, history: agentWrites };
  }

  // Scripts the governing rules tell the agent to run each tick — the driver of
  // a loop that has no driver file of its own.
  out.instructedScripts = [];
  {
    const seen = new Map();
    for (const d of [...out.docs, ...out.skills]) {
      const t = read(d.file) ?? "";
      for (const m of t.matchAll(/(?<![\w/])((?:[\w.-]+\/)*[\w.-]+\.(?:py|mjs|js|sh|ts|ps1))(?![\w])/g)) {
        const ref = m[1].replace(/^\.\//, "");
        const hit = files.find((f) => f === ref || f.endsWith("/" + ref));
        if (!hit || /test|spec/.test(hit)) continue;
        if (!seen.has(hit)) seen.set(hit, []);
        if (seen.get(hit).length < 3) seen.get(hit).push({ file: d.file, line: lineOf(t, m.index) });
      }
    }
    for (const f of files.filter((f) => /(^|\/)(loops?|tick|wake)\/[^/]+\.(py|mjs|js|sh|ts)$/.test(f) && !/test|spec/.test(f))) if (!seen.has(f)) seen.set(f, []);
    for (const [f, namedIn] of seen) if (!out.drivers.some((d) => d.file === f)) out.instructedScripts.push({ file: f, lines: lineCount(read(f) ?? ""), namedIn });
    out.instructedScripts = out.instructedScripts.slice(0, 40);
  }

  // Earlier loop reviews in the target: listed so the reviewer can stay blind to them.
  out.priorReviews = files.filter((f) => /loop-doctor|LOOP-REVIEW|rescore/i.test(basename(f)) && /\.md$/.test(f));

  // what a tick actually loads: CLAUDE.md, @-imports, loop skills
  const claude = read("CLAUDE.md");
  if (claude) { out.checks.loadedFiles.push("CLAUDE.md"); for (const m of claude.matchAll(/^@([\w./-]+)/gm)) out.checks.loadedFiles.push(m[1]); }
  for (const s of out.skills) out.checks.loadedFiles.push(s.file);

  // ------------------------------------------------------------ state files
  const govText = [...out.docs, ...out.skills].map((d) => read(d.file) ?? "").join("\n") + out.drivers.map((d) => read(d.file) ?? "").join("\n");
  const stateCandidates = new Set();
  for (const m of govText.matchAll(/([\w./-]*(?:STATUS|QUEUE|STATE|LOG|RESUME|BACKLOG|ROADMAP|journal|loop-log|metrics)[\w.-]*\.(?:md|jsonl?|db|yaml))/gi)) stateCandidates.add(m[1].replace(/^\.\//, ""));
  // Whatever the wake is told to read, whatever it's called — these are read first.
  const readOrder = new Set();
  // Each cue starts its own 300-character window, so one window can't swallow the next cue.
  for (const cue of govText.matchAll(/read(?:s)?\s+first|read first|read the handover|step 0\b|at (?:each )?wake|each wake|on wake/gi))
    for (const m of govText.slice(cue.index, cue.index + 300).matchAll(/([\w./-]+\.(?:md|jsonl?|yaml))/g)) if (!/^(CLAUDE|AGENTS)\.md$/i.test(basename(m[1])) && !HISTORY_RE.test(m[1])) { const c = m[1].replace(/^\.\//, ""); stateCandidates.add(c); readOrder.add(basename(c)); }
  const seenState = new Set();
  for (const c of stateCandidates) {
    const p = files.find((f) => f === c || f.endsWith("/" + c) || basename(f) === basename(c));
    if (!p || seenState.has(p)) continue; seenState.add(p);
    const t = read(p); if (t == null) continue;
    const lines = lineCount(t);
    const entry = { file: p, lines, bytes: Buffer.byteLength(t), readFirst: readOrder.has(basename(p)) || /read(s)?\s+(this|it|[`'"]?[\w./-]*\/?[\w.-]*[`'"]?)\s+first|read first/i.test(govText) && new RegExp(escapeRe(basename(p)) + "[^\\n]{0,80}first|first[^\\n]{0,80}\\n?[^\\n]{0,80}" + escapeRe(basename(p)), "i").test(govText), growth: null, sentinels: [] };
    if (git && !HISTORY_RE.test(p)) { try { const shas = gitOut("log", "--format=%h", "-n", "8", "--", p).split("\n").filter(Boolean); const pts = []; for (const s of shas.reverse()) { try { pts.push({ sha: s, lines: gitOut("show", "--no-textconv", `${s}:${p}`).split("\n").length }); } catch { /* skip */ } } if (pts.length > 1) entry.growth = { first: pts[0], last: pts.at(-1), delta: pts.at(-1).lines - pts[0].lines, points: pts.length }; } catch { /* no history */ } }
    // sentinels: terminal markers followed by more content
    const sent = [...t.matchAll(/^(?:#+\s*)?(?:\*\*)?STATUS:\s*([A-Z][A-Z-]+)/gm)].map((m) => ({ line: lineOf(t, m.index), value: m[1] }));
    if (sent.length) {
      const lastTerminalIdx = sent.map((s, i) => (/COMPLETE|DONE|HALT|FINISHED|STOPPED/.test(s.value) ? i : -1)).filter((i) => i >= 0).pop();
      if (lastTerminalIdx != null) { const term = sent[lastTerminalIdx]; const after = t.split("\n").slice(term.line).filter((l) => l.trim() && !l.startsWith("#") && !l.startsWith(">")).length; if (after > 0) out.checks.sentinels.push({ file: p, terminal: term, entriesAfter: after, note: "content appended after a terminal sentinel — a driver that greps for it is permanently tripped" }); }
      entry.sentinels = sent;
    }
    out.stateFiles.push(entry);
  }

  // ------------------------------------------------------------ repeated sentences across governing files
  const govFiles = [...new Set([...out.docs, ...out.skills].map((d) => d.file))];
  const bySentence = new Map();
  for (const f of govFiles) {
    const t = read(f) ?? "";
    const seen = new Set();
    for (const s of t.replace(/```[\s\S]*?```/g, "").split(/(?<=[.!?])\s+|\n+/)) {
      const norm = s.replace(/[`*_>|#-]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
      if (norm.length < 60 || seen.has(norm)) continue; seen.add(norm);
      (bySentence.get(norm) ?? bySentence.set(norm, []).get(norm)).push({ file: f, line: lineOf(t, t.indexOf(s.trim().slice(0, 40))) });
    }
  }
  for (const [norm, where] of bySentence) if (new Set(where.map((w) => w.file)).size > 1) out.checks.repeatedSentences.push({ sentence: norm.slice(0, 140), where });
  out.checks.repeatedSentences.sort((a, b) => b.where.length - a.where.length);
  out.checks.repeatedSentences = out.checks.repeatedSentences.slice(0, 40);

  // ------------------------------------------------------------ dangling references
  for (const f of govFiles.filter((f) => !HISTORY_RE.test(f) && !/(^|\/)[^/]*(LOG|STATUS)[^/]*\.md$/i.test(f))) {
    const t = read(f) ?? "";
    for (const m of t.matchAll(/(?<![\w@/])((?:\.{1,2}\/)?(?:[\w.-]+\/)+[\w.-]+\.(?:md|sh|ps1|py|mjs|js|ts|ya?ml|json|sql|db))(?![\w/])/g)) {
      const ref = m[1].replace(/^\.\//, "");
      if (/^https?:|node_modules|\$\{|<|>|\*/.test(ref)) continue;
      if (ref.split("/").slice(0, -1).some((seg) => /\.\w{1,5}$/.test(seg))) continue; // "a.ts/b.ts" is prose listing alternatives, not a path
      if (/^(dist|build|logs?|out|\.cache|coverage|tmp)\//.test(ref)) continue;      // build outputs are generated, not referenced sources
      const cands = [ref, join(dirname(f), ref), ref.replace(/^\.\.\//, "")];
      if (cands.some((c) => existsSync(abs(c)))) continue;
      // Same trailing path exists elsewhere → probably moved or written relative to another root; report as such, not as dead.
      const tail = ref.split("/").slice(-2).join("/");
      const elsewhere = files.find((x) => x.endsWith("/" + tail) || x === tail);
      out.checks.danglingRefs.push({ file: f, line: lineOf(t, m.index), ref, ...(elsewhere ? { existsAt: elsewhere } : {}) });
    }
  }
  const dedup = new Map(); for (const d of out.checks.danglingRefs) { const k = d.file + "|" + d.ref; if (!dedup.has(k)) dedup.set(k, d); } out.checks.danglingRefs = [...dedup.values()].slice(0, 60);

  // ------------------------------------------------------------ section map + rules digest
  // What the reviewer reads instead of whole playbooks. The section map gives
  // every heading's line range and whether the loaded rules point at it; the
  // digest is the lines that govern behavior, with file:line. A review works
  // from these and opens a file only to confirm a finding's citation.
  const NORMATIVE = /\b(must|never|always|only|do not|don't|stop|halt|max(?:imum)?|at most|every \d+|cap(?:ped|s)?|budget|gate[sd]?|owner|refuse[sd]?|forbid\w*|require[sd]?|exactly one|one-way|verif\w+|escalat\w+)\b/i;
  const loadedText = [...new Set(out.checks.loadedFiles)].map((f) => read(f) ?? "").join("\n");
  out.sections = {};
  out.rulesDigest = [];
  const perFileCap = 150, totalCap = 400;
  for (const f of govFiles.filter((f) => !HISTORY_RE.test(f))) {
    const t = read(f) ?? "";
    const lines = t.split("\n");
    const heads = [];
    let fence = false;
    lines.forEach((l, i) => {
      if (/^\s*```/.test(l)) { fence = !fence; return; }
      const h = !fence && l.match(/^(#{1,6})\s+(.+)$/);
      if (h) heads.push({ level: h[1].length, title: h[2].trim().slice(0, 100), start: i + 1 });
    });
    heads.forEach((h, k) => {
      const next = heads.slice(k + 1).find((x) => x.level <= h.level);
      h.end = next ? next.start - 1 : lineCount(t);
      h.lines = h.end - h.start + 1;
      const step = h.title.match(/^(step\s+\d+[a-z]?)\b/i)?.[1];
      // A file's own title (the H1) says nothing about which part a tick uses.
      // The start of every tick is used whether or not the rules name it.
      const tickStart = /^(step\s*0\w*\b|wake\b|.*\bwake prompt\b|.*\bread the handover\b|.*\bbefore any other\b|.*\bfirst,)/i.test(h.title);
      h.referenced = tickStart ? true : h.level === 1 ? false
        : f !== "CLAUDE.md" && !out.checks.loadedFiles.includes(f)
          ? new RegExp(escapeRe(step ?? h.title.split(/\s+[—–-]\s+/)[0]), "i").test(loadedText)
          : true;
    });
    // The narrowest referenced sections: a referenced parent whose child is also referenced defers to the child.
    heads.forEach((h) => { h.leaf = h.referenced && !heads.some((c) => c !== h && c.referenced && c.start > h.start && c.end <= h.end); });
    out.sections[f] = heads.map(({ level, title, start, end, lines, referenced, leaf }) => ({ level, title, start, end, lines, referenced, used: leaf }));
    // Digest order: lines in the sections the tick uses first, then the rest of the file.
    const inUsed = (i) => heads.some((h) => h.leaf && i + 1 >= h.start && i + 1 <= h.end);
    const fenced = []; fence = false;
    lines.forEach((l, i) => { if (/^\s*```/.test(l)) { fence = !fence; fenced[i] = true; } else fenced[i] = fence; });
    const pickable = (i) => !fenced[i] && !/^\s*#/.test(lines[i]) && lines[i].trim().length >= 20 && NORMATIVE.test(lines[i]);
    const order = [...lines.keys()].filter(inUsed).concat([...lines.keys()].filter((i) => !inUsed(i)));
    let n = 0;
    for (const i of order) {
      if (n >= perFileCap || out.rulesDigest.length >= totalCap) break;
      if (pickable(i)) { out.rulesDigest.push({ file: f, line: i + 1, used: inUsed(i), text: lines[i].trim().replace(/\s+/g, " ").slice(0, 160) }); n++; }
    }
  }
  out.digestTruncated = out.rulesDigest.length >= totalCap;

  // ------------------------------------------------------------ number disagreements for the same phrase
  const numByKey = new Map();
  const numRe = /\b(every|max(?:imum)?|at most|≤|<=|no more than|up to|after|within)\s*(\d+)(?:st|nd|rd|th)?\s*([a-z-]+(?:\s+[a-z-]+)?)/gi;
  for (const f of govFiles) {
    const t = read(f) ?? "";
    for (const m of t.matchAll(numRe)) {
      if (/^(min|hour)/i.test(m[3])) continue; // time units are handled as cadence below
      const key = `${m[1].toLowerCase().replace(/maximum/, "max")} … ${m[3].toLowerCase().replace(/s$/, "")}`;
      (numByKey.get(key) ?? numByKey.set(key, []).get(key)).push({ file: f, line: lineOf(t, m.index), value: Number(m[2]), text: m[0] });
    }
    // Cadence only where the sentence is about the schedule — bare "37 minutes" in a log line is a duration, not a cadence.
    for (const m of t.matchAll(/\b(?:every|each|tick(?:s)?|wake(?:s)?|cadence|interval)\b[^\n.]{0,40}?\b(\d+)\s*(min(?:ute)?s?|hours?|h)\b/gi)) { const key = `cadence … ${m[2].toLowerCase().startsWith("h") ? "hour" : "minute"}`; (numByKey.get(key) ?? numByKey.set(key, []).get(key)).push({ file: f, line: lineOf(t, m.index), value: Number(m[1]), text: m[0] }); }
  }
  for (const [key, hits] of numByKey) { const vals = new Set(hits.map((h) => h.value)); if (vals.size > 1 && new Set(hits.map((h) => h.file)).size > 1) out.checks.numberDisagreements.push({ phrase: key, values: [...vals], hits: hits.slice(0, 8) }); }

  // ------------------------------------------------------------ queue sharpness
  // Open items in backlog/roadmap/queue files: how many state an acceptance test, how many are judgment-worded.
  out.sharpness = null;
  const queueFiles = (manifest.queue?.length ? manifest.queue.filter((q) => files.includes(q)) : files.filter((f) => /(^|\/)(BACKLOG|LOOP-QUEUE|ROADMAP|TODO|TASKS)[\w-]*\.md$/i.test(f) && !/archive/i.test(f))).slice(0, 4);
  if (queueFiles.length) {
    const open = [];
    for (const f of queueFiles) {
      const t = read(f) ?? ""; const lines = t.split("\n");
      // A table's header names its columns; use it to find the item text and
      // an acceptance column instead of assuming column order.
      let header = null;
      const cellsOf = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
      lines.forEach((l, i) => {
        if (/^\s*\|/.test(l) && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] ?? "")) { header = cellsOf(l).map((h) => h.toLowerCase()); return; }
        if (!/^\s*\|/.test(l)) header = null;   // any non-table line ends the table
        const box = l.match(/^\s*(?:-|\d+\.)\s+\[ \]\s*(.+)$/);
        const row = l.match(/^\|\s*([A-Z]{1,8}-?\d+[\w.-]*)\s*\|(.*)$/);
        let text = null, id = null, acceptCell = null;
        if (box) { text = box[1]; id = text.match(/^\**([A-Z]{1,8}-?\d+[\w.-]*)/)?.[1] ?? null; }
        else if (row && /\|\s*(open|todo|active|planned|next|doing)\s*\|/i.test(l)) {
          id = row[1];
          const cells = cellsOf(l);
          const col = (re) => (header ? header.findIndex((h) => re.test(h)) : -1);
          const ti = col(/^(item|title|task|what|description|name)$/);
          const ai = col(/accept|done when|exit|criteri|test/);
          text = ti >= 0 ? cells[ti] : row[2].split("|")[0].trim();
          if (ai >= 0) acceptCell = cells[ai] ?? "";
        }
        if (!text) return;
        const plain = stripMd(text).slice(0, 160);
        // continuation lines belong to the item only while they are indented and not a new bullet/row
        // The item's body: indented lines up to the next item (acceptance often sits several lines down).
        const body = [];
        for (let k = i + 1; k < Math.min(lines.length, i + 25); k++) {
          const x = lines[k];
          if (!x.trim()) continue;
          if (!/^\s{2,}/.test(x) || /^\s*(?:-|\d+\.)\s+\[[ x]\]|^\s*\|/.test(x)) break;
          body.push(x);
        }
        const cont = body.join(" ");
        const hasAcceptance = acceptCell !== null ? acceptCell.replace(/[-—–]/g, "").trim().length > 0
          : /\b(accept(ance)?|exit|done when|until|criteri|test:|assert|verify|measure|≥|<=|>=|\d+\s*%)\b/i.test(l + " " + cont);
        const ambiguous = /\b(improve|look (at|into)|consider|explore|clean ?up|review|investigate|tidy|refactor|better|enhance|polish)\b/i.test(plain) && !/\b(so that|until|to \d|by \d|≥|<=|>=|\d+\s*%)\b/i.test(plain);
        open.push({ file: f, line: i + 1, id, text: plain, hasAcceptance, ambiguous });
      });
    }
    if (open.length) {
      out.sharpness = {
        files: queueFiles, openItems: open.length,
        withAcceptance: open.filter((o) => o.hasAcceptance).length,
        ambiguous: open.filter((o) => o.ambiguous).length,
        ambiguousItems: open.filter((o) => o.ambiguous).slice(0, 12),
        sample: open.slice(0, 5),
      };
    }
  }

  // ------------------------------------------------------------ loop-concept slots
  // Evidence for the slots of references/loop-concept.md. Mentions, not proof:
  // the review decides whether each is really present, missing or contradicted.
  const mention = (re, texts, cap = 5) => {
    const hits = [];
    for (const [f, t] of texts) for (const m of t.matchAll(re)) { hits.push({ file: f, line: lineOf(t, m.index), text: m[0].slice(0, 120).trim() }); if (hits.length >= cap) return hits; }
    return hits;
  };
  const governing = [...new Set([...out.docs, ...out.skills].map((d) => d.file))].filter((f) => !HISTORY_RE.test(f)).map((f) => [f, read(f) ?? ""]);
  const driverTexts = [...out.drivers, ...out.instructedScripts].map((d) => [d.file, read(d.file) ?? ""]);
  const settingsTexts = files.filter((f) => /^\.claude\/settings(\.local)?\.json$/.test(f)).map((f) => [f, read(f) ?? ""]);
  const loopConfig = files.find((f) => /(^|\/)(loop\.config\.json|\.claude\/loop\.json)$/.test(f)) ?? null;
  let configKeys = null;
  if (loopConfig) { try { configKeys = Object.keys(JSON.parse(read(loopConfig))); } catch { out.warnings.push(`${loopConfig} is not valid JSON.`); } }
  const jevRe = /\bjev\s+(judge\s+[\w/-]+|rules-check|hook\s+pre-tool-use|ask|outcome|web)\b[^\n]{0,60}/g;
  const jevInCode = [...mention(jevRe, driverTexts, 10), ...mention(jevRe, settingsTexts, 5)];
  const jevInDocs = mention(jevRe, governing, 10);
  const queueTexts = (out.sharpness?.files ?? []).map((f) => [f, read(f) ?? ""]);
  out.concept = {
    loopConfig: loopConfig ? { file: loopConfig, keys: configKeys } : null,
    jev: {
      projectJudges: files.filter((f) => /^\.jev\/judges\/[^/]+\.json$/.test(f)),
      calledFromCode: jevInCode,
      mentionedInDocs: jevInDocs,
      skillOnly: jevInDocs.length > 0 && jevInCode.length === 0,
    },
    verifierAgents: out.agents.filter((a) => /verif|review|critic|judge|falsif|evaluat|\bqa\b/i.test(a.name)).map((a) => ({ name: a.name, file: a.file, readOnly: a.readOnly })),
    killSwitch: mention(/\b(HALT|halt[- ]file|kill[- ]switch)\b[^\n]{0,60}/g, [...governing, ...driverTexts]),
    caps: mention(/\b(tokens?|budget|spend|cost)\b[^\n]{0,30}?\b(per|\/)\s*(item|tick|wake|day|week|month)\b[^\n]{0,40}|^\s*Budget:[^\n]{0,100}|--cap\b[^\n]{0,40}|\b(?:max(?:imum)?|at most|≤|cap(?:ped)? at)\s*\d+\s*(?:wakes?|ticks?|rounds?|tries|attempts|agents?)\b[^\n]{0,40}/gim, [...governing, ...driverTexts, ...queueTexts, ...(loopConfig ? [[loopConfig, read(loopConfig) ?? ""]] : [])], 8),
    innerLoop: mention(/\b(hypothesis|plateau|max(?:imum)?\s+(?:tries|attempts)|attempts?\s+per\s+item|tries\s+per\s+item)\b[^\n]{0,60}/gi, governing),
    challenge: mention(/\b(milestone review|design review|critique|challenge|lens(?:es)?|devil'?s advocate)\b[^\n]{0,60}/gi, governing),
    milestoneTags: queueTexts.reduce((n, [, t]) => n + (t.match(/\bmilestone\b/gi)?.length ?? 0), 0),
    // A project that gates on a loop-doctor score must be told when the scale changes.
    scoreGates: mention(/loop-doctor[^\n]{0,120}\b(mean|score|dimension)s?\b[^\n]{0,80}/gi, [...governing, ...queueTexts].filter(([f]) => !out.priorReviews.includes(f))),
  };

  // ------------------------------------------------------------ runway evidence
  // What could stall the loop (a person needed for reversible work, no re-arm,
  // a lock that jams, an old unanswered gate, no refill rule) and the numbers
  // for an estimate. Evidence only: the review names the first blocker.
  {
    const texts = [...governing, ...driverTexts];
    // A tick lock, not a package lockfile or "lock in a decision".
    const lockMentions = mention(/\b(flock|lock dir(?:ectory)?|mkdir\s+[^\s;]*lock|[\w.-]*\.lock\b(?<!(?:package-lock|yarn|pnpm-lock|Cargo|Gemfile|poetry|composer|bun)\.lock)|(?:tick|loop|wake|run) lock\b)[^\n]{0,80}/gi, texts, 10).filter((m) => !/package-lock|lock\.json|lockb\b/.test(m.text));
    lockMentions.push(...mention(/\b(in-?flight|hold)\b[^\n]{0,60}\b(cap|lock|exit)\b[^\n]{0,40}/gi, texts, 3));
    const staleRule = mention(/\b(past cap|over cap|cap(?:ped)? at \d+|--cap\s+\d+)\b[^\n]{0,40}/gi, texts, 2).concat(mention(/\b(stale|older than|age|mtime|expire[sd]?|timeout)\b[^\n]{0,40}\block\b|\block\b[^\n]{0,60}\b(stale|older than|age|mtime|expire[sd]?|timeout)\b/gi, texts, 3));
    const gateFiles = files.filter((f) => /(^|\/)[^/]*(GATES?|HUMAN-GATES|gate[-_]?log|decisions?)[^/]*\.md$/i.test(f) && !HISTORY_RE.test(f)).slice(0, 4);
    const today = Date.now();
    const gateEntries = [];
    for (const f of gateFiles) {
      const t = read(f) ?? "";
      t.split("\n").forEach((l, i) => {
        const d = l.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
        if (!d || !/\b(waiting|pending|open|unanswered|OWNER|TBD|awaiting)\b|___/i.test(l)) return;
        const age = Math.floor((today - Date.parse(d[1])) / 86400000);
        if (age >= 0) gateEntries.push({ file: f, line: i + 1, date: d[1], ageDays: age, text: l.trim().slice(0, 120) });
      });
    }
    gateEntries.sort((a, b) => b.ageDays - a.ageDays);
    let recentTicks = [];
    if (git && out.stateFiles.length) {
      try {
        const paths = out.stateFiles.slice(0, 6).map((s) => s.file);
        recentTicks = gitOut("log", "-n", "20", "--format=%h%x09%cI%x09%s", "--", ...paths).split("\n").filter(Boolean).map((l) => { const [sha, date, subject] = l.split("\t"); return { sha, date, subject: subject.slice(0, 120) }; });
      } catch { /* no history */ }
    }
    // A handover that still points at work the roadmap has closed: the next wake starts from a lie.
    const staleHandover = [];
    const handovers = out.stateFiles.filter((x) => /RESUME|HANDOVER/i.test(basename(x.file)) && !/history|archive|log/i.test(basename(x.file)));
    const resume = handovers.find((x) => x.readFirst) ?? handovers[0];
    const roadmapFile = out.stateFiles.find((x) => /ROADMAP|BACKLOG/i.test(basename(x.file)))?.file;
    if (resume && roadmapFile) {
      const rt = read(resume.file) ?? "", rm = (read(roadmapFile) ?? "").split("\n");
      const ids = [...new Set([...rt.matchAll(/\b(\d{2,4}\.\d{1,2}|[A-Z]{1,8}-\d{1,4})\b/g)].map((m) => m[1]))].slice(0, 40);
      for (const id of ids) {
        const re = new RegExp(`\\[x\\][^\\n]*\\b${escapeRe(id)}\\b|\\b${escapeRe(id)}\\b[^\\n]*\\|\\s*(done|closed|landed)\\s*\\|`, "i");
        const li = rm.findIndex((l) => re.test(l));
        if (li >= 0) {
          const rli = rt.split("\n").findIndex((l) => new RegExp(`\\b${escapeRe(id)}\\b`).test(l) && /\b(next|started|in progress|working on|not landed|current)\b/i.test(l));
          if (rli >= 0) staleHandover.push({ id, resume: `${resume.file}:${rli + 1}`, closedAt: `${roadmapFile}:${li + 1}` });
        }
      }
    }
    out.runway = {
      rearm: [...new Set(out.triggers.filter((t) => t.kind !== "documented-cadence").map((t) => t.kind + (t.file ? ` ${t.file}` : "")))],
      cadence: out.triggers.filter((t) => /cadence|interval/.test(t.kind)).map((t) => ({ file: t.file, line: t.line ?? null, cadence: t.cadence })).slice(0, 3),
      emptyQueueRule: !!out.intent?.emptyQueueOrObjectiveRule,
      lock: { mentions: lockMentions.length, staleRule: staleRule.length > 0, where: lockMentions.slice(0, 2) },
      oldestOpenGates: gateEntries.slice(0, 5),
      openItems: out.sharpness?.openItems ?? null,
      staleHandover,
      sharedIdentity: (() => { try { return git ? new Set(gitOut("log", "-n", "50", "--format=%ae").split("\n").filter(Boolean)).size === 1 : null; } catch { return null; } })(),
      recentTicks,
    };
  }

  // ------------------------------------------------------------ verdict on presence
  if (!out.triggers.length && !out.drivers.length && !out.instructedScripts.length && !out.docs.length && !out.skills.length) out.warnings.push("No scheduled-loop trigger, driver or loop documents found — this project may not have an autonomous loop.");
  if (!out.triggers.length && (out.drivers.length || out.docs.length)) out.warnings.push("Loop documents/drivers exist but no scheduler entry was found on this machine (no cron, launchd, or workflow schedule) — the cadence may be manual or live elsewhere.");
  if (out.drivers.length > 1) out.warnings.push(`${out.drivers.length} driver-like scripts found — check whether more than one is live.`);
  out.receipt = { filesScanned: files.length, governingFilesRead: [...new Set([...out.docs, ...out.skills, ...out.drivers].map((d) => d.file))].length, stateFilesReadWhole: 0, runtimeMs: Date.now() - t0 };
  return out;
}

function docEntry(f, t) { return { file: f, lines: lineCount(t ?? ""), headings: [...(t ?? "").matchAll(/^##\s+(.+)$/gm)].map((m) => m[1]).slice(0, 40) }; }
function loopSections(t) {
  if (!t) return [];
  const out = []; const lines = t.split("\n");
  lines.forEach((l, i) => { const h = l.match(/^#{1,3}\s+(.+)$/); if (h && /loop|tick|wake|cadence|autonom|orchestrat|routine|schedule/i.test(h[1])) out.push({ heading: h[1], line: i + 1 }); });
  return out;
}
// Lines as an editor numbers them: a final newline doesn't start a new line.
function lineCount(t) { return t === "" ? 0 : t.split("\n").length - (t.endsWith("\n") ? 1 : 0); }
function lineOf(t, idx) { return idx < 0 ? null : t.slice(0, idx).split("\n").length; }
function stripMd(s) { return (s ?? "").replace(/\*\*|`|~~/g, "").trim(); }
function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

// ------------------------------------------------------------ self-test
function selfTest() {
  const root = join(HERE, "..", "fixtures");
  let failed = 0, total = 0;
  const get = (o, p) => p.split(".").reduce((x, k) => (x == null ? undefined : x[/^\d+$/.test(k) ? Number(k) : k]), o);
  for (const name of readdirSync(root).sort()) {
    const dir = join(root, name); if (!statSync(dir).isDirectory()) continue;
    const exp = JSON.parse(readFileSync(join(dir, "expect.json"), "utf8"));
    const inv = inventory(dir, { git: false, system: false });
    let bad = 0;
    for (const [p, want] of Object.entries(exp)) { total++; const got = get(inv, p); const ok = typeof want === "object" && want !== null ? JSON.stringify(got) === JSON.stringify(want) : got === want; if (!ok) { bad++; failed++; console.log(`✗ ${name}: ${p}\n    want ${JSON.stringify(want)}\n    got  ${JSON.stringify(got)}`); } }
    console.log(`${bad ? "·" : "✓"} ${name}`);
  }
  console.log(`\n${total - failed}/${total} assertions passed`);
  process.exit(failed ? 1 : 0);
}

const isMain = process.argv[1] && (() => {
  try { return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]); }
  catch { return false; }
})();
if (isMain) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) selfTest();
  else {
    const repo = args.find((a) => !a.startsWith("--")) ?? process.cwd();
    const inv = inventory(repo);
    if (!args.includes("--json-only") && inv.warnings.length) process.stderr.write(inv.warnings.map((w) => "! " + w).join("\n") + "\n");
    process.stdout.write(JSON.stringify(inv, null, 2));
  }
}
