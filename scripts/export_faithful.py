import bpy,json,os
from mathutils import Vector
out=os.path.abspath('dist/assets')
os.makedirs(out+'/faithful',exist_ok=True)
s=bpy.context.scene
info={'lights':[],'camera':{},'materials':{},'objects':{}}
def xyz(v): return [v.x,v.z,-v.y]
for o in s.objects:
 if o.type=='LIGHT':
  d=o.data
  info['lights'].append({'name':o.name,'type':d.type,'position':xyz(o.matrix_world.translation),'direction':xyz(o.matrix_world.to_quaternion()@Vector((0,0,-1))),'energy':d.energy,'color':list(d.color),'size':getattr(d,'size',0),'radius':getattr(d,'shadow_soft_size',0),'hidden':o.hide_render})
 if o.type=='CAMERA':info['camera']={'position':xyz(o.matrix_world.translation),'direction':xyz(o.matrix_world.to_quaternion()@Vector((0,0,-1))),'fov':o.data.angle_y}
 if o.type=='MESH':info['objects'][o.name]={'hideRender':o.hide_render,'materials':[m.name for m in o.data.materials if m]}
# Keep all room geometry and original lights in metadata, excluding characters only.
for o in list(s.objects):
 if o.name.startswith('CH_'):bpy.data.objects.remove(o,do_unlink=True)
# glTF cannot carry Blender's Is Shadow Ray shader. Keep original Principled input graph,
# route it to the export surface, and carry the shadow-only transparency as metadata.
for m in bpy.data.materials:
 if not m.node_tree:continue
 n=m.node_tree.nodes
 p=next((x for x in n if x.type=='BSDF_PRINCIPLED'),None)
 shadow_transparent=any(x.type=='LIGHT_PATH' for x in n)
 info['materials'][m.name]={'shadowTransparent':shadow_transparent}
 if p:
  info['materials'][m.name].update({'roughness':p.inputs['Roughness'].default_value,'metalness':p.inputs['Metallic'].default_value})
  # Bypass identity Mix nodes only: factor 0 is exactly input A, not a visual approximation.
  for key in ['Base Color','Emission Color']:
   socket=p.inputs.get(key)
   if socket and socket.is_linked:
    node=socket.links[0].from_node
    if node.type=='MIX' and node.data_type=='RGBA' and node.inputs[0].default_value==0:
     a=node.inputs[6]
     if a.is_linked:m.node_tree.links.new(a.links[0].from_socket,socket)
  outputs=[x for x in n if x.type=='OUTPUT_MATERIAL']
  for output in outputs:n.remove(output)
  output=n.new('ShaderNodeOutputMaterial');output.is_active_output=True
  m.node_tree.links.new(p.outputs['BSDF'],output.inputs['Surface'])
# No resize of source textures. Export lossless PNG including normal/specular maps.
json.dump(info,open(out+'/original-scene.json','w'),ensure_ascii=False,indent=2)
bpy.ops.export_scene.gltf(filepath=out+'/faithful/office.gltf',export_format='GLTF_SEPARATE',export_texture_dir='textures',export_image_format='AUTO',export_animations=False,export_cameras=False,export_lights=False,export_extras=False)
print('FAITHFUL_EXPORT_COMPLETE')
