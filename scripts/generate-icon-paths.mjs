// One-time generator for src/presentation/components/common/iconPaths.ts
//
// Vendors icon geometry from Lucide (https://lucide.dev, ISC License) so the app
// can ship dedicated inline SVG icons without adding a runtime dependency.
// Every SVG element is flattened to a single <path> "d" string, because AppIcon
// renders these with plain <path> elements inside one shared <svg>.
//
// Usage: node scripts/generate-icon-paths.mjs
import { writeFileSync } from "node:fs";

// token used by AppIcon/views -> lucide icon file name
const ICONS = {
  cloud: "cloud",
  user: "user",
  palette: "palette",
  settings: "settings",
  gift: "gift",
  cake: "cake",
  party: "party-popper",
  luggage: "luggage",
  rose: "rose",
  ban: "ban",
  bolt: "zap",
  coin: "coins",
  ruler: "ruler",
  compass: "compass",
  bookmark: "bookmark",
  salad: "salad",
  walk: "footprints",
  dinner: "utensils",
  dress: "shirt",
  "love-letter": "mail",
  candy: "candy",
  bone: "bone",
  egg: "egg",
  "test-tube": "test-tube",
  family: "users-round",
  wand: "wand",
  bird: "bird",
  "flag-finish": "flag",
  plan: "calendar-heart",
  warning: "alert-triangle",
  plus: "plus",
  save: "save",
  camera: "camera",
  chart: "chart-column",
  pill: "pill",
  leaf: "leaf",
  activity: "activity",
  thermometer: "thermometer",
  siren: "siren",
  glasses: "glasses",
  wave: "hand",
  "heart-plus": "heart-plus",
  "flower-2": "flower-2",
  dot: "dot",
  balloon: "balloon",
  ribbon: "ribbon",
  dizzy: "sparkle",
  bed: "bed",
  "cloud-rain": "cloud-drizzle",
  scroll: "scroll-text",
  shopping: "shopping-bag",
  puzzle: "puzzle",
  undo: "undo-2",
  megaphone: "megaphone",
  play: "play",
  pause: "pause",
  image: "image",
  repeat: "repeat",
  timer: "timer",
  alarm: "alarm-clock",
  dumbbell: "dumbbell",
};

const SOURCE = (name) => `https://unpkg.com/lucide-static@latest/icons/${name}.svg`;

const num = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const circlePath = ({ cx, cy, r }) =>
  `M${num(cx)} ${num(cy) - num(r)}a${num(r)} ${num(r)} 0 0 1 0 ${num(r) * 2}a${num(r)} ${num(r)} 0 0 1 0 ${-num(r) * 2}Z`;

const rectPath = ({ x, y, width, height, rx }) => {
  const X = num(x);
  const Y = num(y);
  const W = num(width);
  const H = num(height);
  const R = Math.min(num(rx), W / 2, H / 2);
  if (R <= 0) return `M${X} ${Y}H${X + W}V${Y + H}H${X}Z`;
  const arc = `a${R} ${R} 0 0 1 ${R} ${R}`;
  return [
    `M${X + R} ${Y}`,
    `H${X + W - R}`,
    arc,
    `V${Y + H - R}`,
    arc,
    `H${X + R}`,
    `a${-R} ${R} 0 0 1 ${-R} ${R}`,
    `V${Y + R}`,
    `a${-R} ${-R} 0 0 1 ${R} ${-R}`,
    "Z",
  ].join("");
};

const pointsPath = (points, close) => {
  const pairs = points
    .trim()
    .split(/\s+/)
    .map((pair) => pair.split(",").map(Number));
  if (pairs.some(([px, py]) => !Number.isFinite(px) || !Number.isFinite(py))) return null;
  const [first, ...rest] = pairs;
  return `M${first[0]} ${first[1]}${rest.map(([px, py]) => `L${px} ${py}`).join("")}${close ? "Z" : ""}`;
};

const toPaths = (svg) => {
  const elements = svg.match(/<(path|circle|rect|line|polyline|polygon)\b([^>]*?)\/?>/g) ?? [];
  const paths = [];
  for (const raw of elements) {
    const tag = raw.match(/^<(\w+)/)[1];
    const attrs = {};
    for (const [, key, value] of raw.matchAll(/([\w-]+)="([^"]*)"/g)) attrs[key] = value;
    if (tag === "path" && attrs.d) paths.push(attrs.d.trim());
    else if (tag === "circle") paths.push(circlePath(attrs));
    else if (tag === "rect") paths.push(rectPath(attrs));
    else if (tag === "line") paths.push(`M${num(attrs.x1)} ${num(attrs.y1)}L${num(attrs.x2)} ${num(attrs.y2)}`);
    else if (tag === "polyline") paths.push(pointsPath(attrs.points, false));
    else if (tag === "polygon") paths.push(pointsPath(attrs.points, true));
  }
  return paths.filter(Boolean);
};

const entries = [];
for (const [token, name] of Object.entries(ICONS)) {
  const response = await fetch(SOURCE(name));
  if (!response.ok) throw new Error(`Failed to download ${name}: HTTP ${response.status}`);
  const svg = (await response.text()).replace(/\s+/g, " ");
  const paths = toPaths(svg);
  if (!paths.length) throw new Error(`No geometry extracted for ${name}`);
  const body = paths.map((d) => `    "${d.replace(/"/g, '\\"')}",`).join("\n");
  entries.push(`  "${token}": [\n${body}\n  ],`);
}

const output = `// AUTO-GENERATED FILE - DO NOT EDIT BY HAND.
// Icon geometry vendored from Lucide (https://lucide.dev), ISC License.
// Regenerate with: node scripts/generate-icon-paths.mjs
export const LUCIDE_ICON_PATHS: Record<string, string[]> = {
${entries.join("\n")}
};
`;

writeFileSync(new URL("../src/presentation/components/common/iconPaths.ts", import.meta.url), output);
console.log(`Wrote ${entries.length} icons to src/presentation/components/common/iconPaths.ts`);
