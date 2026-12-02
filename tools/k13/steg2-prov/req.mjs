// Skriver ett färdigt anrop (endpoint + input) för en bild i provstycket.
// node req.mjs <id> <föregående bilds url | anchor> [thinking_level]
import { promptOf, ANCHOR } from './prompts.mjs';
const SHA = process.env.REF_SHA || '46d892cf3ed76caaf0967057f757d21779c1ca06';
const RAW = `https://raw.githubusercontent.com/tryggspel/TestSpel/${SHA}`;
const [id, prev, thinking = 'medium'] = process.argv.slice(2);
const anchor = prev === 'anchor';
const second = anchor ? `${RAW}/klockan13/img/${ANCHOR[id]}_m.jpg` : prev;
const input = {
  image_urls: [`${RAW}/tools/k13-ref/s2/${id}.jpg`, second],
  aspect_ratio: '16:9', resolution: '2K', output_format: 'jpeg', thinking_level: thinking,
  prompt: promptOf(id, { anchor }),
};
console.log(JSON.stringify({ endpoint_id: 'google/nano-banana-2.1/edit', submission_key: `k13s2-${id}-v1`, input }));
