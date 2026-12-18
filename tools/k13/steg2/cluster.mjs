// Områden med vackra platser i stället för hela gatunät (Mariebergsskogen, Inre hamn, Skutberget).
// Varje plats: platsbilden P, tre vändningar på samma ställe (bakåt, vänster, höger) och två vyer 25 m bakåt
// (mot platsen och bort från den). Därifrån leder pilar till grannplatserna i området och, där gatorna är nära, ut på gatorna.
// Resten av vägen sköter flygningen: dolda utgångar (fly) mellan området och närmaste gatubild.
// node cluster.mjs  -> cluster-b3.json (läses av world.mjs) och views-b3.json (vyerna som ska genereras)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = 'D:/Develop/Mauritz/_k13gen/b3/places.txt';
const AREA = {
  mb: { code: 1, c: [-960, 1290], zone: 'park', entry: 'mb_entren', name: 'Mariebergsskogen' },
  ih: { code: 2, c: [230, 500], zone: 'alv', entry: 'ih_lofbergs', name: 'Inre hamn' },
  sk: { code: 3, c: [-6950, 850], zone: 'park', entry: 'sk_hallplatsen', name: 'Skutberget' }
};
const TITLE = {
  mb_entren: 'Mariebergsskogens entré', mb_teatern: 'Friluftsteatern', mb_terrassen: 'Terrassen', mb_holken: 'Holken',
  mb_jaktstugan: 'Jakt- och fiskestugan', mb_vadersagen: 'Vädersågen', mb_skvaltkvarnen: 'Skvaltkvarnen', mb_kiosken: 'Ebbas kiosk',
  mb_fageldammen: 'Fågeldammen', mb_naturum: 'Naturum vid älven', mb_lillskogen: 'Lillskogen', mb_karusellen: 'Karusellen', mb_pariserhjulet: 'Pariserhjulet', mb_bergochdal: 'Berg- och dalbanan',
  ih_lofbergs: 'Rosteritornet', ih_magasin1: 'Magasin 1', ih_magasin3: 'Magasin 3', ih_expo: 'Expositionshuset',
  ih_skeppet: 'Skeppet', ih_pramkanalen: 'Pråmkanalen', ih_glasbruksbron: 'Glasbruksbron', ih_bryggudden: 'Bryggudden',
  sk_stranden: 'Skutbergets strand', sk_klipporna: 'Klipporna', sk_slalom: 'Slalombacken', sk_sparet: 'Elljusspåret',
  sk_campingen: 'Campingen', sk_bryggan: 'Hopptornet', sk_vindskyddet: 'Vindskyddet', sk_utsikten: 'Utsikten', sk_hallplatsen: 'Sista hållplatsen'
};
const r1 = v => Math.round(v * 10) / 10;
const fwd = y => { const a = y * Math.PI / 180; return [-Math.sin(a), -Math.cos(a)]; };
const yawOf = (dx, dz) => r1(Math.atan2(-dx, -dz) * 180 / Math.PI);
const norm = y => r1(((y % 360) + 540) % 360 - 180);
// b > 0: punkten ligger åt höger (samma konvention som world.mjs, z nedåt)
const bearing = (x, z, yaw, tx, tz) => { const f = fwd(yaw), dx = tx - x, dz = tz - z; return Math.atan2(f[0] * dz - f[1] * dx, f[0] * dx + f[1] * dz) * 180 / Math.PI; };

