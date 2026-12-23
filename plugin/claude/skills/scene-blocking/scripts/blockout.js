// Gray blockout kit for Baku (headless Blender). Import it from a scene file:
//   import { stage } from './blockout.js';
//   const S = stage({ seconds: 8 });
//   ...set, actors, shots...
//   return S.finish();
// Meters, Z up, degrees, seconds. How to use it: baku.md in the skill's resources
import bpy from 'bpy';
const D = bpy.data;

// ---------- vectors ----------
const add = (a, b) => a.map((v, i) => v + b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), mul = (a, s) => a.map(v => v * s);
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2], len = a => Math.sqrt(dot(a, a)), norm = a => mul(a, 1 / (len(a) || 1));
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const mix = (a, b, u) => a.map((v, i) => v + (b[i]-v)*u), rad = d => d*Math.PI/180, UP = [0,0,1], ID = [1,0,0,0];
function quat(X, Y, Z) {
  const m = [[X[0],Y[0],Z[0]],[X[1],Y[1],Z[1]],[X[2],Y[2],Z[2]]], t = m[0][0]+m[1][1]+m[2][2];
  if (t > 0) { const s = Math.sqrt(t+1)*2; return [s/4,(m[2][1]-m[1][2])/s,(m[0][2]-m[2][0])/s,(m[1][0]-m[0][1])/s]; }
  if (m[0][0] > m[1][1] && m[0][0] > m[2][2]) { const s = Math.sqrt(1+m[0][0]-m[1][1]-m[2][2])*2; return [(m[2][1]-m[1][2])/s,s/4,(m[0][1]+m[1][0])/s,(m[0][2]+m[2][0])/s]; }
  if (m[1][1] > m[2][2]) { const s = Math.sqrt(1+m[1][1]-m[0][0]-m[2][2])*2; return [(m[0][2]-m[2][0])/s,(m[0][1]+m[1][0])/s,s/4,(m[1][2]+m[2][1])/s]; }
  const s = Math.sqrt(1+m[2][2]-m[0][0]-m[1][1])*2; return [(m[1][0]-m[0][1])/s,(m[0][2]+m[2][0])/s,(m[1][2]+m[2][1])/s,s/4];
}
function alongZ(z, hint = UP) { z = norm(z); if (Math.abs(dot(z, hint)) > .98) hint = [1,0,0]; const x = norm(cross(hint, z)); return quat(x, cross(z, x), z); }
function ik(a, target, l1, l2, pole) {
  const d = sub(target, a), dir = norm(d), L = Math.max(Math.min(len(d), (l1+l2)*.999), Math.abs(l1-l2)+.02);
  const k = (l1*l1-l2*l2+L*L)/(2*L), h = Math.sqrt(Math.max(l1*l1-k*k, 0)), p = norm(sub(pole, mul(dir, dot(pole, dir))));
  return [add(add(a, mul(dir, k)), mul(p, h)), add(a, mul(dir, L)), len(d)-(l1+l2)];
}
const EASE = { smooth: u => u*u*(3-2*u), linear: u => u, snap: u => 1-Math.pow(1-u, 3), fall: u => u*u };

// pelvis height, lean, foot (forward, side, up), rest hand (forward, side, up from the ground) for a 1.7 m adult
const POSTURE = {
  stand:  { z:.91, lean:0,   f0:[0,.1,0],    f1:[0,-.1,0],    h0:[.08,.24,.86], h1:[.08,-.24,.86], back:0 },
  crouch: { z:.52, lean:38,  f0:[.2,.13,0],  f1:[-.18,-.13,0],h0:[.45,.2,.45],  h1:[.45,-.2,.45],  back:0 },
  kneel:  { z:.5,  lean:4,   f0:[-.42,.11,0],f1:[-.42,-.11,0],h0:[.2,.17,.48],  h1:[.2,-.17,.48],  back:0 },
  sit:    { z:.13, lean:-6,  f0:[.6,.13,0],  f1:[.6,-.13,0],  h0:[.32,.15,.36], h1:[.32,-.15,.36], back:0 },
  prone:  { z:.14, lean:86,  f0:[-.82,.12,.02], f1:[-.82,-.12,.02], h0:[.78,.3,.05], h1:[.78,-.3,.05], back:1 },
  supine: { z:.12, lean:88,  f0:[-.82,.12,.02], f1:[-.82,-.12,.02], h0:[.05,.3,.06], h1:[.05,-.3,.06], back:-1 } };
