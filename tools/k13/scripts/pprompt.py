import json,sys
w=json.load(open('world.json'));N=w['nodes']
SHA=sys.argv[1]
DESC={'torg':'the wide snowy Stora Torget square','gata':'a city street of old stone and plaster facades and shop windows','kyrka':'the street by the pale Karlstad Cathedral with its green copper spire',
 'alv':'the riverside by the dark Klarälven river with drifting ice floes','park':'a snowy riverside park with bare black trees and lamp posts',
 'mall':'the inside of the empty, closed Mitt i City shopping mall at night: shutters down, a few dim lights, polished stone floor, no snow indoors',
 'ol':"the inside of an empty, closed sports pub at night: dark wood, green walls, framed hockey shirts, glowing TV screens, no snow indoors"}
def prompt(a,b):
    A,B=N[a],N[b];z=B['zone'] if B['zone'] in ('mall','ol') else A['zone'] if A['zone'] in ('mall','ol') else B['zone']
    inside=z in ('mall','ol')
    s=f"Re-render this exact scene as a photorealistic, razor-sharp cinematic night photograph of {DESC[z]} in Karlstad, Sweden, seen while walking from {A['title']} toward {B['title']}. "
    s+="Keep the exact camera angle, layout, buildings, water and proportions of the reference; replace the low-poly game look with real materials. Remove every UI element, minimap, all people, characters, Santa figures, Christmas trees, market stalls and decorations. "
    s+=("Dim, still, deserted interior, absolutely no people. " if inside else "Deep winter night, thick low fog, thin fresh snow, sodium streetlights with soft halos, absolutely no people. ")
    s+="24mm, f/8, crisp detail, subtle film grain, muted teal and amber palette, quiet and unsettling."
    return s
names=[l.strip() for l in open(sys.argv[2])]
out=[]
for i,n in enumerate(names):
    core=n[2:].removesuffix('_2')
    # hitta (a,b) så att 'a_b'==core
    ab=next((a,b) for a in N for b in N if f'{a}_{b}'==core)
    out.append({'index':i,'endpoint_id':'google/nano-banana-2.1/edit','submission_key':'k13p2-'+n,'input':{'image_urls':[f'https://raw.githubusercontent.com/tryggspel/TestSpel/{SHA}/tools/k13-ref/{n}.jpg'],'aspect_ratio':'16:9','resolution':'2K','output_format':'jpeg','prompt':prompt(*ab)}})
json.dump(out,open(sys.argv[3],'w'),ensure_ascii=False)
print(len(out));print(out[0]['input']['prompt']);print(len(out[0]['input']['prompt']))
