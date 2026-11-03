from pathlib import Path
from PIL import Image
import subprocess
ROOT=Path('/Users/jiamingjie/Desktop/个人简历网站')
photo=Path('/Users/jiamingjie/Library/Containers/com.tencent.xinWeChat/Data/Documents/xwechat_files/wxid_st71t4h2e5aa22_9cb7/temp/RWTemp/2026-10/9e20f478899dc29eb19741386f9343c8/031fec3eb59268d0841cbe0e64ba0b46.jpg')
assets=ROOT/'output/resume-assets'; assets.mkdir(exist_ok=True)
import shutil
if not (assets/'portrait-crop.jpg').exists():
 shutil.copy2(photo,assets/'portrait-original.jpg')
 im=Image.open(photo)
 # Head and shoulders, without altering the uploaded photo.
 im.crop((175,65,925,1065)).save(assets/'portrait-crop.jpg',quality=97)
for lang in ['CN','EN']:
 for kind in ['AI','Operations']:
  src=(ROOT/('tmp/pdfs/build_resume.py' if lang=='CN' else 'tmp/pdfs/build_english.py')).read_text()
  filename=f'贾明洁_中文简历_{"AI方向" if kind=="AI" else "通用运营"}.pdf' if lang=='CN' else f'Mingjie_Jia_Resume_EN_{kind}.pdf'
  out=ROOT/'output/pdf'/filename
  if lang=='CN':
   src=src.replace("OUT=ROOT/'output/pdf/贾明洁简历_AI方向_审阅版_v2.pdf'",f'OUT=Path({str(out)!r})')
   src=src.replace("p.wrap(W,800)","p.wrap(414 if y>700 else W,800)")
   src=src.replace("c.setFillColor(accent);c.rect(0,832",f"c.drawImage({str(assets/'portrait-crop.jpg')!r},473,700,width=82,height=109.33)\nc.setFillColor(accent);c.rect(0,832")
   target='AI 内容运营 / AI 产品运营 / AIGC 创意策划' if kind=='AI' else '内容运营 / 用户运营 / 电商运营'
   src=src.replace('求职方向：AI 内容运营 / AIGC 创意策划','求职方向：'+target)
   src=src.replace("c.setTitle('贾明洁简历 | AI 内容运营与 AIGC 创意策划')",f"c.setTitle('贾明洁 | {target}')")
  else:
   src=src.replace("out=root/'output/pdf/Jiamingjie_Resume_EN_HK_Internship.pdf'",f'out=Path({str(out)!r})')
   src=src.replace("q.wrap(w,900)","q.wrap(414 if y>700 else w,900)")
   src=src.replace("c.setFillColor(teal);c.rect(0,832",f"c.drawImage({str(assets/'portrait-crop.jpg')!r},473,700,width=82,height=109.33)\nc.setFillColor(teal);c.rect(0,832")
   target='AI CONTENT OPERATIONS / AI PRODUCT OPERATIONS / AIGC CREATIVE PLANNING' if kind=='AI' else 'CONTENT OPERATIONS / USER OPERATIONS / E-COMMERCE OPERATIONS'
   src=src.replace('CONTENT & DIGITAL MARKETING INTERNSHIP | AI-ASSISTED CREATIVE WORK',target)
   src=src.replace('leading=12','leading=11.7')
   src=src.replace('Mingjie Jia | Hong Kong Internship Resume','Mingjie Jia | '+kind+' Resume')
  exec(compile(src,filename,'exec'),{})
