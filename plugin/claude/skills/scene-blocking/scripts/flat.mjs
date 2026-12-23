#!/usr/bin/env node
// Flat drawing of a scene from above or from the side, with sight and reach checks. No dependencies.
import { readFileSync, writeFileSync } from 'node:fs';

const HELP = `node flat.mjs scene.json drawing.svg

Checks who can see or reach what, prints the answers, and draws them to scale. Meters throughout.

view    "top" (x right, y up the page) or "side" (x right, y is height; the ground is y = 0)
solids  things that block sight. Give each a name and one of:
          "box": [x0, y0, x1, y1]    "line": [[x, y], [x, y], ...]    "circle": [x, y, r]
        "open": true draws it without blocking: spokes, a rail, or in a top view a low table
people  top:  { "name", "at": [x, y], "face": degrees }   0 faces right, 90 faces up the page
        side: { "name", "head": [x, y], "feet": [x, y] }  any posture: a lying person's feet are level with the head
        "color" is optional
points  other things to look at or reach: { "saber tip": [x, y] }
sight   [["Guard", "saber tip"], ...]        can the first see the second?
reach   [["Guard", "saber tip", 0.8], ...]   is it within this many meters?
sweep   [{ "from": [x0, y0, x1, y1], "to": "saber tip" }]   from how much of this area can it be seen?

Example:
{
  "view": "top",
  "solids": [ { "name": "wall", "line": [[0, 1.2], [0, 3]] }, { "name": "table", "box": [1, 1, 2, 1.8], "open": true } ],
  "people": [ { "name": "Clerk", "at": [1.5, 2.3], "face": 270 }, { "name": "Guard", "at": [-1, 1], "face": 0 } ],
  "points": { "key": [1.2, 1.6] },
  "sight": [ ["Guard", "Clerk"], ["Clerk", "key"] ],
  "reach": [ ["Clerk", "key", 0.8] ],
  "sweep": [ { "from": [-3, 0, -0.5, 3], "to": "key" } ]
}`;

const [src, dest] = process.argv.slice(2);
if (!src || src === '-h' || src === '--help') { console.log(HELP); process.exit(0); }
const fail = m => { console.error('flat: ' + m); process.exit(1); };
if (!dest) fail('name the drawing to write, for example: node flat.mjs scene.json drawing.svg');
let S; try { S = JSON.parse(readFileSync(src, 'utf8')); } catch (e) { fail(`can't read ${src}: ${e.message}`); }

const KEYS = ['view', 'solids', 'people', 'points', 'sight', 'reach', 'sweep'];
for (const k of Object.keys(S)) if (!KEYS.includes(k)) fail(`unknown key "${k}". Use: ${KEYS.join(', ')}`);
if (!['top', 'side'].includes(S.view)) fail('"view" must be "top" or "side"');
const { view, solids = [], people = [], points = {}, sight = [], reach = [], sweep = [] } = S, side = view === 'side';
const nums = (v, n) => Array.isArray(v) && v.length === n && v.every(Number.isFinite);

// Shapes become outlines: a list of edges, plus whether the inside is solid too.
for (const o of solids) {
  if (!o.name) fail('every solid needs a name');
  if (nums(o.box, 4)) { const [a, b, c, d] = o.box; o.pts = [[a, b], [c, b], [c, d], [a, d]]; o.closed = true; }
  else if (Array.isArray(o.line) && o.line.length > 1 && o.line.every(p => nums(p, 2))) o.pts = o.line;
  else if (nums(o.circle, 3)) { const [x, y, r] = o.circle; o.pts = [...Array(32).keys()].map(i => [x + r * Math.cos(i * Math.PI / 16), y + r * Math.sin(i * Math.PI / 16)]); o.closed = true; }
  else fail(`solid "${o.name}" needs a box [x0,y0,x1,y1], a line [[x,y],[x,y]] or a circle [x,y,r]`);
}
const where = {};
const place = (name, p) => { if (name in where) fail(`two things are called "${name}"`); where[name] = p; };
for (const p of people) {
  if (!p.name) fail('every person needs a name');
  if (side ? !(nums(p.head, 2) && nums(p.feet, 2)) : !nums(p.at, 2)) fail(`"${p.name}" needs ${side ? '"head" and "feet"' : '"at"'} as [x, y] in a ${view} view`);
  place(p.name, side ? p.head : p.at);
}
for (const [n, p] of Object.entries(points)) { if (!nums(p, 2)) fail(`point "${n}" must be [x, y]`); place(n, p); }
const find = n => where[n] || fail(`nothing is called "${n}". Names: ${Object.keys(where).join(', ')}`);

