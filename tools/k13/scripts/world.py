import json,math
OL=(2400,-2400)
def ol(x,z):return (OL[0]+x,OL[1]+z)
# id, title, zone, (x,z), (lookx,lookz), pitch, y(extra), reuse
N=[
 ('torget','Stora Torget','torg',(25,15),(-72,-4),5,0,'torget'),
 ('freds','Rådhuset och Fredsmonumentet','torg',(-18,8),(-31.75,-2.54),10,0,'freds'),
 ('olearys_ute',"O'Learys",'torg',(48,26),(48.5,47),6,0,None),
 ('torg_ost','Torgets östra hörn','torg',(62,-18),(120,-40),4,0,None),
 ('kungsgatan','Kungsgatan','gata',(30,-31),(-88,-33),3,0,'kungsgatan'),
 ('kung_ost','Kungsgatan, östra delen','gata',(110,-40),(170,-44),4,0,None),
 ('domkyrkan','Domkyrkan','kyrka',(150,-31),(176,-84),16,0,'domkyrkan'),
 ('dom_port','Domkyrkans västportal','kyrka',(146,-84),(169,-84),18,0,None),
 ('kung_vast','Kungsgatan mot väster','gata',(-60,-40),(-120,-42),4,0,None),
 ('stadshotellet','Stadshotellet','gata',(-123,-34),(-123,-60),12,0,None),
 ('residenset','Residenset','gata',(-138,9),(-163,8),10,0,None),
 ('mall_ute','Mitt i City','gata',(-117,26),(-117,40),6,0,None),
 ('mall_gang','Gången in i Mitt i City','mall',(-117,48),(-117,86),2,0,None),
 ('mall_atrium','Atriet','mall',(-117,90),(-150,108),4,0,None),
 ('mall_plan1','Övervåningen','mall',(-104,94),(-150,112),-6,5.4,None),
 ('bro_start','Västra bron','alv',(-196,-40),(-256,-116),3,0,None),
 ('alven','Klarälven','alv',(-207,-88),(-158,-88),4,0,'alven'),
 ('bro_mitt','Mitt på bron','alv',(-236,-92),(-300,-140),4,0,None),
 ('operan','Värmlandsoperan','alv',(-276,-122),(-305,-144),12,0,None),
 ('vt1','Västra Torggatan','gata',(-28,-70),(-30,-160),4,0,None),
 ('biskop','Biskopsgården','gata',(-50,-210),(-76,-223),8,0,None),
 ('bibl','Stadsbiblioteket','gata',(-58,-318),(-37,-318),8,0,None),
 ('sandgrund','Sandgrund','park',(-16,-372),(-14.7,-402.8),4,0,'sandgrund'),
 ('museum','Värmlands Museum','park',(-95,-425),(-100,-470),10,0,None),
 ('strand','Älvstranden','park',(-45,-480),(40,-500),2,0,None),
 ('park0','Bakom museet','park',(-50,-555),(-130,-610),2,0,None),
 ('park1','Sandgrundsparken','park',(-130,-600),(-180,-700),2,0,None),
 ('park2','Stigen mot udden','park',(-182,-720),(-195,-800),2,0,None),
 ('udden','Sandgrundsudden','park',(-198,-812),(-202,-900),1,0,None),
 ('ol_in',"O'Learys, entrén",'ol',ol(0,-2),ol(0,-30),0,0,None),
 ('ol_bar',"Baren",'ol',ol(-4,-9),ol(-14,-14),0,0,None),
 ('ol_bowl',"Bowlinghallen",'ol',ol(0,-28),ol(-4,-46),-2,0,None),
]
E=[('torget','freds'),('torget','olearys_ute'),('torget','torg_ost'),('torget','kungsgatan'),
 ('olearys_ute','ol_in'),('ol_in','ol_bar'),('ol_in','ol_bowl'),('ol_bar','ol_bowl'),
 ('torg_ost','kung_ost'),('kung_ost','domkyrkan'),('domkyrkan','dom_port'),
 ('kungsgatan','kung_vast'),('kungsgatan','vt1'),('kung_vast','stadshotellet'),('stadshotellet','bro_start'),
 ('stadshotellet','residenset'),('residenset','mall_ute'),('mall_ute','freds'),
 ('mall_ute','mall_gang'),('mall_gang','mall_atrium'),('mall_atrium','mall_plan1'),
 ('bro_start','alven'),('alven','bro_mitt'),('bro_mitt','operan'),
 ('vt1','biskop'),('biskop','bibl'),('bibl','sandgrund'),('sandgrund','museum'),('museum','strand'),('strand','park0'),('park0','park1'),('park1','park2'),('park2','udden')]
nodes={}
for i,t,z,p,l,pt,y,re in N:
  yaw=math.degrees(math.atan2(-(l[0]-p[0]),-(l[1]-p[1])))
  nodes[i]=dict(id=i,title=t,zone=z,x=p[0],z=p[1],y=y,yaw=round(yaw,2),pitch=pt,look=l,img=re or i,reuse=bool(re))
views=[[i,n['x'],n['z'],n['look'][0],n['look'][1],n['pitch'],n['y']] for i,n in nodes.items() if not n['reuse']]
DOORS={('olearys_ute','ol_in'),('mall_atrium','mall_plan1')}
pairs=[(a,b) for a,b in E if (a,b) not in DOORS]+[(b,a) for a,b in E if (a,b) not in DOORS]
for a,b in pairs:
  A,B=nodes[a],nodes[b];mx=(A['x']+B['x'])/2;mz=(A['z']+B['z'])/2
  if a.startswith('ol_') and b.startswith('ol_') or a=='olearys_ute': pass
  y=(A['y']+B['y'])/2
  views.append(['p_%s_%s'%(a,b),mx,mz,B['x']+(B['x']-A['x'])*0.5,B['z']+(B['z']-A['z'])*0.5,3,y])
json.dump(dict(nodes=nodes,edges=E,doors=sorted(DOORS)),open('world.json','w'),indent=0)
json.dump(views,open('views.json','w'))
print(len(nodes),len(E),len(views))
