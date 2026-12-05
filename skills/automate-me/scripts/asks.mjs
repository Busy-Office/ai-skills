#!/usr/bin/env node
// automate-me: how many confirmations the agent needed from the user.
//
// Reads Claude Code session transcripts (JSONL) and counts question-tool calls
// (AskUserQuestion) per day: questions put, and how each was met — a listed
// option, the user's own words, skipped, or the whole call denied. An answer in
// the user's own words, a skip or a denial marks a question the user did not
// want in that form.
//
// Usage: node asks.mjs [dir-or-file ...] [--since YYYY-MM-DD] [--json] [--pairs]
//        node asks.mjs --self-test
// Default: the current workspace's transcripts under ~/.claude/projects/.
// Read-only. Prints counts only; --pairs prints each question with its answer (JSON lines) for
// reading how the user decides, and that text stays on this machine.

import { createReadStream, readdirSync, statSync, existsSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline";
import { join } from "node:path";
import { homedir } from "node:os";

export function scanner() {
  const calls = new Map(); // tool_use id -> { day, questions: [{ text, labels }] }
  const days = new Map();
  const pairs = []; // every question with how it was met; text stays on this machine
  const day = (d) => days.get(d) ?? days.set(d, { calls: 0, questions: 0, option: 0, own: 0, skipped: 0, denied: 0, turns: 0 }).get(d);
  const feed = (line) => {
    if (!line.includes('"timestamp"')) return;
    let row; try { row = JSON.parse(line); } catch { return; }
    const content = row?.message?.content; const d = String(row?.timestamp ?? "").slice(0, 10);
    if (!d) return;
    if (row.type === "user" && typeof content === "string" && !row.isMeta) day(d).turns += 1;
    if (!Array.isArray(content)) return;
    for (const part of content) {
      if (part?.type === "tool_use" && part.name === "AskUserQuestion") {
        const questions = (part.input?.questions ?? []).map((q) => ({ text: q.question, labels: (q.options ?? []).map((o) => o.label) }));
        calls.set(part.id, { day: d, questions });
        const t = day(d); t.calls += 1; t.questions += questions.length;
      }
      if (part?.type === "tool_result" && calls.has(part.tool_use_id)) {
        const call = calls.get(part.tool_use_id); calls.delete(part.tool_use_id);
        const text = typeof part.content === "string" ? part.content : (part.content ?? []).map((c) => c.text ?? "").join(" ");
        const t = day(call.day);
        if (part.is_error || !/answered/i.test(text)) {
          t.denied += call.questions.length;
          for (const q of call.questions) pairs.push({ day: call.day, met: "denied", question: q.text, options: q.labels, answer: text.slice(0, 300) });
          continue;
        }
        for (const q of call.questions) {
          const m = text.indexOf(`"${q.text}"="`);
          if (m < 0) { t.skipped += 1; pairs.push({ day: call.day, met: "skipped", question: q.text, options: q.labels, answer: "" }); continue; }
          const rest = text.slice(m + q.text.length + 4);
          const answer = rest.slice(0, rest.search(/"(, "|\. |$)/) < 0 ? 300 : rest.search(/"(, "|\. |$)/));
          // a multi-select answer is its labels joined by ", "
          const picked = (rem) => rem.startsWith('"') || q.labels.some((l) => rem.startsWith(l) && (rem[l.length] === '"' || (rem.startsWith(l + ", ") && picked(rem.slice(l.length + 2)))));
          const option = rest[0] !== '"' && picked(rest);
          if (option) t.option += 1; else t.own += 1;
          pairs.push({ day: call.day, met: option ? "option" : "own", question: q.text, options: q.labels, answer });
        }
      }
    }
  };
  const rows = () => [...days.entries()].filter(([, t]) => t.calls || t.turns).sort(([a], [b]) => a.localeCompare(b)).map(([d, t]) => ({ day: d, ...t, unwanted: t.own + t.skipped + t.denied }));
  return { feed, rows, pairs };
}

export function scan(lines) { const s = scanner(); for (const l of lines) s.feed(l); return s.rows(); }

function files(paths) {
  const out = [];
  for (const p of paths) {
    if (!existsSync(p)) continue;
    if (statSync(p).isDirectory()) for (const f of readdirSync(p)) { if (f.endsWith(".jsonl")) out.push(join(p, f)); }
    else out.push(p);
  }
  return out;
}

function selfTest() {
  const ask = (id, qs) => JSON.stringify({ type: "assistant", timestamp: "2026-01-02T00:00:00Z", message: { content: [{ type: "tool_use", id, name: "AskUserQuestion", input: { questions: qs.map((q) => ({ question: q, options: [{ label: "Yes" }, { label: "No" }] })) } }] } });
  const res = (id, text, err) => JSON.stringify({ type: "user", timestamp: "2026-01-02T00:01:00Z", message: { content: [{ type: "tool_result", tool_use_id: id, is_error: err, content: text }] } });
  const rows = scan([ask("a", ["Q1?", "Q2?", "Q3?"]), res("a", 'The user answered: "Q1?"="Yes", "Q2?"="do it another way". skipped question 3'), ask("b", ["Q4?"]), res("b", "Denied by user", true), ask("c", ["Q5?", "Q6?"]), res("c", 'The user answered: "Q5?"="Yes, No", "Q6?"="Yes, but later".')]);
  const t = rows[0];
  const ok = t.calls === 3 && t.questions === 6 && t.option === 2 && t.own === 2 && t.skipped === 1 && t.denied === 1 && t.unwanted === 4;
  console.log(ok ? "self-test: ok" : "self-test: FAILED " + JSON.stringify(t)); process.exit(ok ? 0 : 1);
}

const isMain = process.argv[1] && (() => {
  try { return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]); }
  catch { return false; }
})();

if (isMain) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) selfTest();
  const since = args.includes("--since") ? args[args.indexOf("--since") + 1] : "";
  const paths = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--since");
  const def = join(homedir(), ".claude", "projects", process.cwd().replace(/[^a-zA-Z0-9]/g, "-"));
  const sc = scanner();
  for (const f of files(paths.length ? paths : [def])) {
    for await (const line of createInterface({ input: createReadStream(f), crlfDelay: Infinity })) sc.feed(line);
  }
  const rows = sc.rows().filter((r) => r.day >= since);
  if (args.includes("--pairs")) { for (const p of sc.pairs) if (p.day >= since) console.log(JSON.stringify(p)); process.exit(0); }
  if (args.includes("--json")) { console.log(JSON.stringify(rows)); process.exit(0); }
  console.log("day         turns calls questions option own skipped denied unwanted");
  for (const r of rows) console.log([r.day, r.turns, r.calls, r.questions, r.option, r.own, r.skipped, r.denied, r.unwanted].map((v, i) => String(v).padEnd([11, 5, 5, 9, 6, 3, 7, 6, 8][i])).join(" "));
  const sum = (k) => rows.reduce((n, r) => n + r[k], 0);
  const asked = rows.filter((r) => r.questions).length || 1;
  console.log(`total: ${sum("questions")} questions on ${rows.filter((r) => r.questions).length} days with questions; ${(sum("questions") / asked).toFixed(1)} per such day; unwanted ${sum("unwanted")} (${sum("questions") ? Math.round(100 * sum("unwanted") / sum("questions")) : 0}%)`);
}
