#!/usr/bin/env node
// Adapted from pstack's check-playbooks.mjs (MIT, LICENSES/pstack-MIT.txt).
import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const BUNDLED = resolve(dirname(fileURLToPath(import.meta.url)), "../playbooks");
const VERB = /^\s*(?:[-*]|\d+\.)\s+\*\*(?:After|Before|Replace|In)\*\*/;
const CHANGE = /^\s*(?:[-*]|\d+\.)\s+\*\*(?:After|Before|Replace|In)\*\*\s+"([^"]+)"/;
const flat = (t) => t.replace(/\s+/g, " ");

export function checkPlaybooks(root, bundled = BUNDLED) {
  const dir = join(root, ".agents/playbooks");
  if (!existsSync(dir)) return [];
  const problems = [];
  const names = readdirSync(dir, { withFileTypes: true }).filter((e) => e.isFile() && e.name.endsWith(".md"));
  for (const name of names.map((e) => e.name).sort()) {
    const path = `.agents/playbooks/${name}`;
    const text = readFileSync(join(dir, name), "utf8").replaceAll("\r\n", "\n");
    const front = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
    if (!front.match(/^when:[ \t]*(\S.*)$/m)) problems.push(`${path}: no \`when:\` frontmatter naming the requests it serves`);
    const ext = front.match(/^extends:[ \t]*(.*)$/m)?.[1].trim().replace(/^\[(.*)\]$/, "$1");
    if (!ext) {
      if (text.split("\n").some((line) => VERB.test(line))) {
        problems.push(`${path}: it changes bundled steps but its frontmatter has no "extends:" line`);
      }
      continue;
    }
    const bases = ext.split(",").map((s) => s.trim()).filter(Boolean).map((stem) => {
      const file = join(bundled, `${stem}.md`);
      const ok = !/[\\/]/.test(stem) && existsSync(file);
      if (!ok) problems.push(`${path}: extends \`${stem}\`, which this plugin has no playbook for`);
      return ok ? flat(readFileSync(file, "utf8")) : null;
    }).filter(Boolean);
    for (const line of text.split("\n")) {
      if (VERB.test(line) && !CHANGE.test(line)) {
        problems.push(`${path}: a change has no straight-quoted step text: ${line.trim().slice(0, 80)}`);
      }
      const anchor = line.match(CHANGE)?.[1];
      if (anchor && !bases.some((b) => b.includes(flat(anchor)))) {
        problems.push(`${path}: "${anchor}" is not in any playbook it extends`);
      }
    }
  }
  return problems;
}

let direct = false;
try { direct = realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]); } catch {}
if (direct) {
  const problems = checkPlaybooks(resolve(process.argv[2] ?? "."));
  if (problems.length) { console.error(problems.join("\n")); process.exitCode = 1; }
  else console.log("Every project playbook has `when:`, and every extending one matches this plugin's playbooks.");
}
