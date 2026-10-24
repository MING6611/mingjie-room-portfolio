import bpy,os,math
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=32;s.cycles.use_denoising=True
c=s.camera;c.location=(0,3,1.8);c.rotation_euler=(math.pi/2,0,0);c.data.type='PANO';c.data.panorama_type='EQUIRECTANGULAR'
s.render.resolution_x=1024;s.render.resolution_y=512;s.render.resolution_percentage=100
s.render.image_settings.file_format='HDR';s.render.filepath=os.path.abspath('dist/assets/room-probe.hdr')
bpy.ops.render.render(write_still=True)