const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const turn = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
const crosses = (a, b, c, d) => turn(a, b, c) * turn(a, b, d) <= 0 && turn(c, d, a) * turn(c, d, b) <= 0 && Math.abs(turn(a, b, c)) + Math.abs(turn(a, b, d)) > 1e-12;
const inside = (p, pts) => pts.reduce((hit, a, i) => { const b = pts[(i + 1) % pts.length]; return (a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0] ? !hit : hit; }, false);
// Stop 2 cm short of each end, so a hand resting on a table isn't hidden by the table.
const blockers = (a, b) => {
  const L = dist(a, b); if (L < .05) return [];
  const at = m => [a[0] + (b[0] - a[0]) * m / L, a[1] + (b[1] - a[1]) * m / L], p = at(.02), q = at(L - .02);
  return solids.filter(o => !o.open && (o.pts.some((c, i) => (o.closed || i < o.pts.length - 1) && crosses(p, q, c, o.pts[(i + 1) % o.pts.length])) || (o.closed && inside(p, o.pts)))).map(o => o.name);
};

const rays = [], out = [], m = v => v.toFixed(1) + ' m';
for (const [a, b] of sight) {
  const p = find(a), q = find(b), by = blockers(p, q), notes = [];
  if (!by.length && !side) {
    const who = people.find(x => x.name === a);
    if (Number.isFinite(who?.face)) { const off = Math.abs(((Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI - who.face) % 360 + 540) % 360 - 180); if (off > 100) notes.push(`it's behind ${a}`); }
    const L = dist(p, q);
    for (const x of people) if (x.name !== a && x.name !== b) { const u = ((x.at[0] - p[0]) * (q[0] - p[0]) + (x.at[1] - p[1]) * (q[1] - p[1])) / (L * L || 1); if (u > 0 && u < 1 && dist(x.at, [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]) < .25) notes.push(`${x.name} is in the way`); }
  }
  out.push(`sight  ${a} -> ${b}: ${by.length ? 'blocked by ' + by.join(', ') : notes.length ? 'clear, but ' + notes.join(' and ') : 'clear'} (${m(dist(p, q))})`);
  rays.push({ p, q, c: by.length ? '#c22222' : notes.length ? '#c77700' : '#2a8a3a' });
}
for (const [a, b, r] of reach) {
  if (!Number.isFinite(r)) fail(`reach ["${a}", "${b}"] needs a distance in meters`);
  const p = find(a), q = find(b), d = dist(p, q);
  out.push(`reach  ${a} -> ${b}: ${d <= r ? 'yes' : 'no, short by ' + (d - r).toFixed(2) + ' m'} (${d.toFixed(2)} m, reach ${r} m)`);
}
for (const { from, to } of sweep) {
  if (!nums(from, 4)) fail('sweep "from" must be [x0, y0, x1, y1]');
  const q = find(to), [x0, x1] = [from[0], from[2]].sort((a, b) => a - b), [y0, y1] = [from[1], from[3]].sort((a, b) => a - b);
  const steps = (a, b) => { const n = Math.min(60, Math.max(1, Math.round((b - a) / .05))); return [...Array(n + 1).keys()].map(i => a + (b - a) * i / n); };
  const all = steps(x0, x1).flatMap(x => steps(y0, y1).map(y => [x, y])), seen = all.filter(p => !blockers(p, q).length), span = i => { const v = seen.map(p => p[i]); return `${Math.min(...v).toFixed(2)} to ${Math.max(...v).toFixed(2)}`; };
  out.push(`sweep  ${to}: seen from ${seen.length} of ${all.length} positions` + (seen.length && seen.length < all.length ? `, all within x ${span(0)}, y ${span(1)}` : ''));
}

