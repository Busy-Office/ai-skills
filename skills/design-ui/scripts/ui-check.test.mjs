// Run: node --test skills/design-ui/scripts/
// Every case builds its own small project in a temporary folder.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readContract, run } from "./ui-check.mjs";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "ui-check.mjs");
const CONTRACT = { stack: "React with CSS Modules", token_files: ["src/ui/tokens.css"], font: "Inter", primitives: "@/ui", icon_pack: "lucide-react", ui_roots: ["src"] };
const CLEAN = {
  "src/ui/tokens.css": ":root { --blue-600: #1d4ed8; --action: var(--blue-600); --shade: rgb(0 0 0 / 20%); }\n",
  "src/ui/button.css": ".button { color: var(--action); transition: opacity 150ms ease-out, transform 0.2s cubic-bezier(0.2, 0, 0, 1) 1s; }\n@media (prefers-reduced-motion: reduce) { .button { transition: none; } }\n",
  "src/screens/Orders.tsx": `import { Check } from "lucide-react";
import { Button, Table } from "@/ui";
export function Orders({ rows, pct }) {
  if (!rows) return <p>Loading, don't close. See https://example.com/help</p>;
  return (
    <main>
      <img src="/logo.svg" alt="" />
      <label>Search <input type="search" /></label>
      <input id="from" /><input aria-label="To" /><input type="hidden" name="t" />
      <a href="#add">Add</a> <p>Order #123 and (#456)</p>
      <div style={{ width: \`\${pct}%\`, "--row": "12px", opacity: 0.5, color: "var(--action)" }} />
      <Table rows={rows} onPick={(r) => r > 1 && open(r)} />
      <Button className="transition-opacity duration-200">Save</Button>
    </main>
  );
}
`,
};

