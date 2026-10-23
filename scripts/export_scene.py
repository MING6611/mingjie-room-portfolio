import bpy,json,os
from mathutils import Vector
out=os.path.abspath('dist/assets')
os.makedirs(out,exist_ok=True)
info=[]
for o in bpy.context.scene.objects:
 if o.type=='MESH':
  pts=[o.matrix_world@Vector(v) for v in o.bound_box]
  info.append({'name':o.name,'center':[sum(p[i] for p in pts)/8 for i in range(3)],'min':[min(p[i] for p in pts) for i in range(3)],'max':[max(p[i] for p in pts) for i in range(3)]})
json.dump(info,open('scripts/scene-info.json','w'),indent=2)
# Retain room and its furnishings, omit characters and outdoor/background geometry.
for o in list(bpy.context.scene.objects):
 if o.name.startswith('CH_') or o.type in {'CAMERA','LIGHT'} or any(s in o.name for s in ['ST_Nat_','ST_Ground_','CampusLamp','LightBlock']):
  bpy.data.objects.remove(o,do_unlink=True)
# Simplified principled materials preserve original diffuse textures with predictable web lighting.
for m in bpy.data.materials:
 if not m.node_tree: continue
 imgs=[n.image for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and n.image]
 diffuse=next((i for i in imgs if '_D.' in i.name),None)
 if not diffuse: continue
 m.node_tree.nodes.clear()
 output=m.node_tree.nodes.new('ShaderNodeOutputMaterial'); p=m.node_tree.nodes.new('ShaderNodeBsdfPrincipled');t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=diffuse
 p.inputs['Roughness'].default_value=.82
 m.node_tree.links.new(t.outputs['Color'],p.inputs['Base Color']);m.node_tree.links.new(p.outputs['BSDF'],output.inputs['Surface'])
 if any(s in diffuse.name for s in ['Plant','Birch','Spruce']):m.node_tree.links.new(t.outputs['Alpha'],p.inputs['Alpha'])
for i in bpy.data.images:
 if i.size[0]>1024 or i.size[1]>1024:
  ratio=1024/max(i.size); i.scale(round(i.size[0]*ratio),round(i.size[1]*ratio))
bpy.ops.export_scene.gltf(filepath=out+'/office.glb',export_format='GLB',export_image_format='JPEG',export_jpeg_quality=78,export_animations=False,export_cameras=False,export_lights=False,export_extras=False)
print('EXPORT_DONE',os.path.getsize(out+'/office.glb'))
