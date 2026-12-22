"""Läs bilder utan att ändra dem. Kör efter bildkontroll.mjs. Pillow och NumPy."""
import csv, json, sys
from pathlib import Path
import numpy as np
from PIL import Image

report=json.loads(Path(sys.argv[1]).read_text())
nodes=json.loads(Path("world-inner.json").read_text())["nodes"]
if report["missing"]:
    raise SystemExit("Saknade par i bildkontroll")
pairs=[p for p in report["pairs"] if p["grade"]=="C" and not p.get("type")]
def read(name):
    path=Path("img/inner")/(name+"_m.jpg")
    if not path.exists() and len(sys.argv)>2:
        path=Path(sys.argv[2])/(name+".jpg")
    with Image.open(path) as im:
        if im.width<1500: raise ValueError(f"Kontrollera upplösning {path}")
        y=np.asarray(im.convert("L"),dtype=np.float32)
        # Kantenergi i mittre 60 procent av höjden vid ursprunglig upplösning.
        a=y[len(y)//5:4*len(y)//5,::2]
        detail=np.mean(np.abs(np.diff(a,n=2,axis=0)))
        rgb=np.asarray(im.convert("RGB").resize((96,54)),dtype=np.float32)
        gray=rgb@np.array([.25,.5,.25])
        # Behåll både stora lokala förändringar och byte mellan kallt och varmt.
        return gray.reshape(6,9,8,12).mean((1,3)),float(detail),float((rgb[:,:,0]-rgb[:,:,2]).mean())
metrics={k:read(k) for k in sorted({p[s].split('/')[1] for p in pairs for s in ('from','to')})}
rows=[]
for p in pairs:
    a,b=[p[s].split('/')[1] for s in ('from','to')]
    x,dx,cx=metrics[a]
    y,dy,cy=metrics[b]
    yaw=round((nodes[b]["cam"]["yaw"]-nodes[a]["cam"]["yaw"]+540)%360-180)
    zone=round(np.max(np.abs(y-x-(y-x).mean())))
    ratio=max(dx,dy)/max(.001,min(dx,dy))
    tone=round(abs(cx-cy))
    flags=[]
    if abs(yaw)>=35: flags.append("sväng")
    if zone>=85: flags.append("lokal")
    if tone>=22: flags.append("färg")
    if abs(p['light'])>=30: flags.append("ljus")
    if ratio>=1.55: flags.append("detalj")
    rank=p['error']+.25*zone+.35*abs(p['light'])+.3*tone+10*(ratio-1)
    rows.append([round(rank,1),p['street'],a,b,yaw,p['error'],zone,p['light'],tone,round(dx,2),round(dy,2),'+'.join(flags) or '–'])
writer=csv.writer(sys.stdout,lineterminator='\n')
writer.writerow(['nr','poäng','plats','från','till','vinkel','struktur','lokal','ljus','färg','detalj1','detalj2','flaggor'])
for i,row in enumerate(sorted(rows,reverse=True),1):writer.writerow([i]+row)
print(len(rows),"par,",len(metrics),"unika foton",file=sys.stderr)
