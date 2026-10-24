import bpy
for name in ['ST_Fab_Curtain07','ST_Fab_Curtain04','LightBlock']:
 m=bpy.data.materials.get(name);print('MATERIAL',name)
 for n in m.node_tree.nodes:
  print('NODE',n.name,n.type,getattr(n,'is_active_output',''),getattr(getattr(n,'image',None),'name',''))
  for x in n.inputs:
   if hasattr(x,'default_value') and not x.is_linked: print('IN',x.name,str(list(x.default_value) if hasattr(x.default_value,'__len__') else x.default_value))
 for l in m.node_tree.links: print('LINK',l.from_node.name,l.from_socket.name,'->',l.to_node.name,l.to_socket.name)
