// Kör från klockan13. Valfritt argument är en lista över sökvägar relativt img.
import {readFileSync,existsSync} from 'node:fs';
import {FARJA_NODES} from './resa.js?v=6';
import {middleView} from './passage.mjs';
import {STORY_NODES,NODE_KIMG} from './story.js?v=2111';
const read=p=>readFileSync(p,'utf8');
const inventory=process.argv[2]?new Set(read(process.argv[2]).trim().split(/\r?\n/)):null;
const has=p=>inventory?inventory.has(p):existsSync('img/'+p);
const files=new Map(),errors=[];
function visit(path){
 const [file]=path.split('?');
 if(files.has(file)){
   if(files.get(file)!==path)errors.push('Dubbla moduler '+path+' och '+files.get(file));
   return;
 }
 files.set(file,path);
 if(!existsSync(file)){errors.push('Saknar '+file);return}
 for(const m of read(file).matchAll(/(?:from\s*|import\s*\(\s*|import\s*)['"]\.\/([^'"]+\.m?js(?:\?[^'"]*)?)['"]/g))visit(m[1]);
}
for(const m of read('index.html').matchAll(/<script[^>]+src="([^"]+\.m?js[^"]*)"/g))visit(m[1]);
const {nodes}=JSON.parse(read('world-inner.json'));
const images=new Set(['hem_fonster','hem_fonster_e','hem_fonster_b','torget_b','farja_ih','is_5',...FARJA_NODES.map(n=>n.img)]),reverse={},ids=Object.keys(nodes);
for(const id of ids)reverse[id]=[];
let edges=0;
for(const [id,n] of Object.entries(nodes)){
 images.add(n.img);
 if(n.after?.img)images.add(n.after.img);
 for(const e of n.exits){
   edges++;
   if(!nodes[e.to])errors.push('Bruten länk '+id+' → '+e.to);
   else reverse[e.to].push({to:id});
   for(const name of e.paths||(e.path?[e.path]:[]))images.add(name);
   const bridge=middleView(id,e.to);if(bridge)images.add(bridge);
 }
}
for(const n of STORY_NODES)images.add(n.img);
for(const [img] of Object.values(NODE_KIMG))images.add(img);
function missing(back){
 const seen=new Set(['torget']);
 for(const id of seen)for(const e of (back?reverse[id]:nodes[id]?.exits)||[])seen.add(e.to);
 return ids.filter(id=>!seen.has(id));
}
const unreachable=missing(false),noReturn=missing(true);
for(const img of images){
 const depth=img.startsWith('p_')||img.startsWith('mid/')?'p_grad':img.replace(/_b$/,'');
 for(const path of [img+'.jpg',img+'_m.jpg',depth+'_d.jpg'])if(!has(path))errors.push(path);
}
console.log(JSON.stringify({modules:[...files.keys()],nodes:ids.length,edges,images:images.size,unreachable,noReturn,errors:[...new Set(errors)]},null,2));
if(errors.length||noReturn.length)process.exitCode=1;
