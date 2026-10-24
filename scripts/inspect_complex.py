import bpy
for m in bpy.data.materials:
 if not m.node_tree:continue
 p=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
 if not p:continue
 for k in ['Base Color','Emission Color']:
  x=p.inputs.get(k)
  if x and x.is_linked and x.links[0].from_node.type!='TEX_IMAGE':
   print('COMPLEX',m.name,k)
   for n in m.node_tree.nodes:
    print('NODE',n.name,n.type,getattr(n,'blend_type',''),getattr(n,'data_type',''),[(a.name,list(a.default_value) if hasattr(a.default_value,'__len__') else a.default_value) for a in n.inputs if hasattr(a,'default_value') and not a.is_linked])
   for l in m.node_tree.links:print('LINK',l.from_node.name,l.from_socket.name,'->',l.to_node.name,l.to_socket.name)