const PALETTE = { blue:[.10,.28,.75], yellow:[.90,.62,.08], red:[.70,.07,.05], green:[.10,.48,.18], purple:[.42,.14,.60], orange:[.85,.33,.05], teal:[.05,.50,.52], pink:[.85,.35,.50],
  gray:[.40,.39,.38], grey:[.40,.39,.38], light:[.60,.59,.57], dark:[.20,.17,.15], ground:[.27,.27,.27], fire:[1,.45,.08], rope:[.92,.88,.74], steel:[.85,.90,.95], skin:[.80,.66,.55], white:[1,1,1], black:[0,0,0] };

export function stage({ seconds = 0, fps = 24, size = [1280, 720] } = {}) {
  for (const o of Array.from(D.objects)) D.objects.remove(o, { do_unlink: true });
  const sc = bpy.context.scene, mats = {}, tracks = [], actors = {}, beasts = {}, props = [], anchor = {}, warn = [];
  let shots = [], captions = [], origin = [0,0,0], turn = 0;
  sc.timeline_markers.clear(); sc.render.fps = fps; sc.render.resolution_x = size[0]; sc.render.resolution_y = size[1]; sc.render.resolution_percentage = 100;

  // unit meshes
  const N = 14, ring = i => [Math.cos(2*Math.PI*i/N), Math.sin(2*Math.PI*i/N)], ids = [...Array(N).keys()];
  const make = (name, v, f, smooth) => { const m = D.meshes.new(name); m.from_pydata(v, [], f); m.update(); if (smooth) m.shade_smooth(); return m; };
  const CYL = make('cyl', [0,1].flatMap(z => ids.map(i => [...ring(i), z])), [...ids.map(i => [i,(i+1)%N,N+(i+1)%N,N+i]), [...ids].reverse(), ids.map(i => N+i)]);
  const R = 8, sv = [[0,0,-1]], sf = [], sid = (r, i) => 1+(r-1)*N+(i%N);
  for (let r = 1; r < R; r++) for (const i of ids) { const p = -Math.PI/2+Math.PI*r/R; sv.push([Math.cos(p)*ring(i)[0], Math.cos(p)*ring(i)[1], Math.sin(p)]); }
  sv.push([0,0,1]); for (const i of ids) { sf.push([0,sid(1,i+1),sid(1,i)], [sid(R-1,i),sid(R-1,i+1),sv.length-1]); for (let r = 1; r < R-1; r++) sf.push([sid(r,i),sid(r,i+1),sid(r+1,i+1),sid(r+1,i)]); }
  const SPH = make('sph', sv, sf, true), CUBE = make('cube', [[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]], [[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]);
  function mat(c) { const key = String(c); if (mats[key]) return mats[key]; const rgb = Array.isArray(c) ? c : PALETTE[c]; if (!rgb) throw new Error(`unknown color "${c}"; use ${Object.keys(PALETTE).join(', ')} or [r,g,b]`);
    const m = D.materials.new('c_'+key); m.diffuse_color = [...rgb, 1]; return mats[key] = m; }
  function put(name, me, c) { const o = D.objects.new(name, me.copy()); o.data.materials.append(mat(c)); sc.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; return o; }
  function part(name, me, c) { const t = { o: put(name, me, c), d: [] }; tracks.push(t); return (loc, q, s) => t.d.push([...loc, ...q, ...s]); }
  const limb = (set, a, b, r) => set(a, alongZ(sub(b, a)), [r, r, Math.max(len(sub(b, a)), .001)]);

  // ---------- set ----------
  const place = p => { const c = Math.cos(rad(turn)), s = Math.sin(rad(turn)); return [origin[0]+p[0]*c-p[1]*s, origin[1]+p[0]*s+p[1]*c, origin[2]+(p[2]||0)]; };
  const S = {
    within(at, deg, fn) { const o = origin, t = turn; origin = place(at); turn += deg; fn(); origin = o; turn = t; },
    box(name, center, dims, { color = 'gray', turn: d = 0 } = {}) { const o = put(name, CUBE, color), a = rad(turn+d)/2; o.location = place(center); o.scale = dims; o.rotation_quaternion = [Math.cos(a),0,0,Math.sin(a)]; },
    rod(name, a, b, r = .04, { color = 'gray' } = {}) { a = place(a); b = place(b); const o = put(name, CYL, color); o.location = a; o.rotation_quaternion = alongZ(sub(b, a)); o.scale = [r, r, len(sub(b, a))]; },
    ball(name, c, r, { color = 'gray' } = {}) { const o = put(name, SPH, color); o.location = place(c); o.scale = Array.isArray(r) ? r : [r,r,r]; },
    ground([x0,x1], [y0,y1], z = 0) { S.box('Ground'+x0+'_'+y0+'_'+z, [(x0+x1)/2,(y0+y1)/2,z-.05], [x1-x0,y1-y0,.1], { color: 'ground' }); },
    wheel(name, c, r) { S.rod(name+'_hub', add(c,[0,-.07,0]), add(c,[0,.07,0]), .1); const p = (i, n, k) => [c[0]+k*Math.cos(2*Math.PI*i/n), c[1], c[2]+k*Math.sin(2*Math.PI*i/n)];
      for (let i = 0; i < 10; i++) S.rod(name+'_sp'+i, c, p(i,10,r-.05), .02); for (let i = 0; i < 18; i++) S.rod(name+'_rim'+i, p(i,18,r-.03), p(i+1,18,r-.03), .035); },
    // Tail at `at`, body running along +x (then turned by `face`). `bed` is the height of its underside.
    wagon(name, at, face = 0, { length = 3.2, load = 2, bed = .95, wheel = .62 } = {}) { S.within(at, face, () => {
      S.box(name+'_bed', [length/2,0,bed+.05], [length,1.3,.1]); S.box(name+'_tail', [0,0,bed+.1], [.05,1.4,.24]); for (const s of [-1,1]) S.box(name+'_side'+s, [length/2,s*.66,bed+.17], [length,.05,.22]);
      for (let i = 0; i < load; i++) for (const s of [-1,1]) for (const k of [0,1]) S.box(name+'_bale'+i+s+k, [length-.5-i*.88,s*.32,bed+.31+k*.42], [.82,.6,.4], { color: 'light' });
      for (const x of [.7,length-.7]) { S.rod(name+'_axle'+x, [x,-.95,wheel], [x,.95,wheel], .045); for (const s of [-1,1]) S.wheel(name+'_wh'+x+s, [x,s*.88,wheel], wheel); } }); },

    // ---------- people, animals, things ----------
    // keys: [[t, { at:[x,y], face, posture, look, lh, rh, lf, rf, lhAim, rhAim, lift, lean }, ease?], ...]; values carry forward
    actor(name, { height = 1.7, color = 'blue', hold = {}, keys }) {
      const s = height/1.7, P = {}, k = String(name);
      for (const n of ['torso','hips','el0','el1','kn0','kn1','hair']) P[n] = part(k+'|'+n, SPH, color); for (const n of ['neck','ua0','ua1','fa0','fa1','th0','th1','sh0','sh1']) P[n] = part(k+'|'+n, CYL, color);
      for (const n of ['head','nose','ha0','ha1','ft0','ft1']) P[n] = part(k+'|'+n, SPH, 'skin');
      const held = {}; for (const [side, h] of Object.entries(hold)) held[side] = { ...h, set: part(k+'|held_'+side, h.kind === 'blade' ? CUBE : CYL, h.color || (h.kind === 'blade' ? 'steel' : 'light')) };
      let prev = { at:[0,0], face:0, posture:'stand', look:null, lh:null, rh:null, lhAim:null, rhAim:null, lift:0, lean:null, lf:null, rf:null };
      const full = keys.map(([t, p, e]) => { for (const q of Object.keys(p)) if (!(q in prev)) throw new Error(`${name}: unknown key "${q}"; use ${Object.keys(prev).join(', ')}`); prev = { ...prev, ...p }; if (!POSTURE[prev.posture]) throw new Error(`${name}: unknown posture "${prev.posture}"; use ${Object.keys(POSTURE).join(', ')}`); return { t, ...prev, ease: e || 'smooth' }; });
      actors[k] = { s, P, held, full, dist: 0, last: null }; },
    beast(name, { height = 1.3, color = 'dark', keys }) { const P = {}; for (const n of ['body','chest','head']) P[n] = part(name+'|'+n, SPH, color); for (const n of ['neck','ear0','ear1','l0','l1','l2','l3','tail']) P[n] = part(name+'|'+n, CYL, color);
      let prev = { at:[0,0], face:0, lift:0 }; beasts[name] = { s: height/1.3, P, full: keys.map(([t, p, e]) => { prev = { ...prev, ...p }; return { t, ...prev, ease: e || 'smooth' }; }) }; },
    // ends are points or anchors such as 'Boy.rh'; sag is meters, or keys [[t, meters], ...]
    rope(name, from, to, { sag = .05, n = 8 } = {}) { const seg = [...Array(n)].map((_, i) => part(name+'|'+i, CYL, 'rope')), sg = Array.isArray(sag) ? track(sag) : () => sag;
      props.push(t => { const a = at(from), b = at(to), pt = u => add(mix(a, b, u), [0,0,-4*sg(t)*u*(1-u)]); seg.forEach((q, i) => limb(q, pt(i/n), pt((i+1)/n), .014)); }); },
    thing(name, { dims = [.1,.1,.1], color = 'light', keys }) { const q = part(name, CUBE, color), ps = keys.map(([t, p, e]) => ({ t, p, ease: e || 'smooth' }));
      props.push(t => { const [a, b, u] = span(ps, t), p = mix(at(a.p), at(b.p), u); anchor[name] = p; q(p, ID, dims); }); },
    // ---------- cameras ----------
    // { id, a, b, from, to?, at, atTo?, mm, show: [anchors] }, { ..., eyes: 'Name', at, mm } or { ..., plan: [x, y], width }; stills take t instead of a and b
    shots(list) { shots = list.map((s, i) => { if (seconds > 0) return s; return { ...s, a: i/fps, b: (i+1)/fps }; }); },
    captions(list) { captions = list; },
    finish, anchor,
  };
  function track(keys) { const k = keys.map(([t, v, e]) => ({ t, v, ease: e || 'smooth' })); return t => { const [a, b, u] = span(k, t); return a.v+(b.v-a.v)*u; }; }
  function span(k, t) { if (t <= k[0].t) return [k[0], k[0], 0]; for (let i = 1; i < k.length; i++) if (t <= k[i].t) return [k[i-1], k[i], EASE[k[i].ease]((t-k[i-1].t)/(k[i].t-k[i-1].t))]; const z = k[k.length-1]; return [z, z, 0]; }
  function at(v) { if (Array.isArray(v) && typeof v[0] === 'string') return add(at(v[0]), v.slice(1)); if (typeof v !== 'string') return v.length === 2 ? [...v, 0] : v;
    if (!anchor[v]) throw new Error(`unknown anchor "${v}"; have ${Object.keys(anchor).join(', ')}`); return anchor[v]; }

  function body(name, A, t) { // pass 1: where the trunk is, so others can look at it
    const [a, b, u] = span(A.full, t), pa = POSTURE[a.posture], pb = POSTURE[b.posture], s = A.s, L = k => Array.isArray(pa[k]) ? mix(pa[k], pb[k], u) : pa[k]+(pb[k]-pa[k])*u;
    let df = ((b.face-a.face+540)%360+360)%360-180; const y = rad(a.face+df*u), F0 = [Math.cos(y),Math.sin(y),0], Lf = [-Math.sin(y),Math.cos(y),0], xy = mix(a.at, b.at, u), lift = a.lift+(b.lift-a.lift)*u;
    const la = a.lean ?? pa.lean, lb = b.lean ?? pb.lean, th = rad(la+(lb-la)*u), U = add(mul(UP, Math.cos(th)), mul(F0, Math.sin(th))), p = [xy[0], xy[1], lift+L('z')*s], ch = add(p, mul(U, .46*s)), hd = add(add(ch, mul(U, .2*s)), [0,0,.07*s*Math.sin(Math.max(th,0))*(L('back') < 0 ? .3 : 1)]);
    const vel = A.last ? sub(xy, A.last) : [0,0], d = Math.hypot(vel[0], vel[1]); if (A.last) A.dist += d; A.last = xy; A.w = Math.min(1, (A.w||0)*.7+.3*Math.min(1, d*fps/.35)); if (d > 1e-5) A.dir = [vel[0]/d, vel[1]/d, 0];
    A.now = { a, b, u, F0, Lf, U, F: sub(mul(F0, Math.cos(th)), mul(UP, Math.sin(th))), p, ch, hd, L, lift, y, flip: L('back') };
    anchor[name+'.head'] = hd; anchor[name+'.chest'] = add(p, mul(U, .3*s)); anchor[name+'.hips'] = p; anchor[name+'.feet'] = [xy[0], xy[1], lift]; if (!anchor[name+'.lh']) for (const k of ['lh','rh','lf','rf','lknee','rknee','lel','rel','lsh','rsh']) anchor[name+'.'+k] = p; }
  function pose(name, A, t) { // pass 2: limbs
    const { a, b, u, F0, Lf, U, p, ch, hd, L, lift, flip } = A.now, F = flip < 0 ? mul(A.now.F, -1) : A.now.F, side = flip < 0 ? mul(Lf, -1) : Lf, s = A.s, P = A.P, q = quat(F, side, U);
    P.torso(add(p, mul(U, .28*s)), q, [.12*s,.18*s,.29*s]); P.hips(p, q, [.12*s,.155*s,.12*s]); limb(P.neck, ch, hd, .05*s);
    const fwd = add(hd, flip > .5 ? add(mul(F0, 2), [0,0,-.2]) : flip < -.5 ? add(mul(F0, .4), [0,0,2]) : mul(F0, 3)), lk = mix(a.look ? at(a.look) : fwd, b.look ? at(b.look) : fwd, u), d = norm(sub(lk, hd)), hs = norm(cross(Math.abs(d[2]) > .97 ? U : UP, d)), hu = cross(d, hs), hq = quat(d, hs, hu);
    P.head(hd, hq, [.105*s,.085*s,.125*s]); P.nose(add(hd, mul(d, .105*s)), hq, [.045*s,.02*s,.025*s]); P.hair(add(add(hd, mul(hu, .05*s)), mul(d, -.035*s)), hq, [.1*s,.093*s,.1*s]);
    const spot = (v, base) => add(add(add([p[0],p[1],base], mul(F0, v[0]*s)), mul(Lf, v[1]*s)), [0,0,v[2]*s]), stride = 1.3*s;
    [['l',1],['r',-1]].forEach(([h, sg], i) => {
      const m = flip < -.5 ? -1 : 1, sh = add(ch, mul(Lf, m*sg*.19*s)), rest = spot(mir(L('h'+i), m), lift), k = h+'h', tgt = mix(a[k] ? at(a[k]) : rest, b[k] ? at(b[k]) : rest, u), [el, ha, over] = ik(sh, tgt, .28*s, .27*s, add(mul(U, -.6), add(mul(Lf, m*sg*.6), mul(F0, -.4))));
      if (over > .08 && (a[k] || b[k]) && u > .98) { const m = `${name}.${k} misses its target by ${over.toFixed(2)} m at ${t.toFixed(1)} s`; if (!warn.some(w => w.startsWith(`${name}.${k} misses`))) warn.push(m); }
      limb(P['ua'+i], sh, el, .045*s); limb(P['fa'+i], el, ha, .036*s); P['el'+i](el, ID, [.046*s,.046*s,.046*s]); P['ha'+i](ha, ID, [.05*s,.05*s,.05*s]); anchor[name+'.'+k] = ha;
      let ft = spot(mir(L('f'+i), m), lift); const w = (A.w||0)*(1-Math.abs(flip)); if (w > .02 && A.dir) { const ph = ((A.dist/stride+i*.5)%1+1)%1, r = ph < .5 ? stride/4-stride*ph : -stride/4+stride*(ph-.5), up = ph < .5 ? 0 : .11*s*Math.sin((ph-.5)*2*Math.PI); ft = mix(ft, add(spot([0,L('f'+i)[1],0], lift), add(mul(A.dir, r), [0,0,up])), w); }
      const fk = h+'f', fr = ft; ft = mix(a[fk] ? at(a[fk]) : fr, b[fk] ? at(b[fk]) : fr, u); const hp = add(p, mul(Lf, m*sg*.09*s)), [kn, an] = ik(hp, add(ft, [0,0,.07*s]), .43*s, .42*s, flip > .5 ? [0,0,-1] : flip < -.5 ? UP : a.posture === 'sit' || b.posture === 'sit' ? add(F0, UP) : F0), fd = Math.abs(flip) > .5 ? mul(F0, -1) : F0;
      anchor[name+'.'+fk] = an; anchor[name+'.'+h+'knee'] = kn; anchor[name+'.'+h+'el'] = el; anchor[name+'.'+h+'sh'] = sh; limb(P['th'+i], hp, kn, .065*s); limb(P['sh'+i], kn, an, .048*s); P['kn'+i](kn, ID, [.062*s,.062*s,.062*s]); P['ft'+i](add(an, add(mul(fd, .06*s), [0,0,-.03*s])), quat(fd, Lf, cross(fd, Lf)), [.12*s,.045*s,.04*s]);
      const w2 = A.held[h]; if (w2) { const base = add(F0, [0,0,-.5]), dir = norm(mix(a[k+'Aim'] || base, b[k+'Aim'] || base, u)), l = w2.length || .75, grip = w2.grip ?? (w2.kind === 'spear' ? .4 : 0); if (w2.kind === 'blade') w2.set(add(ha, mul(dir, l/2+.06)), alongZ(dir), [.012,.05,l]); else w2.set(add(ha, mul(dir, -l*grip)), alongZ(dir), [.018,.018,l]); anchor[name+'.'+h+'tip'] = add(ha, mul(dir, l*(1-grip))); } }); }
  const mir = (v, m) => [v[0], v[1]*m, v[2]];
  function animal(name, B, t) { const [a, b, u] = span(B.full, t), y = rad(a.face+(((b.face-a.face+540)%360+360)%360-180)*u), F = [Math.cos(y),Math.sin(y),0], Lf = [-Math.sin(y),Math.cos(y),0], g = mix(a.at, b.at, u), s = B.s, z = a.lift+(b.lift-a.lift)*u, w = (f, l, h) => add(add([g[0],g[1],z+h*s], mul(F, f*s)), mul(Lf, l*s)), q = quat(F, Lf, UP);
    const planted = [a.at[0], a.at[1]], lagv = sub([...g, 0], [...planted, 0]), lag = len(lagv) < .5 ? mul(lagv, -.7) : [0,0,0];
    B.P.body(w(-.1,0,1.02), q, [.62*s,.27*s,.3*s]); B.P.chest(w(.35,0,1.05), q, [.28*s,.25*s,.3*s]); const nk = w(.75,0,1.42); limb(B.P.neck, w(.42,0,1.12), nk, .12*s); B.P.head(w(.87,0,1.36), alongZ(add(mul(F, .75), [0,0,-.65])), [.1*s,.09*s,.27*s]);
    [-1,1].forEach((e, i) => limb(B.P['ear'+i], w(.72,e*.06,1.48), w(.65,e*.1,1.7), .025*s)); [[.38,.15],[.38,-.15],[-.5,.15],[-.5,-.15]].forEach(([f,l], i) => limb(B.P['l'+i], w(f,l,.9), add(w(f,l,0), lag), .06*s)); limb(B.P.tail, w(-.68,0,1.12), w(-.82,0,.55), .03*s);
    anchor[name+'.head'] = w(.95,0,1.32); anchor[name+'.chest'] = w(.3,0,1.05); anchor[name+'.halter'] = w(1,0,1.15); anchor[name+'.back'] = w(0,0,1.32); }

  function curves(idb, spec) { idb.animation_data_create(); const act = D.actions.new(idb.name+'_act'); idb.animation_data.action = act;
    for (const [path, index, vals] of spec) { if (vals.every(v => Math.abs(v-vals[0]) < 1e-6)) { if (index < 0) idb[path] = vals[0]; else idb[path][index] = vals[0]; continue; }
      const fc = act.fcurve_ensure_for_datablock(idb, path, index < 0 ? {} : { index }), co = []; vals.forEach((v, i) => co.push(i+1, Number(v))); fc.keyframe_points.add(vals.length); fc.keyframe_points.foreach_set('co', co); fc.update(); } }
  function text(name, str, sz, c) { const cu = D.curves.new(name, 'FONT'); cu.body = str; cu.size = sz; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.materials.append(mat(c)); const o = D.objects.new(name, cu); o.rotation_mode = 'QUATERNION'; o.display.show_shadows = false; sc.collection.objects.link(o); return o; }

  // Bakes everything, checks each shot's `show` list, the `sight` pairs [[who, whom, t], ...] and the `sweep` areas, and returns a report.
  function finish({ sight = [], sweep = [] } = {}) {
    if (!shots.length) throw new Error('no shots: call S.shots([...]) first');
    const total = seconds > 0 ? Math.round(seconds*fps) : shots.length; sc.frame_start = 1; sc.frame_end = total;
    const cam = D.objects.new('Cam', D.cameras.new('Cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.rotation_mode = 'QUATERNION'; cam.data.clip_start = .02; cam.data.clip_end = 300; cam.data.sensor_width = 36;
    const ct = { o: cam, d: [] }, lens = [], pick = t => shots.find(s => t >= s.a-1e-6 && t < s.b-1e-6) || shots[shots.length-1], snaps = [], isPlan = [];
    const labels = Object.keys({ ...actors, ...beasts }).map(n => { const o = text(n+'|label', n, 1, 'black'), tr = { o, d: [] }; tracks.push(tr); return { n, tr }; });
    // Anchors can point at someone evaluated later in the frame, so settle the first frame before recording.
    const step = t => { for (const [n, A] of Object.entries(actors)) body(n, A, t); for (const [n, B] of Object.entries(beasts)) animal(n, B, t); for (const [n, A] of Object.entries(actors)) pose(n, A, t); for (const p of props) p(t); };
    for (let i = 0; i < 2; i++) { for (const n of Object.keys(actors)) { actors[n].last = null; actors[n].w = 0; } step(0); } for (const tr of tracks) tr.d = []; warn.length = 0;
    for (let f = 1; f <= total; f++) { const t = (f-1)/fps, s = pick(t), act = seconds > 0 ? t : s.t || 0; if (!seconds) for (const A of Object.values(actors)) { A.last = null; A.w = 0; } step(act); let p, q, mm;
      if (s.plan) { const w = s.width || 12; p = [s.plan[0], s.plan[1], 80]; mm = 36*80/w; q = ID; }
      else { if (s.eyes) s.from = s.eyes+'.head'; const u = EASE.smooth(Math.min(1, Math.max(0, (t-s.a)/(s.b-s.a)))); p = s.to ? mix(at(s.from), at(s.to), u) : at(s.from); const g = s.atTo ? mix(at(s.at), at(s.atTo), u) : at(s.at), z = norm(sub(p, g)), x = norm(cross(UP, z)); q = quat(x, cross(z, x), z); mm = s.mm || 28; }
      ct.d.push([...p, ...q, 1,1,1]); lens.push(mm); isPlan.push(!!s.plan); snaps.push({ ...anchor });
      for (const { n, tr } of labels) { const h = (s.width || 12)*.034, hd = anchor[n+'.head']; tr.d.push([hd[0], hd[1]+h*1.1, 3.2, ...ID, h,h,h]); } }
    tracks.push(ct);
    const inHead = o => shots.map(s => s.eyes).some(e => e && ['head','nose','hair','neck'].some(k => o.name === e+'|'+k));
    for (const { o, d } of tracks) { for (let i = 1; i < d.length; i++) { let s = 0; for (let k = 3; k < 7; k++) s += d[i][k]*d[i-1][k]; if (s < 0) for (let k = 3; k < 7; k++) d[i][k] *= -1; }
      const spec = [...Array(10).keys()].map(k => [k < 3 ? 'location' : k < 7 ? 'rotation_quaternion' : 'scale', k < 3 ? k : k < 7 ? k-3 : k-7, d.map(r => r[k])]); if (o.name.endsWith('|label')) spec.push(['hide_render', -1, isPlan.map(v => !v)]); if (inHead(o)) spec.push(['hide_render', -1, d.map((_, i) => { const e = pick(i/fps).eyes; return !!e && o.name.startsWith(e+'|'); })]); curves(o, spec); }
    curves(cam.data, [['lens', -1, lens]]);
    captions.forEach(([a, b, str, c], i) => { const o = text('caption'+i, str, .0036, c || 'white'); bpy.context.view_layer.update(); const wide = o.dimensions[0]+.003; if (wide > .096) warn.push(`caption ${i+1} is wider than the frame: "${str}"`); const plate = put('caption_plate'+i, CUBE, 'black'); plate.display.show_shadows = false;
      for (const [q, z, dims] of [[o, -.1, [1,1,1]], [plate, -.1012, [wide,.0056,.0001]]]) { q.parent = cam; curves(q, [['location', 0, lens.map(() => 0)], ['location', 1, lens.map(l => -.0232*36/l)], ['location', 2, lens.map(() => z)], ...[0,1,2].map(k => ['scale', k, lens.map(l => dims[k]*36/l)]), ['hide_render', -1, lens.map((_, k) => !(k/fps >= a-1e-6 && k/fps < b-1e-6))]]); } });
    for (const s of shots) sc.timeline_markers.new(s.id, { frame: Math.round(s.a*fps)+1 });
    sc.render.engine = 'BLENDER_WORKBENCH'; const sh = sc.display.shading; sh.light = 'STUDIO'; sh.color_type = 'MATERIAL'; sh.show_shadows = true; sh.show_cavity = true; sh.show_object_outline = true; sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = .7; const w = D.worlds.new('Sky'); w.color = [.05,.06,.09]; sc.world = w;

    // ---------- checks ----------
    const who = a => a.split('.')[0], ray = (from, target, skip) => { let o = from, left = len(sub(target, from)); const dir = norm(sub(target, from)); for (let i = 0; i < 12; i++) { const h = sc.ray_cast(bpy.context.evaluated_depsgraph_get(), o, dir, { distance: left }); if (!h[0]) return null; const nm = h[4].name, own = nm.split('|')[0];
        if (skip.includes(own) || skip.includes(nm) || nm.endsWith('|label') || nm.startsWith('caption')) { const p = [h[1][0],h[1][1],h[1][2]]; left -= len(sub(p, o))+.01; o = add(p, mul(dir, .01)); if (left <= .02) return null; continue; } return nm; } return null; };
    // Hidden means most of a hand's width is covered at both ends, so a rope or a spoke doesn't count, near or far.
    const RING = [[0,0],[.08,0],[-.08,0],[0,.08],[0,-.08]], clear = (from, to, skip) => { const d = norm(sub(to, from)), x = norm(cross(Math.abs(d[2]) > .97 ? [1,0,0] : UP, d)), y = cross(d, x), off = (p, [i,j], k) => add(p, add(mul(x, i*k), mul(y, j*k)));
      let first = null, blocked = 0; for (const e of RING) for (const g of RING) { const h = ray(off(from, e, .6), off(to, g, 1), skip); if (h) { blocked++; first = first || h; } } return blocked >= 20 ? first : null; };
    const framing = []; for (const s of shots) for (const nm of s.show || []) for (const [lab, t] of seconds > 0 ? [['start', s.a], ['middle', (s.a+s.b)/2], ['end', s.b-1/fps]] : [['', s.a]]) { const i = Math.min(total-1, Math.round(t*fps)), c = ct.d[i], pt = snaps[i][nm]; if (!pt) { framing.push(`${s.id}: no anchor "${nm}"`); break; }
      const [qw,qx,qy,qz] = c.slice(3,7), v = sub(pt, c.slice(0,3)), X = [1-2*(qy*qy+qz*qz), 2*(qx*qy+qw*qz), 2*(qx*qz-qw*qy)], Y = [2*(qx*qy-qw*qz), 1-2*(qx*qx+qz*qz), 2*(qy*qz+qw*qx)], Z = [2*(qx*qz+qw*qy), 2*(qy*qz-qw*qx), 1-2*(qx*qx+qy*qy)], dz = -dot(v, Z), k = lens[i]/36*2, nx = dot(v, X)/dz*k, ny = dot(v, Y)/dz*k*size[0]/size[1];
      if (dz <= 0 || Math.abs(nx) > .97 || Math.abs(ny) > .97) { framing.push(`${s.id} ${lab}: ${nm} is out of frame`); continue; } sc.frame_set(i+1); const by = clear(c.slice(0,3), pt, [who(nm), ...(s.eyes ? ['head','nose','hair','neck'].map(k => s.eyes+'|'+k) : [])]); if (by) framing.push(`${s.id} ${lab}: ${nm} is hidden by ${by}`); }
    const when = t => Math.min(total-1, seconds > 0 ? Math.round(t*fps) : Math.max(0, shots.findIndex(s => (s.t || 0) === t))), spotOf = (v, i) => Array.isArray(v) ? v : snaps[i][v] || snaps[i][v+'.head'], tag = v => Array.isArray(v) ? `[${v}]` : v;
    const sees = sight.map(([a, b, t = 0]) => { const i = when(t), pa = spotOf(a, i), pb = spotOf(b, i); if (!pa || !pb) return `${tag(a)} -> ${tag(b)}: unknown name`; sc.frame_set(i+1); const by = clear(pa, pb, [a, b].filter(v => !Array.isArray(v)).map(who)); return `${tag(a)} -> ${tag(b)} at ${t} s: ${by ? 'blocked by '+by : 'clear'}, ${len(sub(pb, pa)).toFixed(1)} m`; });
    // Every eye position in a box, for "could they see it from anywhere in there?". People don't block; the set does.
    const areas = sweep.map(({ from: [X, Y, Z], to, t = 0, step = .15 }) => { const i = when(t), g = spotOf(to, i); if (!g) return `${tag(to)}: unknown name`; sc.frame_set(i+1); const line = ([a, b]) => { const n = Math.max(1, Math.round((b-a)/step)); return [...Array(n+1).keys()].map(k => a+(b-a)*k/n); }, people = [...Object.keys(actors), ...Object.keys(beasts)]; let seen = 0, tried = 0;
      for (const x of line(X)) for (const y of line(Y)) for (const z of line(Z)) { tried++; if (!ray([x,y,z], g, people)) seen++; } return `${tag(to)} at ${t} s: seen from ${seen} of ${tried} positions`; });
    sc.frame_set(1);
    return { frames: total, shots: shots.map(s => `${s.id} from frame ${Math.round(s.a*fps)+1}`), problems: [...framing, ...warn], sight: sees, sweep: areas }; }
  return S;
}
