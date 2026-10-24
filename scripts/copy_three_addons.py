import re,pathlib
root=pathlib.Path('node_modules/three/examples/jsm').resolve();dest=pathlib.Path('dist/vendor/addons');seen=set()
def copy(p):
 p=p.resolve()
 if p in seen:return
 seen.add(p);rel=p.relative_to(root);target=dest/rel;target.parent.mkdir(parents=True,exist_ok=True);s=p.read_text();target.write_text(s)
 for dep in re.findall(r'''from\s*['"]([^'"]+)['"]''',s):
  if dep.startswith('.'):copy(p.parent/dep)
for p in ['loaders/RGBELoader.js','postprocessing/EffectComposer.js','postprocessing/RenderPass.js','postprocessing/SSAOPass.js','postprocessing/OutputPass.js','postprocessing/UnrealBloomPass.js']:copy(root/p)
print('Copied',len(seen),'addon modules')
