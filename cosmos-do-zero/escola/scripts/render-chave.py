"""Gere os 40 ângulos da chave a partir da pasta escola.
blender -b -t 5 --python-exit-code 1 -P scripts/render-chave.py
montage art/keys/*.png -background none -tile 8x5 -geometry 120x120+0+0 -quality 91 public/luz/latao.webp
"""
import bpy, os
from math import pi, sin
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES';s.cycles.samples=10;s.cycles.use_denoising=False
s.render.resolution_x=192;s.render.resolution_y=192;s.render.resolution_percentage=100;s.render.film_transparent=True
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
s.world=bpy.data.worlds.new('Estação');s.world.color=(.21,.17,.13)
s.view_settings.view_transform='Standard'
mat=bpy.data.materials.new(name='Latão');mat.use_nodes=True
bs=mat.node_tree.nodes.get('Principled BSDF')
bs.inputs['Base Color'].default_value=(1,.53,.115,1);bs.inputs['Metallic'].default_value=.9;bs.inputs['Roughness'].default_value=.27
bpy.ops.object.empty_add(type='PLAIN_AXES');key=bpy.context.object
def obj(o,bevel=.04):
 o.parent=key;o.data.materials.append(mat);b=o.modifiers.new('Usinagem','BEVEL');b.width=bevel;b.segments=4
 o.modifiers.new('Reflexos','WEIGHTED_NORMAL')
def cylinder(r,y,d):
 bpy.ops.mesh.primitive_cylinder_add(vertices=80,radius=r,depth=d,location=(0,y,0));return bpy.context.object
a=cylinder(.53,.80,.20);b=cylinder(.235,.91,.8)
m=a.modifiers.new('Furo','BOOLEAN');m.operation='DIFFERENCE';m.object=b
bpy.context.view_layer.objects.active=a;bpy.ops.object.modifier_apply(modifier=m.name)
bpy.data.objects.remove(b,do_unlink=True);obj(a)
P=[(-.18,.59),(-.18,-1.21),(-.065,-1.38),(.14,-1.38),(.31,-1.21),(.14,-1.02),(.29,-.85),(.29,-.70),(.09,-.54),(.33,-.35),(.33,-.21),(.18,-.1),(.18,.59)]
N=len(P);v=[(x,y,z) for z in [-.08,.08] for x,y in P]
f=[tuple(reversed(range(N))),tuple(range(N,2*N))]+[(i,(i+1)%N,(i+1)%N+N,i+N) for i in range(N)]
mesh=bpy.data.meshes.new('Dentes');mesh.from_pydata(v,[],f);mesh.update()
blade=bpy.data.objects.new('Lâmina',mesh);s.collection.objects.link(blade);obj(blade,.021)
for z in [-.083,.083]:
 bpy.ops.mesh.primitive_cube_add(size=1,location=(-.09,-.43,z));o=bpy.context.object;o.dimensions=(.068,1.64,.075);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);obj(o,.02)
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,.285,0));o=bpy.context.object;o.dimensions=(.59,.14,.27);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);obj(o)
def look(o):o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
for p,w,h,e,col in [((-2,3,4),2,4,460,(1,.88,.63)),((3,-2,2),1,5,390,(.78,.9,1)),((0,2,-4),4,4,540,(1,.79,.36)),((-4,-3,0),1,4,280,(1,.91,.75)),((0,0,4),5,4,126,(1,.89,.75))]:
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.energy=e;o.data.shape='RECTANGLE';o.data.size=w;o.data.size_y=h;o.data.color=col;look(o)
bpy.ops.object.camera_add(location=(0,0,8));o=bpy.context.object;look(o);o.data.type='ORTHO';o.data.ortho_scale=3.1;s.camera=o
os.makedirs('art/keys',exist_ok=True)
for i in range(40):
 u=i/39
 key.rotation_euler=(.2+.48*sin(2*pi*u),.24+3.14*u,-.63+u*2.1)
 s.render.filepath=os.path.abspath('art/keys/%02d.png'%i);bpy.ops.render.render(write_still=True)
