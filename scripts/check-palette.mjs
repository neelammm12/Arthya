// Fails when green/teal/blue/violet colors sneak into the UI (see AGENTS.md, palette rules).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";

const roots = ["app", "components", "lib", "data", "hooks"];
const exts = new Set([".js", ".jsx", ".mjs", ".css", ".svg"]);
const families = "green|emerald|lime|teal|cyan|sky|blue|indigo|violet|purple|slate|gray|zinc";
const classRe = new RegExp(`(?:^|[\\s"'\`:])(?:[a-z]+-)+(?:${families})-\\d{2,3}\\b`, "g");

function rgbToHsl(r, g, b) {
  [r, g, b] = [r, g, b].map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  if (!d) return [0, 0];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s];
}
const banned = (h, s) => s >= 0.1 && h >= 75 && h <= 285;

function check(line) {
  const hits = [];
  for (const m of line.matchAll(classRe)) hits.push(m[0].trim());
  for (const m of line.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})(?:[0-9a-f]{2})?\b/gi)) {
    let hex = m[1];
    if (hex.length === 3) hex = [...hex].map((c) => c + c).join("");
    const [h, s] = rgbToHsl(...[0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)));
    if (banned(h, s)) hits.push(m[0]);
  }
  for (const m of line.matchAll(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/g)) {
    if (banned(...rgbToHsl(+m[1], +m[2], +m[3]))) hits.push(m[0]);
  }
  for (const m of line.matchAll(/(?:hsla?\(|--[\w-]+:\s*)(\d+(?:\.\d+)?)(?:deg)?[\s,]+(\d+(?:\.\d+)?)%/g)) {
    if (banned(+m[1], +m[2] / 100)) hits.push(m[0]);
  }
  for (const m of line.matchAll(/oklch\(\s*[\d.]+%?\s+([\d.]+)\s+([\d.]+)/g)) {
    if (+m[1] >= 0.03 && +m[2] >= 115 && +m[2] <= 300) hits.push(m[0]);
  }
  return hits;
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (exts.has(extname(name))) out.push(path);
  }
  return out;
}

let failures = 0;
for (const root of roots) {
  let files = [];
  try { files = walk(root); } catch { continue; }
  for (const file of files) {
    readFileSync(file, "utf8").split("\n").forEach((line, i) => {
      for (const hit of check(line)) {
        failures++;
        console.error(`${file}:${i + 1}  ${hit}`);
      }
    });
  }
}

if (failures) {
  console.error(`\n${failures} banned color(s). Use the Paper & Ember tokens instead.`);
  process.exit(1);
}
console.log("Palette check passed: no green, teal, blue or violet.");
