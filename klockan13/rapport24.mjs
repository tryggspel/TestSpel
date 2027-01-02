// node rapport24.mjs kampanj.json karta > NATTER24.md
import fs from 'node:fs';
import {reviewed} from './bildval.mjs';
import assert from 'node:assert/strict';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const runs=read(process.argv[2]),prefix=process.argv[3];
const fmt=m=>[Math.floor(m),Math.round(60*(m%1))].map(x=>String(x).padStart(2,'0')).join(':');
const print=console.log;
print('# Nattprov för version 24\n');
print('Klockvärden i minuter och sekunder efter midnatt. Marginalen räknas från det senaste utfallet till 01.00. Ellen börjar 00.13. Modellens tid omfattar vägval, resor och fasta tidshopp. Modellen mäter varken mänsklig lästid eller faktisk speltid.\n');
print('Alternativa resor kostar lika mycket som lyckade resor. Grundstötning kostar fyra extra minuter. I sista provet läggs ett misslyckat försök före bussen och isflaken samt tre minuters väntan efter varje simulerat larm.\n');
for(const [role,name,tag] of [['robin','Robin','portier'],['ellen','Ellen','ellen']]){
 const list=runs.filter(r=>r.role===role);
 assert.deepEqual(list.map(r=>r.variant),[0,1,2,3]);
 for(const r of list)assert.deepEqual(r.errors,[]);
 const [first,,,retry]=list;
 print('## '+name+'\n');
 print('| Natt | Mål | Ordinarie | Alternativ | Grund | Omförsök och dröjsmål | Minsta marginal |');
 print('|---:|---:|---:|---:|---:|---:|---:|');
 for(let i=0;i<13;i++){
   const times=list.map(r=>r.minutes[i]);
   print('| '+[i+1,first.rows.filter(([n])=>n===i+1).length,...times.map(fmt),fmt(60-Math.max(...times))].join(' | ')+' |');
 }
 const survey=read(prefix+'-'+tag+'.json');
 const key=r=>r.id+':'+r.to;
 const active=survey.rows.filter(r=>reviewed.get(key(r))?.grade==='D');
 const legs=new Set(first.legs.map(([,a,b])=>a+':'+b));
 print('\n'+first.restores+' återläsningar per variant, varav '+first.scenes+' efter platsscener. Gångprovet hittade '+survey.rows.length+' riktade passager, '+survey.noReturn.length+' utan retur. '+active.length+' har tidigare fått bildbetyg D. Av dessa förekom '+active.filter(r=>legs.has(key(r))).length+' bland simulerade delsteg utanför kartfilmerna.\n');
 if(retry.pressure.length)print('Minsta tryckmarginal i larmprovet var '+fmt((1500-Math.max(...retry.pressure.map(([,s])=>s)))/60)+'.\n');
 print('### Platser i målens ordning\n');
 for(let n=1;n<=13;n++)print(n+'. '+first.rows.filter(([i])=>i===n).map(([,id,node])=>node+' ('+id+')').join(' → '));
 print('');
}
