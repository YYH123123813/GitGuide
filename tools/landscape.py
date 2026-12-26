"""Draw the original GitGuide landscape and mascot on a pixel grid."""
from PIL import Image,ImageDraw
from pathlib import Path
from tempfile import gettempdir
from random import Random
from math import sqrt
dest=Path(__file__).resolve().parents[1]/'site'/'assets'
r=Random(212)
def start(w,h):
    global im,d
    im=Image.new('RGBA',(w,h))
    d=ImageDraw.Draw(im)
def save(name):
    im.save(dest/(name+'.png'),optimize=True)
def rect(x,y,w,h,c):
    if w>0 and h>0:d.rectangle((x,y,x+w-1,y+h-1),fill='#'+c)
def ell(x,y,w,h,c):
    d.ellipse((x-w,y-h,x+w,y+h),fill='#'+c)
def poly(points,c):
    d.polygon(points,fill='#'+c)
def walk(points,color,size=1):
    d.line(points,fill='#'+color,width=size)
def rows(x,y,lines,colors):
    for j,row in enumerate(lines.strip('\n').splitlines()):
        for i,s in enumerate(row):
            if s in colors:rect(i+x,y+j,1,1,colors[s])
def spark(x,y,a='e7ac39',b='ffdb58'):
    rows(x,y,"""   a
   a
  aba
aabbbaa
  aba
   a
   a""",dict(a=a,b=b))
start(18,18)
rows(0,0,"""
  kk          kk
  kgk        kgk
  kggkkkkkkkkggk
  kgggddddddgggk
 kdddddggdddddddk
 kddddddddddddddk
kddddwwddddwwddddk
kddddwwddddwwddddk
kddddwwddddwwddddk
kdppddddddddddppdk
 kddddddwwddddddk
  kkddddddddddkk
   kkkkkkkkkkkk kk
   ktttggggggtkggk
   kttttttggggtkk
   kkkkttttkkkkgk
       kkkk    kk""",dict(k='101d21',d='1e2d35',g='40ea9b',t='10bf74',p='ffad91',w='ffffff'))
save('guide')
start(9,11)
rows(0,0,"""
    k
    kkk
   kork
   korok k
 kkorrorok
 koryyorok
koroyyyrok
kroyyyyrk
 kyyyyyok
  kyyyyk
   kkkk""".replace("ororok","ororok"),dict(k='673528',o='ff8b38',r='ff5a32',y='ffd440'))
save('fire')
start(38,14)
for i,col in enumerate(['c9ece3','e3f7f2','ffffff']):
    rect(0+i,10+i,38-2*i,4-i*2 if i!=2 else 1,col)
    rect(3+i,7+i,32-2*i,6-i,col)
    rect(6+i,5+i,22-2*i,7-i,col)
    rect(10+i,2+i,14-2*i,8-i,col)
    rect(13+i,i,8-2*i,6,col)
    rect(24+i,4+i,6-i,6,col)
