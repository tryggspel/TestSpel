"""Regressionstest för 14 fotopar. Jämför samma positioner, före HUD och väder."""
from pathlib import Path
import sys
import cv2 as cv
import numpy as np
cv.setNumThreads(1)
samples=[30,40,45,50,55,60,70]
def stats(root,key):
    planes=[]
    for n in samples:
        path=root/f'{key}-{n}.png'
        if not path.exists():raise FileNotFoundError(path)
        a=cv.imread(str(path))
        if a.shape!=(270,480,3) or a.std()<5:raise ValueError(path)
        planes.append(a.astype(np.float32))
    rgb=np.array(planes)
    dt=(np.diff(samples)/5).reshape(-1,1)
    jump=(np.abs(np.diff(rgb.mean(axis=(1,2),dtype=np.float64),axis=0))/dt).max()
    change=(np.abs(np.diff(rgb,axis=0)).mean(axis=(1,2,3))/dt[:,0]).max()
    detail=np.array([np.mean(np.abs(cv.Laplacian(cv.cvtColor(f,cv.COLOR_BGR2GRAY),cv.CV_32F))) for f in planes])
    return np.array([jump,change,detail.mean(),detail[3]])
roots=list(map(Path,sys.argv[1:3]))
rows=[];alerts=[]
for route,count in [('skutberget',5),('slalom',3),('kungsgatan',5),('stugan',1)]:
    for i in range(count):
        name=f'{route}-{i}'
        old,new=[stats(folder,name) for folder in roots]
        rows.append([old,new])
        print(name,' '.join(f'{a:.2f}→{b:.2f}' for a,b in zip(old,new)))
        if new[0]>old[0]*1.12+.10 or new[1]>old[1]*1.1+.2 or new[2]<old[2]*.95 or new[3]<old[3]*.90:
            alerts.append(name)
print('Medelvärde',np.mean(rows,axis=0).round(3))
if alerts:sys.exit('Granska '+', '.join(alerts))
