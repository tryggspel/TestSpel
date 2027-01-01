"""Mät kvarvarande flöde efter gångmotorns fasad- och markprojektion."""
from flodesanalys import field,xy,cv,np,w,h,sample,Path,base64,json
ids=Path('promenad.mjs').read_text().split("streetIds='")[1].split("'")[0].split()
center=np.array([.535,.547],np.float32)
r=(xy+.5)/[w,h]-center
lane=np.clip((r[:,:,1]-.21*abs(r[:,:,0]))/.11,0,1)
lane=lane*lane*(3-2*lane)
rate=.115*abs(r[:,:,0])*1.95*(1-lane)+.19*np.maximum(0,r[:,:,1])*2.22*lane
def photo(id,k):
    src=cv.imread('img/kedja/'+id+'.jpg',0)
    uv=center+r/(1+k*rate[:,:,None])
    return sample(cv.resize(src,(w,h),interpolation=cv.INTER_AREA),(uv*[w,h]-.5).astype(np.float32))
data=[];rows=[]
for i,(a,b) in enumerate(zip(ids,ids[1:])):
    v,score=field(photo(a,.5),photo(b,-.5))
    data.append(v);rows.append([a,b,*score]);print(i,*score)
payload=base64.b64encode(np.concatenate(data).tobytes()).decode()
Path('kedjedata.mjs').write_text('export const pairs='+json.dumps(rows)+';\nexport const packed="'+payload+'";\n')
