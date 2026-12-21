// node bildkontroll.mjs [katalog med kompletterande <id>.jpg]. Kräver Pillow.
// Läs en nedskalad kopia i minnet. Ingen bild skrivs om eller laddas ned.
import {spawnSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {analyse,compare,profile} from './kontinuitet.mjs';
import {match,middleView,registration} from './passage.mjs';
const {nodes}=JSON.parse(readFileSync('world-inner.json','utf8'));
const paths=new Map(),edges=[];
function add(img){
  const files=['img/'+img+'_m.jpg','img/'+img+'.jpg'];
  if(process.argv[2]&&img.startsWith('inner/'))files.push(join(process.argv[2],img.slice(6)+'.jpg'));
  const file=files.find(existsSync);
  if(file)paths.set(img,file);
}
for(const a of Object.values(nodes)){
  if(!a.img?.startsWith('inner/'))continue;
  for(const e of a.exits){
    const b=nodes[e.to];
    if(!b?.img?.startsWith('inner/')||e.turn||e.paths?.length||(e.rel&&e.rel!=='ahead'))continue;
    const mid=middleView(a.id,b.id);
    add(a.img);add(b.img);if(mid)add(mid);
    edges.push([a,b,mid]);
  }
}
const read=spawnSync('python3',['-c',`
import sys
from PIL import Image
for path in sys.argv[1:]:
    with Image.open(path) as im:
        im.draft("RGB",(128,72))
        sys.stdout.buffer.write(im.resize((64,36)).convert("RGBA").tobytes())
`,...paths.values()],{timeout:60000,maxBuffer:64*1024*1024});
if(read.status!==0)throw Error(read.stderr?.toString()||String(read.error));
const bytes=64*36*4,images=new Map();
for(const name of paths.keys()){
  const offset=images.size*bytes;
  images.set(name,analyse(read.stdout.subarray(offset,offset+bytes)));
}
const report={routes:edges.length,images:images.size,missing:[],pairs:[]};
for(const [a,b,mid] of edges){
  if(!images.has(a.img)||!images.has(b.img)){report.missing.push([a.id,b.id]);continue}
  // Direktparet behövs även vid datasparläge eller långsam hämtning.
  const variants=[[a.img,b.img]];
  if(mid&&images.has(mid))variants.push([a.img,mid,b.img]);
  for(const ids of variants)for(let h=0;h<ids.length-1;h++){
    const left=images.get(ids[h]),right=images.get(ids[h+1]);
    const pair=compare(left,right,match(left.gray,right.gray));
    const reg=registration(a.id,b.id,h,ids.length>2,pair);
    const plan=profile(pair,a.id,b.id,reg?.type==='reference');
    report.pairs.push({street:a.title,from:ids[h],to:ids[h+1],...plan,
      light:Math.round(pair.light),error:Math.round(pair.error),local:Math.round(pair.worst)});
  }
}
console.log(JSON.stringify(report,null,2));
if(!report.pairs.length)process.exitCode=1;