const put = (root, rel, body) => { mkdirSync(dirname(join(root, rel)), { recursive: true }); writeFileSync(join(root, rel), body); };
function project(t, files = {}, contract = {}) {
  const root = mkdtempSync(join(tmpdir(), "ui-check-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const [rel, body] of Object.entries({ ...CLEAN, ...files })) if (body !== null) put(root, rel, body);
  if (contract !== null) put(root, ".agents/local/ui-contract.json", typeof contract === "string" ? contract : JSON.stringify({ ...CONTRACT, ...contract }));
  return root;
}
// The findings of the clean project plus these files, as "file:line rule".
const found = (t, files, contract) => run(["--root", project(t, files, contract)]).findings.map((f) => `${f.file}:${f.line} ${f.rule}`);
const cli = (root, ...args) => spawnSync("node", [SCRIPT, "--root", root, ...args], { encoding: "utf8" });
// Each line of `body` on its own: [source, expected rule or null].
function each(t, ext, cases, contract, wrap = (s) => s) {
  for (const [source, rule] of cases) {
    const got = found(t, { [`src/x.${ext}`]: `\n${wrap(source)}\n` }, contract);
    assert.deepEqual(got, rule ? [`src/x.${ext}:2 ${rule}`] : [], source);
  }
}

test("a clean project passes, and says what it did not prove", (t) => {
  const r = cli(project(t));
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /✓ 0 findings in 2 files.*verify-app/);
});

test("findings print as file:line with exit 1", (t) => {
  const r = cli(project(t, { "src/a.css": "\n.a { color: #FF0000; }\n" }));
  assert.equal(r.status, 1);
  assert.match(r.stdout, /^src\/a\.css:2 raw-color: #FF0000 is a raw colour; use a semantic token$/m);
});

test("raw colours in CSS", (t) => each(t, "css", [
  [".a { color: #fff; }", "raw-color"], [".a { background: rgba(0, 0, 0, .5); }", "raw-color"], [".a { color: hsl(210 40% 98%) }", "raw-color"],
  [".a { --mine: #1d4ed8aa; }", "raw-color"], [".a { & .b { fill: oklch(0.7 0.1 200); } }", "raw-color"],
  ["#add { color: var(--action); }", null], [".a { fill: url(#fade); }", null], [".a { color: hsl(var(--primary) / 50%); }", null],
  [".a { content: \"#fff\"; }", null], ["/* #fff */ .a { color: inherit; }", null], ["a:hover, #bad:focus { color: inherit; }", null],
]));

test("raw colours in code, not links, selectors or order numbers", (t) => each(t, "tsx", [
  ['const c = "#1d4ed8";', "raw-color"], ['<Chart stroke="#ccc" />;', "raw-color"], ['<b className="bg-[#1d4ed8]" />;', "raw-color"],
  ['const b = "1px solid #ccc";', "raw-color"], ["const c = `rgb(1, 2, 3)`;", "raw-color"], ["const s = css`color: #333;`;", "raw-color"],
  ['<a href="#add">x</a>;', null], ['document.querySelector("#add");', null], ["const s = `Invoice #123`;", null], ['const s = "#1234";', null],
  ["const c = `hsl(${h} 50% 50%)`;", null], ["// was #fff", null], ["{/* color: \"#fff\" */}", null], ["class A { #abc = 1; }", null],
]));

test("a token file may hold raw colours; its neighbour may not", (t) => {
  assert.deepEqual(found(t, { "src/ui/tokens.css": ":root { --a: #abcdef; }", "src/ui/tokens2.css": ":root { --a: #abcdef; }" }), ["src/ui/tokens2.css:1 raw-color"]);
  assert.deepEqual(found(t, { "src/theme/dark/a.ts": 'export const a = "#abcdef";' }, { token_files: ["src/ui/tokens.css", "src/theme/**/*.ts"] }), []);
  assert.deepEqual(found(t, { "tokens.json": "{}" }, { token_files: ["src/ui/tokens.css", "tokens.json"] }), []);
});

test("icon imports from any pack but the approved one", (t) => {
  each(t, "tsx", [
    ['import { X } from "@heroicons/react/24/outline";', "icon-pack"], ['import { FaX } from "react-icons/fa";', "icon-pack"],
    ['import { X } from "@phosphor-icons/react";', "icon-pack"], ['const X = lazy(() => import("@tabler/icons-react"));', "icon-pack"],
    ['const x = require("feather-icons");', "icon-pack"], ['export { X } from "@mui/icons-material/Close";', "icon-pack"],
    ['import { X } from "lucide-react/dynamic";', null], ['import { X } from "@/ui/icons";', null], ['import x from "react-iconset";', null],
  ]);
});

test("the approved pack follows the contract, and no pack means no check", (t) => {
  const own = { "src/screens/Orders.tsx": null, "src/a.tsx": 'import { X } from "lucide-react";' };
  assert.deepEqual(found(t, own, { icon_pack: "@heroicons/react" }), ["src/a.tsx:1 icon-pack"]);
  assert.deepEqual(found(t, { ...own, "src/a.tsx": 'import { X } from "@heroicons/react/24/outline";' }, { icon_pack: "@heroicons/react" }), []);
  const r = run(["--root", project(t, own, { icon_pack: null })]);
  assert.deepEqual(r.findings, []);
  assert.match(r.lines[0], /icon imports not checked/);
});

test("transitions that move the layout, cover everything or run too long", (t) => {
  each(t, "css", [
    [".a { transition: all 200ms; }", "motion"], [".a { transition: 200ms ease-out; }", "motion"], [".a { transition: opacity 100ms, width 100ms; }", "motion"],
    [".a { transition-property: margin-left; }", "motion"], [".a { transition: max-height .2s; }", "motion"], [".a { transition: padding 0.1s; }", "motion"],
    [".a { transition: opacity 301ms; }", "motion"], [".a { transition: opacity .5s; }", "motion"], [".a { transition-duration: 100ms, 1s; }", "motion"],
    [".a { @apply hover:transition-all; }", "motion"],
    [".a { transition: opacity 300ms ease-out 2s; }", null], [".a { transition: opacity var(--fast); }", null], [".a { transition: var(--fade); }", null],
    [".a { transition: border-color 100ms steps(4, end); }", null], [".a { transition-duration: 0.01ms !important; }", null], [".a { transition: none; }", null],
  ]);
  each(t, "tsx", [
    ['<Row className="hover:transition-all" />;', "motion"], ['<Row className="transition-[width]" />;', "motion"], ['<Row className="duration-500" />;', "motion"],
    ['<Row className="duration-[0.4s]" />;', "motion"], ['const s = { transition: "height 0.2s" };', "motion"], ['const s = { transitionProperty: "marginTop" };', "motion"],
    ["const s = css`transition: all 0.2s;`;", "motion"],
    ['<Row className="transition-colors duration-300" />;', null], ['const s = { transition: "slide" };', null], ["const s = { transition: `opacity ${ms}ms` };", null],
    ["type P = { transition: Kind; };", null],
  ]);
});

test("the motion limit comes from the contract", (t) => {
  const file = { "src/a.css": ".a { transition: opacity 200ms; }" };
  assert.deepEqual(found(t, file, { max_motion_ms: 120, ignore: ["src/ui/button.css", "src/screens"] }).filter((f) => f.includes(" motion")), ["src/a.css:1 motion"]);
});

test("moving CSS needs a reduced-motion rule somewhere in the scanned or token CSS", (t) => {
  const bare = { "src/ui/button.css": null, "src/a.css": "\n@keyframes spin { to { rotate: 1turn; } }\n", "src/b.css": ".b { transition: opacity 100ms; }", "src/c.css": ".c { color: inherit; }" };
  assert.deepEqual(found(t, bare), ["src/a.css:2 reduced-motion", "src/b.css:1 reduced-motion"]);
  const guard = "@media (prefers-reduced-motion: reduce) { * { animation: none; } }";
  assert.deepEqual(found(t, { ...bare, "src/c.css": guard }), []);
  assert.deepEqual(found(t, { ...bare, "src/ui/tokens.css": guard }), []);
  assert.equal(found(t, { ...bare, "src/c.css": "/* todo: prefers-reduced-motion */" }).length, 2, "a comment is not a guard");
});

test("accessibility traps", (t) => {
  each(t, "tsx", [
    ["<div onClick={() => go(a > b)}>x</div>;", "a11y"], ['<span className="x" onClick={go}>x</span>;', "a11y"], ['<div role="button" onClick={go} />;', "a11y"],
    ["<div onKeyDown={go} onClick={go} />;", "a11y"], ['<img src="a.png" />;', "a11y"], ['<input type="text" placeholder="Name" />;', "a11y"], ["<input />;", "a11y"],
    ["<><label>A</label><input /></>;", "a11y"], ['<Tip text={<b>{"}"}</b>}><img src="a.png" /></Tip>;', "a11y"],
    ['<div role="button" tabIndex={0} onKeyDown={go} onClick={go} />;', null], ['<div role="presentation" onClick={close} />;', null], ["<button onClick={go}>x</button>;", null],
    ["<div {...press} onClick={go} />;", null], ["<img {...photo} />;", null], ['<label>A <input type="text" /></label>;', null], ['<input aria-labelledby="t" />;', null],
    ['<input type="submit" value="Go" />;', null], ['<input hidden type="checkbox" />;', null], ["const ok = a <div && b;", null],
  ]);
  each(t, "vue", [['<div @click.stop="go">x</div>', "a11y"], ['<img :src="a">', "a11y"], ['<input v-model="a">', "a11y"], ['<img :src="a" :alt="b">', null], ['<input v-bind="$attrs">', null],
    ["<!-- <img> -->", null]], {}, (s) => `<template>${s}</template>`);
  each(t, "svelte", [["<div on:click={go}>x</div>", "a11y"], ["<span onclick={go}>x</span>", "a11y"], ["<img {src} {alt}>", null]]);
});

test("inline styles that hold a colour or pixels", (t) => {
  each(t, "tsx", [
    ['<Row style={{ width: "120px" }} />;', "inline-style"], ["<Row style={{ marginTop: 8 }} />;", "inline-style"], ['<Row style={{ color: "red" }} />;', "inline-style"],
    ['<Row style={{ "--w": "1px", padding: "0 12px" }} />;', "inline-style"],
    ['<Row style={{ "--w": "12px", ["--h"]: 4 }} />;', null], ["<Row style={{ zIndex: 2, opacity: 1, margin: 0 }} />;", null],
    ["<Row style={{ transform: `translateY(${y}px)` }} />;", null], ['<Row style={{ background: "transparent", color: "var(--a)" }} />;', null], ["<Row style={styles.row} />;", null],
  ]);
  assert.deepEqual(found(t, { "src/x.tsx": '<Row style={{ color: "#f00" }} />;' }).sort(), ["src/x.tsx:1 inline-style", "src/x.tsx:1 raw-color"]);
  each(t, "vue", [['<p style="width: 40px">x</p>', "inline-style"], [`<p :style="{ height: '40px' }">x</p>`, "inline-style"], [`<p :style="{ height: h + '%' }">x</p>`, null]], {}, (s) => `<template>${s}</template>`);
});

test("gradient text is off unless the contract allows it", (t) => {
  const css = [".a { background-clip: text; }"], code = ['<h1 className="bg-clip-text">x</h1>;', 'const s = { WebkitBackgroundClip: "text" };'];
  each(t, "css", css.map((s) => [s, "gradient-text"])); each(t, "tsx", code.map((s) => [s, "gradient-text"]));
  each(t, "css", css.map((s) => [s, null]), { allow_gradient_text: true }); each(t, "tsx", code.map((s) => [s, null]), { allow_gradient_text: true });
  each(t, "css", [[".a { background-clip: padding-box; }", null]]);
});

test("a Vue or Svelte file is checked as markup and as CSS, with true line numbers", (t) => {
  const body = '<template>\n  <img src="a.png">\n</template>\n<style scoped>\n.a { color: #fff; }\n</style>\n<script>\nconst c = "#abcdef";\n</script>\n';
  for (const ext of ["vue", "svelte"]) assert.deepEqual(found(t, { [`src/x.${ext}`]: body }), [`src/x.${ext}:2 a11y`, `src/x.${ext}:5 raw-color`, `src/x.${ext}:8 raw-color`]);
});

test("tests, build output, tool folders, ignored paths and links are not scanned", (t) => {
  const bad = 'export const c = "#abcdef";';
  const root = project(t, { "src/a.test.tsx": bad, "src/__tests__/a.ts": bad, "src/node_modules/p/a.js": bad, "src/dist/a.js": bad, "src/.git/a.js": bad, "src/.agents/a.js": bad,
    "src/.claude/a.js": bad, "src/legacy/deep/a.ts": bad, "src/gen/a.gen.ts": bad, "server/pdf.ts": bad, "src/notes.md": bad }, { ignore: ["src/legacy/", "src/**/*.gen.ts"] });
  put(root, "outside/a.ts", bad);
  symlinkSync(join(root, "outside"), join(root, "src/linked"));
  assert.deepEqual(run(["--root", root]).findings, []);
});

test("a missing, broken or wrong contract is a clear message with exit 2", (t) => {
  const cases = [[null, /no UI contract at .*ui-contract\.json/], ["{ nope", /not valid JSON/], ["[]", /one JSON object/], ["null", /one JSON object/],
    [{ token_files: [] }, /token_files must be/], [{ token_files: ["../x.css"] }, /token_files must be/], [{ token_files: ["/etc/x.css"] }, /token_files must be/],
    [{ font: "" }, /font must be/], [{ font: ["A", "B"] }, /font must be the one font/], [{ max_motion_ms: "300" }, /max_motion_ms must be/], [{ density: "airy" }, /density must be one of/],
    [{ icon_pak: "x" }, /icon_pak is not a contract field/], [{ token_files: ["src/gone.css"] }, /token_files: src\/gone\.css matches no file/], [{ ui_roots: ["web"] }, /ui_roots: web matches no file/],
    [{ ignore: ["src"] }, /no UI file to check/]];
  for (const [contract, message] of cases) {
    const r = cli(project(t, {}, contract));
    assert.equal(r.status, 2, JSON.stringify(contract));
    assert.match(r.stderr, message);
    assert.doesNotMatch(r.stderr, /\n\s+at /);
    assert.equal(r.stdout, "");
  }
  assert.match(cli(project(t, {}, '{"stack":"x"}')).stderr, /token_files is missing[\s\S]*font is missing[\s\S]*primitives is missing/);
});

test("the contract shown in SKILL.md is valid, and leaving out its optional fields gives the same values", (t) => {
  const skill = readFileSync(join(dirname(SCRIPT), "../SKILL.md"), "utf8");
  const shown = JSON.parse(skill.match(/```json\n([\s\S]*?)```/)[1]);
  const file = join(project(t, {}, shown), ".agents/local/ui-contract.json");
  assert.deepEqual(readContract(file), shown);
  const { stack, token_files, font, primitives } = shown;
  writeFileSync(file, JSON.stringify({ stack, token_files, font, primitives }));
  assert.deepEqual(readContract(file), { ...shown, icon_pack: null, ui_roots: ["."], ignore: [] });
});

test("--contract names another file under the root; other options are refused", (t) => {
  const root = project(t, { "ui.json": JSON.stringify(CONTRACT) }, null);
  assert.equal(cli(root, "--contract", "ui.json").status, 0);
  for (const args of [["--nope", "x"], ["--contract"], ["x"]]) assert.equal(cli(root, ...args).status, 2, args.join(" "));
});

test("a control character in a file name never reaches the terminal", (t) => {
  const r = cli(project(t, { "src/a\u001b[31m\n.css": ".a { color: #fff; }" }));
  assert.equal(r.status, 1);
  assert.match(r.stdout, /src\/a\?\[31m\?\.css:1 raw-color/);
});

test("the check starts no process and writes no file", (t) => {
  const source = readFileSync(SCRIPT, "utf8");
  assert.doesNotMatch(source, /child_process|\bspawn\b|\bexec(?:File)?(?:Sync)?\(|writeFile|appendFile|\bfetch\(/);
  assert.ok([...source.matchAll(/^import .* from "([^"]+)";$/gm)].every((m) => m[1].startsWith("node:")), "built-in modules only");
  const root = project(t), before = readdirSync(root, { recursive: true }).sort();
  run(["--root", root]);
  assert.deepEqual(readdirSync(root, { recursive: true }).sort(), before);
});

test("a large awkward file is read in good time", (t) => {
  const started = Date.now();
  found(t, { "src/x.tsx": "/*".repeat(20000), "src/y.tsx": "<div a='".repeat(20000), "src/z.css": "a{b:(".repeat(20000), "src/q.tsx": "`${".repeat(20000), "src/r.tsx": "transition: ".repeat(20000) });
  assert.ok(Date.now() - started < 5000, `${Date.now() - started}ms`);
});

test("planted bugs: each defect in one real screen is caught on its line, and nothing else fires", (t) => {
  const screen = CLEAN["src/screens/Orders.tsx"], css = CLEAN["src/ui/button.css"];
  const PLANTS = [
    ["raw-color", "src/ui/button.css", css.replace("var(--action)", "#1d4ed8"), 1],
    ["icon-pack", "src/screens/Orders.tsx", screen.replace('"lucide-react"', '"react-icons/fa"'), 1],
    ["motion", "src/ui/button.css", css.replace("opacity 150ms", "width 150ms"), 1],
    ["motion", "src/ui/button.css", css.replace("150ms", "450ms"), 1],
    ["reduced-motion", "src/ui/button.css", css.split("\n")[0], 1],
    ["a11y", "src/screens/Orders.tsx", screen.replace(' alt=""', ""), 7],
    ["a11y", "src/screens/Orders.tsx", screen.replace("<Button className", "<div onClick={save} className").replace("</Button>", "</div>"), 13],
    ["inline-style", "src/screens/Orders.tsx", screen.replace("opacity: 0.5", 'height: "40px"'), 11],
    ["gradient-text", "src/screens/Orders.tsx", screen.replace("transition-opacity", "bg-clip-text"), 13],
  ];
  for (const [rule, file, body, line] of PLANTS) {
    assert.notEqual(body, CLEAN[file], `${rule}: the plant changed nothing`);
    assert.deepEqual(found(t, { [file]: body }), [`${file}:${line} ${rule}`]);
  }
});
