"""Bygg enbart vektordata ur förprojicerade vyer, aldrig nya spelbilder."""
import base64, json, sys
from pathlib import Path
import cv2 as cv
import numpy as np
cv.setNumThreads(1)
root=Path(sys.argv[1]) if __name__=="__main__" else None
w,h=480,270
y,x=np.indices((h,w),np.float32)
xy=np.stack((x,y),axis=2)
def sample(img,p):
    return cv.remap(img,p,None,cv.INTER_LINEAR,borderMode=cv.BORDER_REFLECT_101)
def blur(a,s):
    return cv.GaussianBlur(a,(0,0),s)
def error(a,b):
    return blur(np.abs(a-b),3)
def field(a,b):
    solver=cv.DISOpticalFlow_create(cv.DISOPTICAL_FLOW_PRESET_MEDIUM)
    f=solver.calc(a,b,None)
    g=solver.calc(b,a,None)
    # Accept only vectors that lead back to the same point.
    p=xy+f
    consistency=np.linalg.norm(f+sample(g,p),axis=2)
    a=a.astype(np.float32);b=b.astype(np.float32)
    aa=a-blur(a,5);bb=b-blur(b,5)
    gain=error(aa,bb)-error(aa,sample(bb,p))
    weight=np.clip(1-consistency/1.6,0,1)*np.clip(gain/1.8,0,1)
    weight*=np.clip((10-np.linalg.norm(f,axis=2))/4,0,1)
    weight*=np.clip((42-error(a,sample(b,p)))/20,0,1)
    # Grid centered on the middle of the exposure, not the old camera.
    mid=xy-f*.5
    support=blur(sample(weight,mid),6)
    d=blur(sample(f*weight[:,:,None],mid),6)/np.maximum(.22,support)[:,:,None]
    d*=np.clip(support/.48,0,1)[:,:,None]
    d*=np.clip(np.minimum.reduce([x,y,w-1-x,h-1-y])/25,0,1)[:,:,None]
    small=cv.resize(d,(48,27),interpolation=cv.INTER_AREA)
    before=error(aa,bb)
    def score(v):
        delta=cv.resize(v,(w,h))*.5
        return error(sample(aa,xy-delta),sample(bb,xy+delta))
    # Drop uncertain regions, cap deformation and verify quantized result.
    improvement=blur(before-score(small),6)
    small*=cv.resize(np.clip(improvement/.3,0,1),(48,27))[:,:,None]
    small=blur(small,.65)
    limit=max(np.linalg.norm(np.diff(small,axis=i),axis=2).max() for i in [0,1])
    small*=min(1,2.4/max(.01,limit))
    packed=np.clip(np.rint(small*16),-127,127).astype(np.int16)
    after=score(packed.astype(np.float32)/16)
    if after.mean()>=before.mean()*.998:
        packed[:]=0;after=before
    return (packed+128).astype(np.uint8),[round(float(z.mean()),4) for z in [before,after]]
if __name__=="__main__":
    data=[];rows=[]
    for route,n in [('skutberget',5),('slalom',3),('kungsgatan',5),('stugan',1)]:
        for i in range(n):
            frames=[cv.imread(str(root/f'{route}-{i}-{j}.png'),0) for j in (1,2)]
            if any(f is None or f.shape!=(h,w) for f in frames):raise ValueError((route,i))
            grid,scores=field(*frames)
            rows.append([route,i,*scores])
            data.append(grid)
            print(route,i,*scores)
    payload=base64.b64encode(np.concatenate(data).tobytes()).decode()
    Path('flodesdata.mjs').write_text('// Genererad med flodesanalys.py. Två kanaler, 1/16 bildpunkt.\nexport const checks='+json.dumps(rows)+';\nexport const vectors="'+payload+'";\n')
