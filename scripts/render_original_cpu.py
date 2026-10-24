import bpy,os
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=24;s.cycles.use_denoising=True
s.render.resolution_x=960;s.render.resolution_y=540;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.filepath=os.path.abspath('output/scene-review/original-materials-cpu.png')
print('CPU_REFERENCE_RENDER',flush=True);bpy.ops.render.render(write_still=True)
