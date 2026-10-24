import bpy,os,json
from mathutils import Vector
s=bpy.context.scene
s.render.resolution_x=1280;s.render.resolution_y=720;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.filepath=os.path.abspath('output/scene-review/original-camera.png')
print('RENDER_BASELINE',s.render.engine,flush=True)
bpy.ops.render.render(write_still=True)
