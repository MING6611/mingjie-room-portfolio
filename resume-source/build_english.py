from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from pathlib import Path
root=Path('/Users/jiamingjie/Desktop/个人简历网站')
for name,file in [('Arial','Arial.ttf'),('ArialBold','Arial Bold.ttf')]:
 pdfmetrics.registerFont(TTFont(name,'/System/Library/Fonts/Supplemental/'+file))
pdfmetrics.registerFontFamily('Arial',normal='Arial',bold='ArialBold')
out=root/'output/pdf/Jiamingjie_Resume_EN_HK_Internship.pdf'
c=canvas.Canvas(str(out),pagesize=(595.28,841.89));c.setTitle('Mingjie Jia | Hong Kong Internship Resume');c.setAuthor('Mingjie Jia')
x=40;w=515.28;y=800;ink=HexColor('#172933');teal=HexColor('#166D72')
style=ParagraphStyle('body',fontName='Arial',fontSize=9.5,leading=12,textColor=ink)
def p(t,gap=4,size=9.5,color=ink):
 global y
 s=ParagraphStyle('p',parent=style,fontSize=size,textColor=color)
 q=Paragraph(t,s);_,h=q.wrap(w,900);q.drawOn(c,x,y-h);y-=h+gap

def sec(t):
 global y
 y-=8;c.setFont('ArialBold',10);c.setFillColor(teal);c.drawString(x,y-10,t)
 offset=pdfmetrics.stringWidth(t,'ArialBold',10)+12
 c.setStrokeColor(HexColor('#DCE6E7'));c.line(x+offset,y-6,555,y-6);y-=19

def row(t,date):
 global y
 c.setFont('ArialBold',9.5);c.setFillColor(ink);c.drawString(x,y-10,t)
 c.setFont('Arial',9);c.drawRightString(555,y-10,date);y-=17

c.setFillColor(teal);c.rect(0,832,596,10,fill=1,stroke=0)
c.setFillColor(ink);c.setFont('ArialBold',26);c.drawString(x,y-25,'MINGJIE JIA');y-=37
p('CONTENT & DIGITAL MARKETING INTERNSHIP | AI-ASSISTED CREATIVE WORK',size=10,color=teal,gap=5)
p('+86 188 6823 6611  |  +852 6918 6806  |  jiamingjie@gmail.com',gap=7)
p('MSc student with a visual communication background and experience in creator partnerships, short-form content and e-commerce. Uses AI tools for website prototyping, scriptwriting and image creation.',gap=0)
sec('EDUCATION')
row('Lingnan University, Hong Kong','Aug 2026 - Aug 2027 (expected)')
p('<b>MSc in Arts Technology and Business</b>',gap=2)
p('Core courses: Accounting and Finance for Arts Industry; Art Finance and Technology; Interactive Arts and Technology; From AI to NFTs.',gap=2)
p('Planned electives: E-Business Models and Start-ups; Strategic Innovation and Entrepreneurship for Arts Industry; Project Management for Arts Organisations.',gap=5)
row('College of Science and Technology & Art, Zhejiang Sci-Tech University','Sep 2021 - Jun 2025')
p('<b>BA in Visual Communication Design</b> | Average: 89.33/100<br/>Coursework: Brand Planning, Graphic Design, Packaging Design, Photography and Exhibition Design.',gap=0)
sec('PROFESSIONAL EXPERIENCE')
row('Hangzhou Miaocai Fashion Co., Ltd.','Dec 2025 - Jun 2026')
p('<b>Livestream Partnerships & Influencer PR</b>',gap=3)
p('• Built an S/A/B-tier creator management system and maintained a network of 100+ womenswear livestream partners; handled outreach, commercial negotiations and commission arrangements.',gap=3)
p('• Coordinated dedicated creator livestreams, including product selection, stock checks, channel-specific offers and sample tracking; monitored execution risks and sample returns.',gap=3)
p('• Managed fashion influencer outreach, fees, contracts and publishing schedules. Reviewed content before release for brand consistency; tracked results, settlements and creative assets.',gap=5)
row('Chaoji Zhuanhualv (Hangzhou) Brand Technology Co., Ltd.','Sep 2025 - Nov 2025')
p('<b>E-commerce Operations Assistant</b>',gap=3)
p('• Managed outreach and relationships with <b>600+ consumer creators (KOCs)</b>, coordinating selection, negotiations, schedules and compliance reviews to support <b>30-50 shoppable videos per month</b>.',gap=3)
p('• Developed short-form video scripts around product benefits and creator styles, including scenarios, messaging and conversion prompts; coordinated execution with brand clients.',gap=3)
p('• Collaborated with the Ocean Engine Qianchuan advertising team on content-led campaign suggestions; recorded <b>individual monthly sales of RMB 300,000+</b> on the Reduyun platform.',gap=0)
sec('AI-ASSISTED PROJECT')
p('<b>Interactive Portfolio Website | Concept, Requirements & Iteration</b>',gap=3)
p('Used Codex to develop a website prototype from natural-language requirements. Designed an escape-room concept with clue collection and object interactions; reviewed the experience and iterated on visual direction, guidance and interaction flows.',gap=0)
sec('SKILLS')
p('<b>AI tools:</b> Codex for website prototyping and iteration; ChatGPT for scriptwriting; Midjourney and Jimeng for image generation and visual exploration.',gap=3)
p('<b>Design:</b> Photoshop, Adobe Illustrator, Figma, Adobe XD.<br/><b>Operations:</b> Influencer coordination, content planning and review; Qianchuan, Douyin Shop and Livestream Companion. <b>Office:</b> Excel, PowerPoint, Word.',gap=0)
sec('SELECTED HONOURS & LEADERSHIP')
p('Lanqiao Cup: National Second Prize and Zhejiang First Prize (Video); National College Student Advertising Art Competition: Zhejiang Second Prize. Outstanding Graduate and Outstanding Graduation Project (2025); Second-Class Scholarships (2022-23, 2023-24).',gap=3)
p('Student Union President (2023 cohort); campus media contributor supporting event photography, promotional graphics and WeChat content.',gap=0)
assert y>30, y
c.save();print(out);print('bottom:',y)