const places = fs.readFileSync(SRC, 'utf8').trim().split(/\r?\n/).map((l, i) => { const [id, a, fx, fz, desc] = l.split('|'); return { id, a, fx: +fx, fz: +fz, desc }; });
const per = {}; for (const p of places) (per[p.a] = per[p.a] || []).push(p);
const nodes = {}, gen = [];
for (const a in per) per[a].forEach((p, i) => {
  const A = AREA[p.a], [cx, cz] = A.c, dx = cx - p.fx, dz = cz - p.fz, L = Math.hypot(dx, dz) || 1;
  p.x = r1(p.fx + dx / L * 35); p.z = r1(p.fz + dz / L * 35); p.yaw = yawOf(p.fx - p.x, p.fz - p.z);
  const f = fwd(p.yaw); p.bx = r1(p.x - f[0] * 25); p.bz = r1(p.z - f[1] * 25);
  const base = `v9${A.code}${String(i + 1).padStart(2, '0')}_`; p.v = k => base + k;
  const title = TITLE[p.id] || p.id;
  const mk = (k, x, z, yaw, kind) => { const id = p.v(k); nodes[id] = { id, title, zone: A.zone, img: 'inner/' + id, cam: { x, y: 0, z, yaw: norm(yaw), pitch: 3 }, exits: [] }; gen.push({ id, place: p.id, kind }); };
  // vänster och höger räknas från platsbildens håll: yaw + 90 är åt vänster (z nedåt)
  mk(0, p.x, p.z, p.yaw + 180, 'back'); mk(1, p.x, p.z, p.yaw + 90, 'left'); mk(2, p.x, p.z, p.yaw - 90, 'right');
  mk(3, p.bx, p.bz, p.yaw, 'to'); mk(4, p.bx, p.bz, p.yaw + 180, 'away');
  nodes[p.id] = { id: p.id, title, zone: A.zone, img: p.id, cam: { x: p.x, y: 0, z: p.z, yaw: p.yaw, pitch: 3 }, exits: [] };
  const E = (from, to, rel, extra = {}) => nodes[from].exits.push({ to, rel, ...extra });
  // vilket håll v1 egentligen ligger åt, enligt samma regel som spelet
  const side = k => bearing(p.x, p.z, p.yaw, p.x + fwd(nodes[p.v(k)].cam.yaw)[0], p.z + fwd(nodes[p.v(k)].cam.yaw)[1]) > 0 ? 'right' : 'left';
  const s1 = side(1), s2 = side(2), opp = s => s === 'left' ? 'right' : 'left';
  E(p.id, p.v(0), 'back'); E(p.id, p.v(1), s1); E(p.id, p.v(2), s2);
  E(p.v(0), p.v(4), undefined); E(p.v(0), p.id, 'back'); E(p.v(0), p.v(1), opp(s1)); E(p.v(0), p.v(2), opp(s2));
  E(p.v(1), p.v(2), 'back'); E(p.v(1), p.id, opp(s1)); E(p.v(1), p.v(0), s1);
  E(p.v(2), p.v(1), 'back'); E(p.v(2), p.id, opp(s2)); E(p.v(2), p.v(0), s2);
  E(p.v(3), p.id, undefined); E(p.v(3), p.v(4), 'back');
  E(p.v(4), p.v(3), 'back');
});
// grannplatser: från vyn bort från platsen, en pil framåt, vänster och höger till närmaste plats åt det hållet (inom 450 m)
const link = (from, to, rel, label) => { const n = nodes[from]; if (n.exits.some(e => e.rel === rel || (rel === 'ahead' && !e.rel))) return false; n.exits.push({ to, rel, turn: 1, label }); return true; };
for (const a in per) for (const p of per[a]) {
  const away = nodes[p.v(4)], cand = per[a].filter(q => q !== p).map(q => {
    const b = bearing(away.cam.x, away.cam.z, away.cam.yaw, q.bx, q.bz), d = Math.hypot(q.bx - away.cam.x, q.bz - away.cam.z);
    return { q, d, rel: Math.abs(b) < 50 ? 'ahead' : Math.abs(b) > 140 ? null : b > 0 ? 'right' : 'left' }; }).filter(c => c.rel && c.d < 450).sort((x, y) => x.d - y.d);
  for (const c of cand) link(p.v(4), c.q.v(3), c.rel, TITLE[c.q.id]);
}
// alla platser i ett område ska gå att nå: saknas en väg läggs närmaste plats till på en ledig pil
for (const a in per) {
  const reach = () => { const seen = new Set([per[a][0].id]), st = [per[a][0].id]; while (st.length) { const id = st.pop(); for (const e of nodes[id].exits) if (nodes[e.to] && !seen.has(e.to)) { seen.add(e.to); st.push(e.to); } } return seen; };
  for (let guard = 0; guard < 20; guard++) {
    const seen = reach(), miss = per[a].filter(q => !seen.has(q.id)); if (!miss.length) break;
    let best = null; for (const q of miss) for (const p of per[a]) { if (!seen.has(p.id)) continue; const d = Math.hypot(q.bx - p.bx, q.bz - p.bz); if (!best || d < best.d) best = { p, q, d }; }
    let ok = false; for (const rel of ['left', 'right', 'ahead']) if (link(best.p.v(4), best.q.v(3), rel, TITLE[best.q.id])) { ok = true; break; }
    if (!ok) nodes[best.p.v(4)].exits.push({ to: best.q.v(3), rel: 'left', turn: 1, label: TITLE[best.q.id] });
    // och tillbaka
    for (const rel of ['left', 'right', 'ahead']) if (link(best.q.v(4), best.p.v(3), rel, TITLE[best.p.id])) break;
  }
}
fs.writeFileSync(path.join(here, 'cluster-b3.json'), JSON.stringify({ areas: Object.fromEntries(Object.entries(AREA).map(([k, v]) => [k, { ...v, entryIn: per[k].find(p => p.id === v.entry).v(3), entryOut: per[k].find(p => p.id === v.entry).v(4) }])), places: places.map(p => ({ id: p.id, a: p.a, x: p.x, z: p.z, bx: p.bx, bz: p.bz, yaw: p.yaw, v: [0, 1, 2, 3, 4].map(k => p.v(k)) })), nodes }, null, 1));
fs.writeFileSync('D:/Develop/Mauritz/_k13gen/b3/views.json', JSON.stringify(gen));
console.log('platser', places.length, '| vyer', gen.length, '| noder', Object.keys(nodes).length);
