// Djupkartor för steg 2-provet (kopia av Sutherlands depth.mjs): Depth Anything V2 Small lokalt. SRC=bildmapp OUT=klockan13/img
// Användning: node scripts/depth.mjs [bildnamn ...] [--force]   (utan namn: alla bilder i viewer/world.json plus tät-skog-poolen)
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
const T = "D:/Develop/Mauritz/_tools", ROOT = "D:/Develop/Mauritz/crescent-probe", FF = `${T}/ffmpeg/ffmpeg-9.0.2-essentials_build/bin/ffmpeg.exe`;
const ort = await import(pathToFileURL(`${T}/depth/node_modules/onnxruntime-node/dist/index.js`).href);
const sess = await ort.InferenceSession.create(`${T}/depth/model/model.onnx`);
console.log("in", sess.inputNames, "out", sess.outputNames);
const W = 784, H = 448, args = process.argv.slice(2), force = args.includes("--force"), only = args.filter((a) => !a.startsWith("--"));
const SRC = process.env.SRC, OUT = process.env.OUT;
let names = fs.readdirSync(SRC).filter(f => /^s2_.*.jpg$/.test(f)).map(f => f.slice(0, -4));
if (only.length) names = only;
const mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
for (const nm of names) {
  const src = `${SRC}/${nm}.jpg`, out = `${OUT}/${nm}_d.jpg`;
  if (!fs.existsSync(src)) { console.log("saknas", nm); continue; } if (!force && fs.existsSync(out)) { console.log("finns", nm); continue; }
  const t0 = Date.now();
  const r = spawnSync(FF, ["-v", "error", "-i", src, "-vf", `scale=${W}:${H}:flags=lanczos`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1 << 28 });
  const rgb = r.stdout, n = W * H, x = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) x[c * n + i] = (rgb[i * 3 + c] / 255 - mean[c]) / std[c];
  const res = await sess.run({ [sess.inputNames[0]]: new ort.Tensor("float32", x, [1, 3, H, W]) });
  const o = res[sess.outputNames[0]], d = o.data, dims = o.dims, oh = dims[dims.length - 2], ow = dims[dims.length - 1], m = oh * ow;
  const sorted = Float32Array.from(d).sort(), lo = sorted[Math.floor(m * 0.01)], hi = sorted[Math.floor(m * 0.995)], gray = Buffer.alloc(m);
  for (let i = 0; i < m; i++) gray[i] = Math.max(0, Math.min(255, Math.round(255 * (d[i] - lo) / (hi - lo))));        // 255 = närmast kameran
  const e = spawnSync(FF, ["-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "gray", "-s", `${ow}x${oh}`, "-i", "-", "-vf", "scale=1376:768:flags=lanczos,gblur=sigma=2", "-q:v", "2", out], { input: gray });
  console.log("klar", nm, ((Date.now() - t0) / 1000).toFixed(1) + " s", fs.existsSync(out) ? fs.statSync(out).size + " B" : "FEL");
}
