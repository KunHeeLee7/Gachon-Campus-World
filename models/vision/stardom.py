"""Stardom Plaza, interpreted from the university's campus tour. Metres, Blender +Y north."""
from pathlib import Path
import bpy,math
from collections import defaultdict
from mathutils import Vector
from math import sin,cos,pi
out=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
colors={'Canopy':'fff1bf','Ivory':'fffbe5','Steel':'797975','Base':'284e9e','Chair':'474b4b','Stone':'bdb8b2','Board':'a6744e','Seat':'cbc6bc','Edge':'e1d9ca','Rail':'a3a8ad','Iron':'363b3d','Terracotta':'b99480'}
groups=defaultdict(lambda:([],[]))
def box(k,x,z,h,w,d,H):
    v,f=groups[k];i=len(v)
    v.extend([(x+a*w/2,-z+b*d/2,h+c*H/2) for a,b,c in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]])
    f.extend(tuple(i+j for j in face) for face in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
def profile(k,x,z,points,n=12):
    v,f=groups[k];i=len(v)
    for r,h in points:
        for j in range(n):
            a=j*2*pi/n;v.append((x+r*cos(a),-z+r*sin(a),h))
    for j in range(len(points)-1):
        for a in range(n):
            l=i+j*n+a;r=i+j*n+(a+1)%n
            f.append((l,r,r+n,l+n))
    f.append(tuple(i+j for j in reversed(range(n))))
    f.append(tuple(i+(len(points)-1)*n+j for j in range(n)))
def rod(k,a,b,r):
    v,f=groups[k];i=len(v)
    start,end=[Vector((x,-z,h)) for x,z,h in [a,b]]
    n=(end-start).normalized()
    u=n.orthogonal().normalized()*r;w=n.cross(u)
    for p in (start,end):
        for j in range(8):v.append(tuple(p+u*cos(j*pi/4)+w*sin(j*pi/4)))
    for j in range(8):f.append((i+j,i+(j+1)%8,i+8+(j+1)%8,i+8+j))
def cafe(x,z):
    profile('Base',x,z,[(.42,.02),(.4,.14),(.23,.19),(.11,.2)],24)
    profile('Steel',x,z,[(.038,.15),(.038,2.95)])
    for r,h in [(1.86,2.18),(.84,2.68)]:
        profile('Canopy',x,z,[(r,h),(r,h+.035),(.4*r,h+.22),(.05,h+.31)],8)
        for j in range(8):
            dx=cos(j*pi/4)*r;dz=sin(j*pi/4)*r
            rod('Steel',(x,z,h+.29),(x+dx,z+dz,h),.011)
            rod('Steel',(x,z,h-.12),(x+dx*.46,z+dz*.46,h+.145),.012)
    profile('Ivory',x,z,[(.093,2.93),(.063,3.04)])
    box('Ivory',x,z,.77,1.98,.79,.065)
    for a in (-1,1):
        for b in (-1,1):
            rod('Iron',(x+a*.67,z+b*.25,.735),(x+a*.82,z+b*.32,0),.033)
        box('Chair',x,z+a*.73,.45,.49,.48,.069)
        box('Chair',x,z+a*.94,.65,.49,.062,.4)
        for b in (-1,1):
            for c in (-1,1):
                rod('Chair',(x+b*.19,z+a*.73+c*.17,.45),(x+b*.24,z+a*.73+c*.23,.02),.027)
for x in (-11,-5,2.95):
    for z in (-12,-6,0,6,12):cafe(x,z)
for z in (-10,-4,2,8):
    for b in (-1,1):
        for i in range(3):box('Board',-14.7+b*.84+i*.112,z,.47,.105,2.63,.073)
        for j in (-1,1):
            rod('Steel',(-14.7+b*.85,z+j*.91,.45),(-14.7+b*.68,z+j*.91,.07),.046)
            rod('Steel',(-14.7+b*.68,z+j*.91,.07),(-14.7+b*.2,z+j*.91,.76),.046)
    for j in range(6):box('Board',-14.985+j*.115,z,.79,.105,2.68,.062)
# Raked seating and the narrow stair beside it
for j in range(8):
    x=6.2+j*1.08;h=(j+1)*.48
    box('Stone',x,4.3,h/2,1.08,16.4,h)
    box('Seat',x,4.3,h+.018,1.1,16.45,.036)
    box('Edge',x-.53,4.3,h-.028,.055,16.45,.05)
    for k in range(3):
        level=j*.48+(k+1)*.16
        box('Stone',x-.36+k*.36,-6.15,level*.5,.36,4.34,level)
        box('Edge',x-.51+k*.36,-6.15,level,.055,4.35,.014)
for z in (-8.39,-3.9):
    rod('Rail',(5.69,z,1.01),(14.36,z,4.86),.06)
    for j in range(13):
        rod('Rail',(5.74+j*.71,z,.31*j),(5.74+j*.71,z,1.04+j*.31),.035)
box('Stone',15.11,2.05,1.93,1.65,20.92,3.86)
for j in range(49):
    box('Rail',15.85,-8.3+j*.43,4.4,.04,.04,1.12)
box('Rail',15.85,2,4.96,.08,20.8,.08)
for k,(v,f) in groups.items():
    g=bpy.data.meshes.new(k);g.from_pydata(v,[],f);g.update()
    o=bpy.data.objects.new(k,g);bpy.context.collection.objects.link(o)
    m=bpy.data.materials.new(k);t=colors[k]
    m.diffuse_color=(*(pow(int(t[i:i+2],16)/255,2.2) for i in (0,2,4)),1)
    g.materials.append(m)
    if k in ('Board','Chair','Ivory','Seat'):
        mod=o.modifiers.new('Rounded edges','BEVEL');mod.width=.017;mod.segments=2;mod.angle_limit=.8
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'stardom.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'stardom.glb'),export_format='GLB',export_apply=True,export_yup=True)
