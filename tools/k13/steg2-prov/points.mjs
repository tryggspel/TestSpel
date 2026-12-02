// Provstycke steg 2: kamerapunkter ungefär var 25:e meter längs Kungsgatan, från Stora Torget till Stadshotellet.
// Skriver views.json (för refs2.mjs) och plan.json (punkter, riktningar och vilka bilder som kedjas efter varandra).
// Koordinater som i world.json (3D-stadens x/z, meter). yaw = atan2(-dx,-dz) i grader, samma som world.py och refs2.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));

// Gångvägen genom de befintliga platserna (deras kameror står på gatan): torget -> kungsgatan (hörnet) -> kung_vast -> stadshotellet
const VERTS = [
  { id: 'torget', x: 25, z: 15 },
  { id: 'kungsgatan', x: 30, z: -31, corner: true },
  { id: 'kung_vast', x: -60, z: -40 },
  { id: 'stadshotellet', x: -123, z: -34 },
];
const STEP = 25, LOOK = 30, PITCH = 3;
const r1 = v => Math.round(v * 10) / 10;
const yawOf = (dx, dz) => r1(Math.atan2(-dx, -dz) * 180 / Math.PI);

// Punkter: varje sträcka delas i lika långa bitar nära 25 m, hörnen kommer med som egna punkter.
const pts = [];
for (let s = 0; s < VERTS.length - 1; s++) {
  const a = VERTS[s], b = VERTS[s + 1], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / STEP));
  for (let i = s === 0 ? 0 : 1; i <= n; i++) {
    const t = i / n;
    pts.push({ x: r1(a.x + dx * t), z: r1(a.z + dz * t), seg: s, vert: i === 0 ? a : i === n ? b : null });
  }
}
// Riktningar: framåt = längs sträckan man kom på (vid hörnet: hållet man kom ifrån), bakåt = motsatt.
const dirOf = (s) => { const a = VERTS[s], b = VERTS[s + 1]; const L = Math.hypot(b.x - a.x, b.z - a.z); return [(b.x - a.x) / L, (b.z - a.z) / L]; };
const views = [], nodes = [];
pts.forEach((p, i) => {
  const segIn = i === 0 ? 0 : pts[i].seg, d = dirOf(segIn);
  const add = (key, dx, dz) => {
    const id = `s2_${String(i).padStart(2, '0')}_${key}`;
    views.push([id, p.x, p.z, r1(p.x + dx * LOOK), r1(p.z + dz * LOOK), PITCH, 0]);
    nodes.push({ id, i, key, x: p.x, z: p.z, yaw: yawOf(dx, dz) });
  };
  add('f', d[0], d[1]);            // framåt (mot Stadshotellet)
  add('r', -d[0], -d[1]);          // bakåt (mot Torget); inte '_b', som motorn läser som händelsebild
  if (p.vert?.corner) {            // hörnet vid Kungsgatan: också längs Kungsgatan åt öster och väster
    const w = dirOf(1);            // nästa sträcka (västerut)
    add('w', w[0], w[1]); add('e', -w[0], -w[1]);
  }
  if (i === pts.length - 1) {      // sista punkten: Stadshotellets fasad (samma riktning som platsen stadshotellet)
    add('h', 0, -1);
  }
});
fs.writeFileSync(path.join(here, 'views.json'), JSON.stringify(views));
fs.writeFileSync(path.join(here, 'plan.json'), JSON.stringify({ step: STEP, look: LOOK, pitch: PITCH, points: pts.map(p => ({ x: p.x, z: p.z })), nodes }, null, 1));
console.log(pts.length, 'punkter,', views.length, 'vyer');
for (const n of nodes) console.log(n.id, n.x, n.z, 'yaw', n.yaw);