// Drawing
const every = [...solids.flatMap(o => o.pts), ...Object.values(where), ...(side ? people.map(p => p.feet) : []), ...sweep.flatMap(s => [[s.from[0], s.from[1]], [s.from[2], s.from[3]]]), ...(side ? [[Object.values(where)[0]?.[0] ?? 0, 0]] : [])];
if (!every.length) fail('nothing to draw');
const lo = [0, 1].map(i => Math.min(...every.map(p => p[i]))), hi = [0, 1].map(i => Math.max(...every.map(p => p[i])));
const PAD = 90, k = Math.min(820 / Math.max(hi[0] - lo[0], .5), 620 / Math.max(hi[1] - lo[1], .5)), W = Math.max(480, Math.round((hi[0] - lo[0]) * k + PAD * 2)), H = Math.round((hi[1] - lo[1]) * k + PAD * 2);
const X = p => +((W - (hi[0] - lo[0]) * k) / 2 + (p[0] - lo[0]) * k).toFixed(1), Y = p => +(H - PAD - (p[1] - lo[1]) * k).toFixed(1), xy = p => `${X(p)},${Y(p)}`;
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const g = [], used = [], COLORS = ['#2f6fd6', '#c2410c', '#7c3aed', '#0f766e', '#be185d', '#a16207', '#4d7c0f', '#475569'];
for (const p of Object.values(where)) used.push([X(p) - 12, Y(p) - 12, X(p) + 12, Y(p) + 12]);
// Put each label in the first free spot around its thing.
const label = (p, t, c, gap = 16, middle = false) => {
  const w = String(t).length * 8.6 + 4, x = X(p), y = Y(p);
  const spots = [...(middle ? [[x - w / 2, y - 9]] : []), ...[1, 1.8, 2.8].flatMap(f => [[x + gap * f, y - 9], [x - gap * f - w, y - 9], [x - w / 2, y - gap * f - 18], [x - w / 2, y + gap * f]])].map(([a, b]) => [a, b, a + w, b + 18]);
  const free = r => r[0] > 2 && r[1] > 2 && r[2] < W - 2 && r[3] < H - 2 && !used.some(u => r[0] < u[2] && r[2] > u[0] && r[1] < u[3] && r[3] > u[1]), r = spots.find(free) || spots[0];
  used.push(r); g.push(`<text x="${r[0] + 2}" y="${r[1] + 14}" fill="${c}" stroke="#fff" stroke-width="4" paint-order="stroke">${esc(t)}</text>`);
};
for (const s of sweep) { const [a, b, c, d] = s.from; g.push(`<rect x="${Math.min(X([a, b]), X([c, d]))}" y="${Math.min(Y([a, b]), Y([c, d]))}" width="${Math.abs(c - a) * k}" height="${Math.abs(d - b) * k}" fill="#fde68a" fill-opacity=".45"/>`); }
if (side) g.push(`<line x1="0" x2="${W}" y1="${Y([0, 0])}" y2="${Y([0, 0])}" stroke="#999" stroke-width="3"/>`);
for (const o of solids) g.push(`<${o.closed ? 'polygon' : 'polyline'} points="${o.pts.map(xy).join(' ')}" fill="${o.closed && !o.open ? '#9ca3af' : 'none'}" stroke="${o.open ? '#c4c4c4' : '#444'}" stroke-width="${o.closed ? 3 : o.open ? 4 : 7}"/>`);
people.forEach((p, i) => { p.c = p.color || COLORS[i % COLORS.length]; const h = side ? p.head : p.at;
  if (side) g.push(`<line x1="${X(h)}" y1="${Y(h)}" x2="${X(p.feet)}" y2="${Y(p.feet)}" stroke="${esc(p.c)}" stroke-width="${Math.max(8, .22 * k).toFixed(1)}" stroke-linecap="round" stroke-opacity=".45"/>`);
  else if (Number.isFinite(p.face)) { const f = p.face * Math.PI / 180; g.push(`<line x1="${X(h)}" y1="${Y(h)}" x2="${X(h) + 26 * Math.cos(f)}" y2="${Y(h) - 26 * Math.sin(f)}" stroke="${esc(p.c)}" stroke-width="5" stroke-linecap="round"/>`); } });
for (const r of rays) g.push(`<line x1="${X(r.p)}" y1="${Y(r.p)}" x2="${X(r.q)}" y2="${Y(r.q)}" stroke="${r.c}" stroke-width="2.5" stroke-dasharray="8 5"/>`);
for (const p of people) { const h = side ? p.head : p.at; g.push(`<circle cx="${X(h)}" cy="${Y(h)}" r="11" fill="${esc(p.c)}"/>`); }
for (const p of Object.values(points)) g.push(`<circle cx="${X(p)}" cy="${Y(p)}" r="6" fill="#111"/>`);
for (const p of people) label(side ? p.head : p.at, p.name, esc(p.c));
for (const [n, p] of Object.entries(points)) label(p, n, '#111', 11);
for (const o of solids) { const n = o.closed ? o.pts.length : 2; label([0, 1].map(i => o.pts.slice(0, n).reduce((s, p) => s + p[i], 0) / n), o.name, '#555', 10, o.closed); }
const bar = [1, 2, 5, 10, 20, 50].find(b => b * k > 60) || 100;
g.push(`<path d="M20 ${H - 22}h${(bar * k).toFixed(1)}" stroke="#444" stroke-width="3"/><text x="20" y="${H - 30}" fill="#444">${bar} m, ${side ? 'from the side' : 'from above'}</text>`);
writeFileSync(dest, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Helvetica, Arial, sans-serif" font-size="16"><rect width="${W}" height="${H}" fill="#fff"/>\n${g.join('\n')}\n</svg>\n`);
console.log([...out, `wrote ${dest}`].join('\n'));
