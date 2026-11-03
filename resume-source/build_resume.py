from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_LEFT
from pathlib import Path
ROOT=Path('/Users/jiamingjie/Desktop/个人简历网站')
pdfmetrics.registerFont(TTFont('CN','/System/Library/Fonts/STHeiti Light.ttc',subfontIndex=0))
pdfmetrics.registerFont(TTFont('CNBold','/System/Library/Fonts/STHeiti Medium.ttc',subfontIndex=0))
pdfmetrics.registerFontFamily('CN',normal='CN',bold='CNBold')
OUT=ROOT/'output/pdf/贾明洁简历_AI方向_审阅版_v2.pdf'
c=canvas.Canvas(str(OUT),pagesize=(595.28,841.89))
c.setTitle('贾明洁简历 | AI 内容运营与 AIGC 创意策划')
c.setAuthor('贾明洁')
W=515.28; x=40; y=802
ink=HexColor('#172933'); accent=HexColor('#166D72'); muted=HexColor('#53616A')
style=ParagraphStyle('body',fontName='CN',fontSize=9.3,leading=14,textColor=ink,wordWrap='CJK')
def para(s,gap=4,size=None,color=None):
 global y
 st=ParagraphStyle('p',parent=style,fontSize=size or style.fontSize,textColor=color or ink)
 p=Paragraph(s,st); _,h=p.wrap(W,800); p.drawOn(c,x,y-h); y-=h+gap

def section(title):
 global y
 y-=8;c.setFillColor(accent);c.setFont('CNBold',11);c.drawString(x,y-11,title)
 c.setStrokeColor(HexColor('#DCE6E7'));c.line(x+78,y-7,555,y-7);y-=23

def role(title,date):
 global y
 c.setFillColor(ink);c.setFont('CNBold',10);c.drawString(x,y-10,title)
 c.setFont('CN',9);c.setFillColor(muted);c.drawRightString(555,y-10,date);y-=19

c.setFillColor(accent);c.rect(0,832,595.28,10,fill=1,stroke=0)
c.setFillColor(ink);c.setFont('CNBold',26);c.drawString(x,y-25,'贾明洁');y-=42
para('求职方向：AI 内容运营 / AIGC 创意策划',size=11,color=accent,gap=5)
para('+86 188 6823 6611  ·  +852 6918 6806  ·  jiamingjie@gmail.com',color=muted,gap=6)
para('视觉传达设计背景，具备达人商务、短视频策划及电商转化经验；日常使用 AI 辅助网页制作、脚本创作与图像生成，关注 AI 在内容与商业场景中的应用。',gap=2)
section('教育背景')
role('香港岭南大学｜艺术科技与商业理学硕士（在读）','2026.08 - 2027.08（预计）')
para('<b>核心课程：</b>艺术会计与财务、艺术金融和科技、互动艺术与科技、从人工智能到 NFTs、设计思维与创新。',gap=2)
para('<b>拟选修（商业方向）：</b>电子商务模式和初创企业、艺术产业创新及创业战略、艺术机构项目管理。',gap=5)
role('浙江理工大学科技与艺术学院｜视觉传达设计 · 艺术学学士','2021.09 - 2025.06')
para('专业均分：89.33/100；主修品牌策划、平面设计、包装设计、摄影与展示设计。',gap=0)
section('工作经历')
role('杭州妙裁时装有限公司｜直播商务 / 博主 PR','2025.12 - 2026.06')
para('<b>达人分层运营：</b>搭建 S/A/B 三级买手管理体系，拓展并维护百级垂直女装直播买手，推进达人筛选、商务谈判与佣金协商。',gap=3)
para('<b>直播项目执行：</b>独立跟进选款测款、库存校验与样衣管理，配置渠道专属商品及定向佣金，落地多场达人专场直播；维护寄退样台账并跟进直播风险。',gap=3)
para('<b>品牌内容协作：</b>统筹穿搭博主建联、议价、合同与发布排期，执行“先审后发”，审核内容调性与品牌露出；跟进数据监测、合作结算及素材归档，积累达人合作资源。',gap=6)
role('超级转化率（杭州）品牌科技有限公司｜电商运营助理','2025.09 - 2025.11')
para('<b>达人合作管理：</b>建联及维护 <b>600+ KOC 达人</b>，统筹筛选、合作谈判、排期与内容合规审核，支持每月稳定产出 <b>30-50 条带货视频</b>。',gap=3)
para('<b>短视频内容策划：</b>围绕产品卖点与达人风格设计脚本框架，细化场景、话术及转化节点；与品牌方协同推进内容落地并把控交付质量。',gap=3)
para('<b>投放协同与转化：</b>联动巨量千川投放团队，结合内容输出投放建议；热度云平台个人月销售额 <b>30 万元以上</b>。',gap=0)
section('AI 应用实践')
para('<b>交互式个人简历网站｜AI 辅助需求策划与迭代</b>',gap=3)
para('借助 Codex 推进网页原型制作，提出密室探索、线索收集与场景交互需求；通过页面体验反馈迭代视觉表现、操作提示和游戏流程，探索 AI 工具在个人展示场景中的应用。',gap=0)
section('技能工具')
para('<b>AI 网页制作：</b>使用 Codex 辅助网页原型制作，通过自然语言描述需求，并依据页面效果持续迭代。',gap=3)
para('<b>AI 内容创作：</b>使用 ChatGPT 辅助脚本创作，使用 Midjourney、即梦辅助图像生成与创意探索。',gap=3)
para('<b>视觉设计与原型：</b>Photoshop、Adobe Illustrator、Figma、Adobe XD；具备平面设计、品牌视觉与内容策划基础。',gap=3)
para('<b>内容与运营工具：</b>巨量千川、抖店、直播伴侣；具备达人合作、脚本策划、内容审核及项目跟进经验。',gap=3)
para('<b>办公协作：</b>Excel、PowerPoint、Word。',gap=0)
section('精选荣誉')
para('蓝桥杯国家二等奖（视频类） · 浙江省大广赛省级二等奖 · 蓝桥杯浙江省一等奖（视频类）',gap=3)
para('2025 年优秀毕业生、优秀毕业设计；2022-2023、2023-2024 学年二等奖学金。',gap=0)
section('校园经历')
para('担任 2023 届学生会会长、博弈滑工协会会长；在校融媒体摄影部参与活动摄影、宣传海报及公众号内容制作，并有抖音、小红书内容发布和校园产品推广经历。',gap=0)
assert y>28, f'Page overflow {y}'
c.save()
print(str(OUT));print('Bottom content y:',y)
