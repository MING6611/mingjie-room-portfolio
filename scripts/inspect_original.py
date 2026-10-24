import bpy,json
s=bpy.context.scene
print('RENDER',s.render.engine,s.render.resolution_x,s.render.resolution_y,s.render.resolution_percentage,'exposure',s.view_settings.exposure,'transform',s.view_settings.view_transform)
print('WORLD',[(n.name,n.type,[(x.name,str(x.default_value)) for x in n.inputs if hasattr(x,'default_value')]) for n in s.world.node_tree.nodes] if s.world and s.world.node_tree else None)
for o in s.objects:
 if o.type=='LIGHT':print('LIGHT',o.name,o.data.type,tuple(o.location),tuple(o.rotation_euler),'energy',o.data.energy,'color',tuple(o.data.color),'size',getattr(o.data,'size',None),'angle',getattr(o.data,'angle',None),'spot',getattr(o.data,'spot_size',None),'hidden',o.hide_render)
 if o.type=='CAMERA':print('CAMERA',o.name,tuple(o.location),tuple(o.rotation_euler),o.data.lens)
for m in bpy.data.materials:
 if any(x in m.name.lower() for x in ['deskprooffice01','walls_classroomwood','lampsource','lampdesk','glass','floor']):
  print('MATERIAL',m.name)
  if m.node_tree:
   for n in m.node_tree.nodes:print('NODE',n.name,n.type,getattr(getattr(n,'image',None),'name',None),[(x.name,str(x.default_value)) for x in n.inputs if hasattr(x,'default_value') and not x.is_linked])
   for l in m.node_tree.links:print('LINK',l.from_node.name,l.from_socket.name,'->',l.to_node.name,l.to_socket.name)
print('MATERIALNAMES',[m.name for m in bpy.data.materials])
print('VISIBILITY',[(o.name,o.hide_render,o.hide_get()) for o in s.objects if o.name in ['Cube','Floor','Ceiling','LightBlock']])