rect(2,11,33,1,'ffffff')
rect(4,9,26,2,'ffffff')
rect(10,4,9,4,'ffffff')
rect(11,2,10,6,'ffffff')
rect(13,1,8,3,'ffffff')
rect(1,11,3,2,'e3f7f2')
rect(7,12,10,1,'e3f7f2')
save('cloud')
start(512,90)
# Distant ridges
def ridge(x,y,w,h,colors):
    for i in range(-w,w+1,2):
        t=i/w
        top=y-int(h*sqrt(max(0,1-t*t))*.55+h*(1-abs(t)**1.6)*.45)
        top=(top//2)*2
        rect(x+i,top,2,90-top,colors[0])
        rect(x+i,top+(2 if t<-.16 else 4 if t<.3 else 7),2,90-top,colors[1])
        if t>.05:
            rect(x+i,top+10+round((1-t)*12),2,90-top,colors[2])
        if r.random()<.19:rect(x+i,top+r.randint(4,14),2,r.randint(2,4),colors[0])
for x,y,w,h in [(0,85,49,64),(57,86,51,52),(82,85,42,39),(124,87,35,27),(175,90,34,16),(326,90,40,15),(381,89,41,31),(432,83,58,50),(506,83,41,69)]:
    ridge(x,y,w,h,('d8f6eb','c8f1e4','c1eddf'))
for x,y,w,h in [(-3,89,48,47),(74,89,55,32),(108,89,48,24),(140,90,30,17),(336,90,34,12),(394,87,34,22),(468,87,60,37),(503,89,53,43)]:
    ridge(x,y,w,h,('bdefda','afebd4','a1e4cf'))
def pine(x,top,h,color,light):
    for j in range(4):
        y=top+j*h//6
        w=j+1
        for i in range(0,j+3):
            rect(x-i,y+2*i,2*i+1,4,color)
            rect(x-i,y+2*i,1,2,light)
    rect(x-1,top+h*2//3,3,h//2,color)
for x,y in [(8,45),(46,51),(53,55),(61,46),(72,54),(114,61),(120,55),(129,66),(155,73),(386,64),(401,61),(412,50),(417,55),(427,43),(436,49),(474,42),(483,51),(494,33),(505,44),(511,39)]:
    pine(x,y,85-y,'86dabc','a3ebcf')
# Middle distance
for x in range(0,512,2):
    t=min(x,512-x)
    y=min(84,(60+t//7 + (x//24%3)))
    rect(x,y,2,90-y,'86dfb1')
    rect(x,y+2,2,90-y,'71d6a5')
def bush(x,y,s,palette):
    p=palette
    cl=[(x+round(dx*s),y+round(dy*s),max(2,round(sz*s))) for dx,dy,sz in [(-.65,.23,.53),(-.38,-.13,.47),(.08,-.26,.62),(.52,0,.46),(.8,.25,.42),(0,.27,.67)]]
    for i,col in enumerate(p[:2]):
        for a,b,c in cl:ell(a,b,c-i,c-i,col)
    for a,b,c in cl:
        ell(a-1,b-1,max(1,c-2),max(1,c-2),p[2])
        ell(a-1,b-c//2,max(1,c-2),max(1,c//2-1),p[3])
        rect(a-c//2,b-c+1,max(1,c//2),1,p[-1])
    for _ in range(s):
        a,b,c=r.choice(cl)
        u=a+r.randint(-c//2,c//2)
        v=b+r.randint(-c//2,c//2)
        rect(u,v,r.choice([1,2]),1,r.choice(p[1:]))
far=('58cba0','5bcaa3','6bd4a8','81e4ae','9befbd')
mid=('308e77','36b07d','41c783','6cdd88','9bf695')
close=('256453','1ea873','42ce78','79e56d','bbfc85')
for x,y,s in [(0,58,10),(18,59,10),(42,62,9),(54,68,11),(65,70,8),(76,69,9),(88,70,7),(96,72,6),(103,73,7),(115,76,6),(135,77,6),(143,79,3),(160,81,3),(341,83,4),(368,80,4),(386,80,6),(409,73,10),(420,70,11),(429,70,8),(440,66,11),(463,67,12),(485,63,11),(499,64,12),(510,58,15)]:
    bush(x,y,s,far)
for x,y,s in [(4,66,13),(22,67,10),(29,68,11),(51,73,8),(60,75,6),(92,78,7),(97,77,7),(113,80,4),(403,80,6),(423,80,8),(477,75,11),(490,73,11),(499,66,9),(509,65,12)]:
    bush(x,y,s,mid)
# Ground
for x in range(0,512,2):
    t=min(x,512-x)
    y=min(85,74+t//14)
    rect(x,y,2,90-y,'51c284')
    rect(x,y+1,2,89-y,'b1ef7b')
    rect(x,y+3,2,90-y,'88e77e')
    if t>122:rect(x,y+1,2,2,'b7f697')
    rect(x,89,2,1,'47aa79')
    if r.random()<.5:rect(x,87,2,r.choice([1,2]),'63d780')
    if r.random()<.32:rect(x,y+r.randint(2,4),2,1,'dbff9c')
def blade(x,y,c):
    rect(x,y-2,1,3,c)
    rect(x-2,y-1,1,1,c)
    rect(x+1,y-1,1,1,c)
    rect(x+2,y-2,1,1,c)
    rect(x-1,y,2,1,c)
for _ in range(153):
    x=r.randint(0,511)
    y=min(85,74+min(x,512-x)//14)
    if r.random()<.23:blade(x,y+r.choice([0,2]),'48be74')
    else:rect(x,y+r.randint(2,4),r.randint(1,4),1,r.choice(['65ce72','b8f486','9aef81']))
# Broad leafy tree
bark='334337'
ell(31,79,21,2,'5fcc73')
poly([(17,79),(24,73),(26,58),(20,53),(19,44),(34,44),(36,55),(45,48),(48,51),(37,63),(37,73),(44,79)],bark)
poly([(21,77),(26,73),(28,57),(22,51),(32,52),(34,59),(45,51),(36,62),(35,73),(40,77)],'9a6246')
poly([(24,76),(28,71),(28,60),(30,54),(31,67),(29,75)],'e29556')
rect(32,66,2,10,'734738')
rect(26,74,2,4,'bf7c46')
# Tree canopy made of clustered leaves
leaves=[(12,46,9,8),(46,43,11,10),(19,36,12,12),(34,35,15,15),(16,27,7,7),(40,22,10,10),(27,21,12,11),(41,49,10,8),(28,49,12,10),(7,39,6,7),(50,34,7,8)]
for i,c in enumerate(['22574b','257957']):
    for x,y,w,h in leaves:ell(x,y,w-i,h-i,c)
for x,y,w,h in leaves:
    ell(x,y-1,w-2,h-2,'22975d')
for x,y,w,h in leaves:
    if y<44:
        ell(x-1,y-2,w-2,h-3,'31ba6a')
        ell(x-1,y-4,w-3,h-5,'50d26c')
for x,y,w,h in [(41,18,8,5),(24,17,8,5),(18,25,7,4),(29,22,9,4),(12,33,6,4),(34,30,7,6),(45,32,6,5),(11,43,6,3),(27,37,6,3)]:
    ell(x,y,w,h,'5edc6a')
    ell(x-2,y-1,w-3,h-2,'8cea66')
for _ in range(105):
    x,y,w,h=r.choice(leaves)
    x+=r.randint(-w//2,w//2)
    y+=r.randint(-h//2,h//2)
    c=r.choice(['38bf6b','48ca64','92ea62','b6f775'] if y<34 else ['26a65c','35b45c','63d866'] if y<44 else ['35ad5e','277e55'])
    rect(x,y,r.choice([2,3]),1,c)
    rect(x+1,y-1,r.choice([1,2]),1,c)
for x,y,s in [(2,75,10),(12,74,9),(18,76,6),(44,77,6),(57,80,4),(87,81,5),(481,79,7),(499,76,10),(510,76,8)]:
    bush(x,y,s,close)
# Trail sign
edge='513d30'
ell(72,82,11,1,'5bc576')
rect(68,50,6,32,edge)
rect(69,51,4,30,'b47744')
rect(69,51,1,30,'edb75c')
rect(70,69,3,3,'845334')
poly([(56,53),(81,53),(89,61),(81,69),(56,69)],edge)
poly([(57,54),(80,54),(87,61),(80,68),(57,68)],'cf8948')
poly([(57,54),(80,54),(86,60),(79,66),(57,66)],'f9bf64')
rect(58,54,22,1,'ffde86')
rect(59,65,10,1,'eba04e')
rect(76,55,5,1,'eca659')
rect(65,67,12,1,'a3643c')
rect(58,58,2,2,edge)
rect(58,58,1,1,'fff7ac')
rect(82,60,2,2,edge)
rect(82,60,1,1,'ffdf8f')
rows(63,57,"""   ##   ## ##
  ##    ##  ##
 ##    ##    ##
##     ##     ##
 ##    ##    ##
  ##  ##    ##
   ## ##   ##""",{'#':'574237'})
blade(68,81,'32934d')
# Cat with laptop
ink='14242b'
fur='24313e'
light='394452'
def cat(x,y):
    def box(i,j,w,h,c):rect(x+i,y+j,w,h,c)
    def oval(i,j,w,h,c):ell(x+i,y+j,w,h,c)
    def shape(ps,c):poly([(x+a,y+b) for a,b in ps],c)
    oval(23,48,31,2,'55c978')
    # curling tail
    tail=[(33,43),(43,43),(49,39),(51,34),(51,29),(49,26),(46,26)]
    for i in range(len(tail)-1):
        for t in range(9):
            a=round(tail[i][0]+(tail[i+1][0]-tail[i][0])*t/8)
            b=round(tail[i][1]+(tail[i+1][1]-tail[i][1])*t/8)
            oval(a,b,3,3,ink)
    walk([(x+a,y+b-1) for a,b in tail],light,2)
    oval(25,38,15,9,ink)
    oval(25,38,13,8,fur)
    oval(33,43,7,4,ink)
    oval(33,43,5,3,light)
    # Ears
    shape([(3,16),(4,0),(7,0),(17,7),(26,7),(36,0),(39,0),(39,17)],ink)
    shape([(5,13),(6,2),(15,8),(27,8),(37,2),(37,16)],light)
    shape([(7,11),(7,5),(13,10)],'f99c89')
    shape([(30,10),(36,5),(36,11)],'f99c89')
    for i,c in [(0,ink),(2,light),(3,fur)]:
        box(2+i,12+i,39-2*i,14-2*i,c)
        box(4+i,9+i,35-2*i,19-2*i,c)
        box(7+i,7+i,29-2*i,23-2*i,c)
        box(13+i,6+i,16-2*i,25-2*i,c)
        box(1+i,16+i,41-2*i,8-2*i,c)
    box(3,20,34,5,fur)
    box(8,24,26,4,fur)
    box(8,10,4,1,'515965')
    box(6,12,2,2,'515965')
    for a in [9,25]:
        box(a,16,5,7,ink)
        box(a+1,15,3,9,ink)
        box(a,16,4,6,'fffefa')
        box(a+1,15,2,7,'fffefa')
        box(a,19,2,3,'c1e7de')
    box(5,23,4,2,'ff9f8f')
    box(30,23,4,2,'ff9f8f')
    box(17,23,2,1,'ffffff')
    box(19,22,1,1,'ffffff')
    box(20,23,2,1,'ffffff')
    for a in [-1,38]:
        box(a,20,5,1,ink)
        box(a,24,5,1,ink)
    # Scarf
    shape([(29,31),(38,28),(47,29),(43,33),(47,36),(36,36)],ink)
    shape([(30,31),(38,29),(45,30),(41,33),(45,35),(38,35)],'10ba79')
    box(38,30,5,1,'79f68f')
    box(11,29,25,5,ink)
    box(12,29,23,4,'14b578')
    box(12,29,22,2,'54eb93')
    box(32,28,3,3,'73fba3')
    # Laptop with mint heart
    shape([(-6,29),(21,29),(24,43),(31,43),(31,47),(-3,47)],ink)
    shape([(-4,30),(20,30),(23,44),(-2,44)],'677c90')
    shape([(-4,30),(19,30),(21,41),(-2,41)],'8da0af')
    box(-4,30,24,1,'d2dedf')
    box(-1,45,31,1,'abbaC1')
    rows(x+5,y+35,""" hh hh
hhhhhhh
hhhhhhh
 hhhhh
  hhh
   h""",dict(h='64ffae'))
    box(25,40,5,3,light)
    box(26,39,3,1,light)
cat(431,34)
def flower(x,y,a,b):
    rect(x,y+1,1,5,'35865e')
    rect(x-2,y+3,2,1,'2ab363')
    rect(x+1,y+2,2,1,'3f9e5e')
    rect(x-1,y-2,3,5,a)
    rect(x-2,y-1,5,3,a)
    rect(x-1,y-1,2,2,b)
for x,y in [(8,77),(23,75),(47,78),(60,76),(96,79),(108,77),(137,80),(148,81),(185,82),(307,82),(363,81),(374,80),(397,78),(407,80),(421,76),(489,75),(495,77),(507,74)]:
    flower(x,y,*r.choice([('fffdf3','ffbd32'),('ffe465','ff9941'),('fffdf3','ffc645')]))
spark(421,39)
spark(489,31)
save('land')
im.resize((1536,270),Image.Resampling.NEAREST).save(Path(gettempdir())/'gitguide-land.png')
# Recompose both ends of the landscape for a narrower screen.
narrow=Image.new('RGBA',(322,90))
narrow.paste(im.crop((0,0,161,90)), (0,0))
narrow.paste(im.crop((351,0,512,90)),(161,0))
narrow.save(dest/'land-small.png',optimize=True)
