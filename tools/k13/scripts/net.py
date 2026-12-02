import json,math,collections,sys
R='/home/user/TestSpel/playcanvas-karlstad-2.11/data/'
O=(59.380767,13.50295);c=math.cos(math.radians(O[0]))
P=lambda g:((g['lon']-O[1])*111320*c,-(g['lat']-O[0])*110540)
SP=float(sys.argv[1]) if len(sys.argv)>1 else 45
AREASP={'inner':SP,'haga':SP*1.7,'hamn':SP*1.6,'marieberg':SP*1.8,'orrholmen':SP*1.7}
MAIN={'primary','secondary','tertiary','residential','living_street','pedestrian'}
SOFT={'footway','cycleway','path'}
def keep(t):
    h=t.get('highway')
    if h in MAIN:return True
    if h in SOFT and t.get('name'):return True
    return False
lines=[]
src=[('osm-roads.json','elements','inner'),('osm-outer-haga.json','roads','haga'),('osm-outer-hamn.json','roads','hamn'),('osm-outer-marieberg.json','roads','marieberg'),('osm-outer-orrholmen.json','roads','orrholmen')]
BOX={'inner':(-360,620,-880,320),'haga':(150,1000,-500,300),'hamn':(-300,650,300,950),'marieberg':(-1260,-280,658,1724),'orrholmen':(-466,20,700,1750)}
seen=set()
for f,k,area in src:
    for e in json.load(open(R+f))[k]:
        t=e.get('tags',{})
        if not keep(t) or e['id'] in seen:continue
        if t.get('access')=='private' or t.get('service'):continue
        seen.add(e['id'])
        pts=[P(g) for g in e['geometry']]
        x0,x1,z0,z1=BOX[area]
        # klipp: behåll delsträckor inne i lådan
        cur=[]
        for p in pts:
            if x0<=p[0]<=x1 and z0<=p[1]<=z1:cur.append(p)
            else:
                if len(cur)>1:lines.append((cur,t,area))
                cur=[]
        if len(cur)>1:lines.append((cur,t,area))
# hörn: punkter delade mellan linjer (avrundade till 1.5 m)
key=lambda p:(round(p[0]/1.5),round(p[1]/1.5))
cnt=collections.Counter()
for pts,t,a in lines:
    for i,p in enumerate(pts):cnt[key(p)]+= 2 if i in (0,len(pts)-1) else 1
# dela varje linje vid hörn (punkter som förekommer >1 gång eller ändpunkter)
chains=[]
for pts,t,a in lines:
    cur=[pts[0]]
    for i in range(1,len(pts)):
        cur.append(pts[i])
        if cnt[key(pts[i])]>1 or i==len(pts)-1:
            chains.append((cur,t,a));cur=[pts[i]]
# noder: hörnpunkter + jämnt fördelade punkter
nodes={};edges=set()
def nid(p):
    k=key(p)
    if k not in nodes:nodes[k]={'x':p[0],'z':p[1],'tags':[],'area':None}
    return k
for pts,t,a in chains:
    L=[0]
    for u,v in zip(pts,pts[1:]):L.append(L[-1]+math.dist(u,v))
    sp=AREASP.get(a,SP);n=max(1,round(L[-1]/sp))
    ks=[nid(pts[0])]
    for j in range(1,n):
        s=L[-1]*j/n;i=next(i for i in range(1,len(L)) if L[i]>=s);f=(s-L[i-1])/max(1e-6,L[i]-L[i-1])
        p=(pts[i-1][0]+(pts[i][0]-pts[i-1][0])*f,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*f)
        k=('m',len(nodes));nodes[k]={'x':p[0],'z':p[1],'tags':[],'area':None};ks.append(k)
    ks.append(nid(pts[-1]))
    for k in ks:nodes[k]['tags'].append(t);nodes[k]['area']=a
    for u,v in zip(ks,ks[1:]):
        if u!=v:edges.add(tuple(sorted((u,v),key=str)))
# slå ihop noder närmare än 0.55*SP (union-find)
par={k:k for k in nodes}
def F(k):
    while par[k]!=k:par[k]=par[par[k]];k=par[k]
    return k
ks=list(nodes);
import itertools
grid=collections.defaultdict(list)
for k in ks:grid[(int(nodes[k]['x']//SP),int(nodes[k]['z']//SP))].append(k)
for k in ks:
    gx,gz=int(nodes[k]['x']//SP),int(nodes[k]['z']//SP)
    for dx in (-1,0,1):
        for dz in (-1,0,1):
            for o in grid[(gx+dx,gz+dz)]:
                if o!=k and math.dist((nodes[k]['x'],nodes[k]['z']),(nodes[o]['x'],nodes[o]['z']))<AREASP[nodes[k]['area']]*.5:par[F(o)]=F(k)
groups=collections.defaultdict(list)
for k in ks:groups[F(k)].append(k)
N={}
for r,g in groups.items():
    x=sum(nodes[k]['x'] for k in g)/len(g);z=sum(nodes[k]['z'] for k in g)/len(g)
    tags=[t for k in g for t in nodes[k]['tags']]
    N[r]={'x':x,'z':z,'tags':tags,'area':nodes[g[0]]['area']}
E2=set()
for u,v in edges:
    a,b=F(u),F(v)
    if a!=b:E2.add(tuple(sorted((a,b),key=str)))
# största sammanhängande delen
adj=collections.defaultdict(set)
for a,b in E2:adj[a].add(b);adj[b].add(a)
comp={};cid=0
for k in N:
    if k in comp:continue
    st=[k];comp[k]=cid
    while st:
        u=st.pop()
        for v in adj[u]:
            if v not in comp:comp[v]=cid;st.append(v)
    cid+=1
sizes=collections.Counter(comp.values())
print('noder',len(N),'kanter',len(E2),'delar',len(sizes),sizes.most_common(6))
print('per område',collections.Counter(n['area'] for n in N.values()))
json.dump({'nodes':{str(k):{'x':round(n['x'],1),'z':round(n['z'],1),'area':n['area'],'comp':comp[k],
  'names':sorted({t.get('name','') for t in n['tags'] if t.get('name')}),'hw':sorted({t.get('highway') for t in n['tags']}),'bridge':any(t.get('bridge') for t in n['tags'])} for k,n in N.items()},
  'edges':[[str(a),str(b)] for a,b in E2]},open(sys.argv[2] if len(sys.argv)>2 else '/dev/null','w'))
