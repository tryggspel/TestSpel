"""Kör efter SURVEY=... node release-smoke.cjs. Endast analys av fotografier."""
import csv, json, sys
from pathlib import Path
from functools import lru_cache
import cv2 as cv
import numpy as np

cv.setNumThreads(1)
root=Path(sys.argv[1])
nodes=json.load(open('world-inner.json'))['nodes']
@lru_cache(maxsize=32)
def load(name):
    file=Path('img/'+name+'_m.jpg')
    if not file.exists() and name.startswith('inner/'):
        file=root/(name.split('/')[1]+'.jpg')
    if not file.exists(): raise FileNotFoundError(file)
    rgb=cv.resize(cv.imread(str(file)),(480,270),interpolation=cv.INTER_AREA)
    return cv.cvtColor(rgb,cv.COLOR_BGR2GRAY),cv.cvtColor(rgb,cv.COLOR_BGR2LAB).mean((0,1))

def scale(a,b):
    # Jämför igenkännbara detaljer över hela bilden. Avvisa lokala kluster.
    orb=cv.ORB_create(nfeatures=900,fastThreshold=9)
    p,d=orb.detectAndCompute(a,None)
    q,e=orb.detectAndCompute(b,None)
    if d is None or e is None or len(e)<2:return None,0
    pairs=[u for u,v in cv.BFMatcher(cv.NORM_HAMMING).knnMatch(d,e,k=2) if u.distance<.78*v.distance]
    if len(pairs)<8:return None,0
    x=np.float32([p[u.queryIdx].pt for u in pairs])
    y=np.float32([q[u.trainIdx].pt for u in pairs])
    m,k=cv.estimateAffinePartial2D(x,y,ransacReprojThreshold=4)
    if m is None:return None,0
    pts=x[k.ravel()==1]
    if len(pts)<8 or min(np.ptp(pts[:,0]),np.ptp(y[k.ravel()==1,0]))<100 or abs(m[1,0])>.14:return None,len(pts)
    return round(float(np.linalg.norm(m[:,0])),3),len(pts)

edges={}
for name in sys.argv[2:]:
    for row in json.load(open(name))['rows']:
        edges[(row['fromImg'],row['toImg'])]=row
out=csv.writer(sys.stdout,lineterminator='\n')
out.writerow(['plats','från','till','vinkel','ljus','färg','skala','punkter','granska'])
for (a,b),r in sorted(edges.items()):
    x,l=load(a); y,h=load(b)
    factor,count=scale(x,y)
    yaw=round((nodes[r['to']]['cam']['yaw']-nodes[r['id']]['cam']['yaw']+540)%360-180)
    light=round(h[0]-l[0]);chroma=round(float(np.linalg.norm(h[1:]-l[1:])))
    tags=[]
    if abs(yaw)>35:tags.append('sväng')
    elif factor is not None and factor<.96:tags.append('krympning')
    if abs(light)>=18:tags.append('ljus')
    if chroma>=8:tags.append('färg')
    out.writerow([r['title'],a,b,yaw,light,chroma,factor,count,'+'.join(tags)])
