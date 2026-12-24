"""Gachon Hall. Local x to viewer right, y inward, z up, metres."""
import bpy, math
from pathlib import Path
from collections import defaultdict
out=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
palette=dict(Limestone='ded3c7',Joint='a49990',Aluminum='869296',Bronze='493d36',Shadow='243743',Window='53768c',Clear='a6cfdc',Roof='a9aba7',Travertine='cbbba5',Porcelain='c6c3bb',Oak='985e38',Light='fff2cf',Linen='f1eadf',Cushion='445967',Signage='193958',Curtain='84aaba')
groups=defaultdict(lambda:([],[]))
def box(k,x,h,d,w,H,D,angle=0):
    v,f=groups[k]
    i=len(v)
    for a,b,c in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]:
        v.append((x+a*w/2,-d+b*D/2*math.cos(angle)-c*H/2*math.sin(angle),h+c*H/2*math.cos(angle)+b*D/2*math.sin(angle)))
    for face in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:
        f.append(tuple(i+j for j in face))
# Nested stone frames. The outermost footprint follows the existing survey.
for i in range(10):
    w=74.6-i*4.95
    h=54-i*3.07
    t=1.01 if i else 3.1
    d=4.9-i*.41
    box('Limestone',0,h-t/2,d/2,w,t,d)
    box('Aluminum',0,h-t-.055,d-.13,w,.11,.26)
    for j in range(-int(w/3.6),int(w/3.6)+1):
        box('Joint',j*1.8,h-t/2,d+.006,.024,t,.015)
    for s in (-1,1):
        x=s*(w-t)/2
        box('Limestone',x,(h-t)/2,d/2,t,h-t,d)
        box('Aluminum',x-s*(t/2+.05),(h-t)/2,d-.1,.1,h-t,.22)
        for j in range(1,int((h-t)/1.4)+1):
            box('Joint',x,j*1.4,d+.006,t,.022,.015)
box('Limestone',0,55.54,2,31,3.1,3)
box('Curtain',0,29.25,.34,74.4,49.5,.06)
for j in range(-20,21):
    box('Shadow',j*1.76,28,.42,.054,47,.12)
for j in range(11):
    for offset in (0,1.65,3.16,3.83):
        box('Shadow',0,4.5+j*4.5+offset,.42,73,.052,.1)
    for i in range(-19,20,2):
        box('Shadow',i*1.76+.88,8+j*4.5,.42,.044,.69,.1)
# Sides, back and roof
box('Roof',0,53.78,-17.3,74.6,.44,34.6)
box('Window',0,26.9,-34.45,74.6,54,.3)
for i in range(-20,21):box('Aluminum',i*1.79,27,-34.64,.12,54,.15)
for s in (-1,1):
    box('Limestone',s*37.16,26.9,-17.25,.38,54,34.5)
    for i in range(9):box('Window',s*37.42,26,-3-i*3.5,.17,50,1.55)
    box('Limestone',s*37.16,54.3,-17.25,.35,.6,34.5)
    box('Limestone',0,54.3,-17.25+s*17.1,74.6,.6,.35)
for j in range(12):
    box('Limestone',0,4.5*j+.26,-34.75,74.6,.52,.4)
    for s in (-1,1):box('Limestone',s*37.52,4.5*j+.26,-17.25,.3,.52,34.5)
# Portal and glass canopy
box('Aluminum',0,4.47,3.55,28,.34,7.5)
box('Linen',0,4.28,3.55,27.8,.06,7.3)
box('Linen',0,4.53,7.3,28,.19,.14)
box('Aluminum',0,5.68,6.45,27.5,.12,.16)
for j in range(-6,7):
    box('Aluminum',j*2.15,5.16,5.68,.12,.13,1.88,-.6)
    box('Light',j*2.15,4.23,6.4,.21,.05,.21)
for s in (-1,1):
    box('Window',s*24.55,2.25,0,25.1,4.5,.5)
    box('Aluminum',s*11.5,2.15,6.4,.3,4.3,.3)
for i in range(-6,7):
    x=i*2
    if abs(x) not in (0,8):box('Bronze',x,2.18,.22,.12,4.36,.32)
    if i<6:
        box('Clear',x+1,3.69,.18,1.9,1.05,.04)
        if abs(x+1) not in (1,7,9):
            box('Clear',x+1,1.56,.18,1.9,3,.04)
            box('Aluminum',x+1,1.18,.22,1.91,.08,.06)
box('Bronze',0,3.1,.26,24,.19,.52)
exec(compile((out/'interior.py').read_text(encoding='utf-8-sig'), 'interior.py','exec'))
for k,(v,f) in groups.items():
    g=bpy.data.meshes.new(k)
    g.from_pydata(v,[],f)
    g.update()
    ob=bpy.data.objects.new(k,g)
    bpy.context.collection.objects.link(ob)
    m=bpy.data.materials.new(k)
    rgb=[(int(palette[k][i:i+2],16)/255)**2.2 for i in (0,2,4)]
    m.diffuse_color=(*rgb,.24 if k=='Clear' else 1)
    m.metallic=.45 if k in ('Bronze','Aluminum') else 0
    m.roughness=.21 if k in ('Clear','Porcelain','Window','Curtain') else .58
    g.materials.append(m)
    if k in ('Oak','Cushion','Travertine','Limestone','Green'):
        mod=ob.modifiers.new('Edge highlights','BEVEL')
        mod.width=.024 if k!='Cushion' else .06
        mod.segments=3 if k=='Cushion' else 1
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'hall.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'hall.glb'),export_format='GLB',export_apply=True,export_yup=True)
