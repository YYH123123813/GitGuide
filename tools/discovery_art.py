"""Original pixel scenery, project covers and interface pictograms drawn on integer grids."""
from pathlib import Path
from tempfile import gettempdir
from random import Random
from math import sin,cos,pi,sqrt
from PIL import Image,ImageDraw,ImageColor
out=Path(__file__).resolve().parents[1]/'site/assets'
r=Random(2026)
K='192839'
def start(w,h):
    global I,d,W,H
    W,H=w,h
    I=Image.new("RGBA",(w,h))
    d=ImageDraw.Draw(I)
def box(x,y,w,h,c):
    if w>0 and h>0:d.rectangle((x,y,x+w-1,y+h-1),fill='#'+c)
def dot(x,y,c):box(x,y,1,1,c)
def oval(x,y,a,b,c):
    d.ellipse((x-a,y-b,x+a,y+b),fill='#'+c)
def poly(points,c):d.polygon(points,fill='#'+c)
def line(points,c,w=1):d.line(points,fill='#'+c,width=w,joint='curve')
def rr(x,y,w,h,b,c):
    d.rounded_rectangle((x,y,x+w-1,y+h-1),radius=b,fill='#'+c)
def panel(x,y,w,h,b,fill,edge=K,f=2):
    rr(x,y,w,h,b,edge);rr(x+f,y+f,w-f*2,h-f*2,max(0,b-f),fill)
def gradient(c1,c2,y=0,h=0):
    a=ImageColor.getrgb('#'+c1);b=ImageColor.getrgb('#'+c2)
    h=h or H
    for j in range(h):
        d.line((0,j,W,j),fill=tuple(int(a[i]+(b[i]-a[i])*j/h) for i in range(3)))
def stamp(x,y,txt,pal,m=1):
    for j,row in enumerate(txt.strip('\n').split('\n')):
        for i,s in enumerate(row):
            if s in pal:box(x+i*m,y+j*m,m,m,pal[s])
def save(name):
    I.save(out/(name+'.png'),optimize=True)
def glint(x,y,c='ffdf55',edge='ec9a2e',size=1):
    stamp(x-4*size,y-5*size,"""
    x
    x
   xox
   xox
 xxowoxx
xxowwwoxx
 xxowoxx
   xox
   xox
    x
    x""",dict(x=edge,o=c,w='ffffdc'),size)
def plus(x,y,c='ffffff',sz=2):
    box(x-sz,y,sz*2+1,1,c);box(x,y-sz,1,sz*2+1,c)
def cloud(x,y,s=1,lo='b6e5ff',hi='ffffff'):
    # y marks cloud base
    for k,c in [(0,lo),(max(1,int(1.8*s)),hi)]:
        for a,b,w in [(0,4,32),(3,7,26),(7,10,16),(10,13,9),(12,14,5),(22,9,5)]:
            box(x+int(a*s),y-int(b*s),int(w*s),int(b*s)-k,c)
    box(x-5,y-1,3,1,lo);box(x+int(34*s),y-2,5,1,lo)
def mountains(y,height,pal):
    h1,h2,snow=pal
    for pos in range(-10,W+40,26):
        h=r.randint(height//2,height)
        w=int(h*1.3)
        for i in range(-w,w+1,2):
            u=round(abs(i)*h/w)
            high=y-h+u
            box(pos+i,high,2,y-high,h1 if i<1 else h2)
            if u<h*.21+r.randint(-1,2):box(pos+i,high,2,max(2,int(h*.23-u+r.randint(-1,2))),snow)
def hills(y,height,pal,w=40):
    for x in range(-w//2,W+w,w):
        hh=r.randint(height//2,height)
        for i in range(-w,w+1,2):
            top=y-int(hh*max(0,1-(i/w)**2)**.7)
            box(x+i,top,2,y-top+1,pal[0])
            box(x+i,top+2,2,y-top-1,pal[1])
            if i>w//4:box(x+i,top+4,2,y-top-3,pal[-1])
def pine(x,y,h,c,shine=None):
    for i in range(0,h-1):
        a=round((i+1)*.26-(i%(max(h//3,2))==0 and i*.11))
        box(x-a,y-h+i,2*a+1,1,c)
        if shine:box(x-a,y-h+i,max(1,a),1,shine)
    box(x-1,y-2,2,3,c)
def trees(y,mn,mx,col,spacing=4):
    for x in range(0,W+5,spacing):
        pine(x+r.randrange(2),y+r.randrange(3),r.randint(mn,mx),col)
def tuft(x,y,s,pal):
    for i,c in enumerate(pal[:-1]):
        for a,b,m in [(-.68,.2,.47),(-.37,-.15,.56),(.09,-.39,.63),(.58,-.08,.48),(.78,.18,.4),(.11,.25,.65)]:
            rr1=int(s*m)-i
            if rr1>0:oval(round(x+a*s)-i//2,round(y+b*s)-i,rr1,max(1,rr1-i//2),c)
    for i in range(s):
        u=x+r.randint(-s+2,s-2);v=y+r.randint(-s//2,s//5)
        box(u,v,2,1,r.choice(pal[1:]));dot(u+1,v-1,r.choice(pal[2:]))
def grassy(y,pal=None):
    a,b,c,f=pal or ('398669','62cb66','a0eb69','d7fc7c')
    box(0,y,W,H-y,a)
    box(0,y+1,W,H-y-1,b)
    box(0,y+1,W,4,c)
    for _ in range(W//2):
        x=r.randrange(W);u=r.randrange(y+1,H)
        box(x,u,r.randint(1,5),1,r.choice([b,c,c,f]))
        if r.random()<.24:
            box(x,y-2,1,3,b);dot(x-1,y-1,b);dot(x+1,y,b)
def flower(x,y,c='ffffeb',center='ffb343'):
    box(x,y,1,6,'328953');box(x-2,y+3,2,1,'3f9f53')
    box(x+1,y+2,2,1,'268058');box(x-2,y-1,5,3,c);box(x-1,y-2,3,5,c);box(x-1,y-1,2,2,center)
def sparkles(points):
    for x,y in points:
        glint(x,y);plus(x-6,y+6,'fffffa',1)
def windmill(x,y):
    poly([(x-10,y),(x-6,y-22),(x+6,y-22),(x+10,y)],'596b75')
    poly([(x-8,y),(x-5,y-21),(x+5,y-21),(x+8,y)],'fff4cf')
    poly([(x+3,y),(x+1,y-21),(x+5,y-21),(x+8,y)],'ecba84')
    poly([(x-10,y-19),(x,y-32),(x+10,y-19)],'a24648')
    poly([(x-8,y-20),(x,y-30),(x+3,y-20)],'ff8552')
    rr(x-2,y-7,5,9,2,'754751');box(x-4,y-14,3,4,'4a6a7c')
    for i in range(4):
        a=(i+.55)*pi/2
        def p(t,l):return (round(x+t*cos(a)-l*sin(a)),round(y-21+t*sin(a)+l*cos(a)))
        poly([p(3,0),p(20,0),p(20,4),p(6,3)],'a97b51')
        poly([p(4,1),p(19,1),p(19,3),p(7,2)],'fffef1')
        line([p(0,0),p(20,0)],'785844')
    oval(x,y-21,2,2,'6d5457');dot(x-1,y-22,'fff7da')
def scout(x,y):
    # Cartoon cat with a brass telescope and a little hiking pack
    def b(i,j,w,h,c):box(x+i,y+j,w,h,c)
    def e(i,j,w,h,c):oval(x+i,y+j,w,h,c)
    def t(pts,c):poly([(x+i,y+j) for i,j in pts],c)
    def rr2(i,j,w,h,a,c):rr(x+i,y+j,w,h,a,c)
    ink='12202d';fur='28364a';high='40516a'
    e(31,64,37,3,'51b763');e(32,64,28,2,'38915a')
    tail=[(x+45,y+58),(x+61,y+59),(x+68,y+54),(x+71,y+47),(x+71,y+42),(x+68,y+39),(x+65,y+39)]
    for size,c in [(9,ink),(5,fur)]:
        line(tail,c,size)
        for u,v in tail:oval(u,v,size//2,size//2,c)
    b(68,41,3,2,high);b(64,38,4,1,high)
    panel(x+39,y+34,21,26,6,'c87338',ink)
    rr2(41,35,15,9,3,'ffa74e');b(49,36,6,2,'ffda69');b(47,44,10,2,'753e36')
    b(51,44,4,4,'fee565');b(56,50,3,4,'e69441')
    e(28,50,19,15,ink);e(28,50,17,13,fur)
    rr2(13,54,13,11,4,ink);rr2(15,56,9,7,3,high)
    rr2(33,54,18,11,4,ink);rr2(35,56,14,7,3,fur);b(36,57,6,2,high)
    # scarf knot
    t([(35,36),(48,34),(59,30),(57,35),(63,38),(53,41),(45,38),(51,46),(46,47),(39,40)],ink)
    t([(41,36),(56,33),(54,36),(59,38),(53,39)],'1ddc91')
    t([(42,37),(47,40),(49,44),(46,44)],'0abb77')
    panel(x+12,y+34,34,10,4,'05aa79',ink)
    b(15,36,27,4,'30e390');b(21,36,16,2,'a6ffab')
    t([(21,41),(34,41),(28,50)],ink);t([(23,40),(33,40),(28,47)],'1cd886')
    # head, ear tips and reflecting eyes
    t([(5,22),(6,0),(10,0),(21,8),(35,8),(47,0),(51,0),(51,22)],ink)
    t([(8,14),(8,3),(10,3),(19,10),(36,10),(48,3),(49,3),(49,15)],high)
    t([(10,14),(10,6),(17,11)],'ff9a91');t([(39,11),(47,6),(47,14)],'ff9a91')
    for i,c in [(0,ink),(2,high),(4,fur)]:
        rr2(3+i,9+i,50-2*i,28-2*i,9-i,c)
        rr2(10+i,7+i,36-2*i,32-2*i,7-i,c)
    rr2(5,17,46,16,6,fur);rr2(11,28,34,8,3,fur)
    b(15,11,6,1,'586984');b(12,12,3,2,'586984')
    for a in [11,31]:
        rr2(a,18,8,12,3,ink);rr2(a+1,19,6,10,2,'fffdee')
        b(a+1,26,6,2,'cdf7ff');b(a+2,20,3,4,'fffefb')
    b(9,29,5,2,'ffa294');b(39,29,5,2,'ffa294')
    b(22,30,2,1,'fff8df');b(24,29,1,1,'fff8df');b(25,30,2,1,'fff8df')
    for i in [0,47]:
        b(i,26,8,2,ink);b(i-1,31,7,1,ink)
    # raised paw and telescope, facing left
    t([(19,45),(11,36),(0,28),(-7,28),(-9,35),(6,49),(15,51)],ink)
    t([(17,45),(4,32),(-5,30),(-6,35),(7,47),(15,49)],fur)
    for a,j,w,hh,col,hi,lo in [(-3,16,19,11,'e5a64a','ffea85','a86238'),(-19,11,19,15,'548e99','8cdddb','366477'),(-30,7,17,20,'ffb947','ffe487','c47133')]:
        t([(a,j),(a+w,j+4),(a+w,j+hh+4),(a,j+hh)],ink)
        t([(a+2,j+2),(a+w-2,j+5),(a+w-2,j+hh+1),(a+2,j+hh-2)],col)
        t([(a+2,j+3),(a+w-2,j+6),(a+w-2,j+7),(a+2,j+5)],hi)
        t([(a+2,j+hh-4),(a+w-2,j+hh),(a+w-2,j+hh+2),(a+2,j+hh-2)],lo)
    e(-29,17,7,10,ink);e(-29,17,5,8,'ffde69');e(-30,17,4,7,ink);e(-30,17,3,6,'3e82a3')
    b(-32,14,4,4,'7af8f2');b(-31,13,2,2,'ffffff')
    b(-6,15,3,13,ink);b(-5,17,2,9,'ffe977')
    e(-6,30,6,5,ink);e(-6,30,4,3,high)
def banner():
    start(600,100)
    gradient('79d9f8','f4ffdc')
    for x,y,s in [(1,17,1.9),(72,8,1.8),(231,43,2.9),(296,23,1.3),(337,36,.7),(455,13,1.2),(557,31,2.7),(526,22,1)]:
        cloud(x,y,s,'c6eff7')
    mountains(86,37,('a3e1eb','88d1e3','ecffff'))
    hills(83,21,('a4eab9','7bdaba','64c9af'))
    box(0,82,W,18,'68d7de')
    for _ in range(160):
        box(r.randrange(W),r.randint(82,99),r.randint(2,12),1,r.choice(['acfbef','fffde4','89edeb']))
    for x in range(240,600,4):
        y=int(89-7*sin((x-300)*.04)-9*cos((x-340)*.019))
        pine(x,y+1,r.randint(7,14),'4cc197','72d6a6')
        box(x-2,y,6,87-y,'66d592')
        box(x-2,y,6,2,'b5ef72')
    windmill(363,70)
    for u in [342,377,390,393,322]:pine(u,72,14,'439b78','70d788')
    for j in range(3):
        x=307+j*6;y=[41,37,39][j];line([(x,y),(x+2,y+2),(x+4,y)],'4293ac')
    # Let the left side keep its light sky for the headline.
    for x in range(320):
        a=min(1,(320-x)/75)
        for y in range(H):
            u=I.getpixel((x,y))
            t=min(.9,a*(.69+.21*y/100))
            I.putpixel((x,y),tuple(round(u[i]*(1-t)+t*(222,255,248)[i]) for i in range(3))+(255,))
    for x,y,s in [(-35,32,1.9),(123,10,1.5),(262,39,1.8)]:cloud(x,y,s,'cff4f5')
    for i in range(600):
        y=round(96+2*sin(i/65)-16*max(0,1-abs(i-496)/110))
        box(i,y,1,4,'319979');box(i,y+1,1,6,'cefa79');box(i,y+4,1,13,'79da6b');box(i,y+10,1,17,'4bbb6a')
        if i%3==0:box(i,y+r.randint(2,7),3,1,'abed6a')
    for x,y,s in [(0,94,17),(19,97,8),(294,97,5),(310,95,8),(323,96,10),(399,91,10),(415,87,14),(431,89,9),(554,84,18),(580,84,22),(598,84,32),(601,64,18)]:
        tuft(x,y,s,('296861','238c61','30b76c','61d975','aff46a'))
    for x in range(3,W,4):
        if r.random()<.31:
            y=r.randint(93,99)
            box(x,y-2,1,3,'3cb267');dot(x-1,y-2,'3cb267');dot(x+1,y-1,'31955b')
    # Wooden arrow on the path
    panel(547,57,7,35,1,'b06a40','563d38')
    panel(534,61,32,16,1,'eea75a','563d38')
    poly([(565,61),(574,69),(565,76)],'563d38');poly([(564,63),(571,69),(564,74)],'eea75a')
    box(536,63,28,2,'ffdb80');box(536,74,28,1,'bc6836')
    line([(547,66),(543,69),(547,72)],'663d36',2);line([(556,66),(560,69),(556,72)],'663d36',2);line([(553,65),(550,73)],'663d36',2)
    scout(460,22)
    for x,y in [(5,89),(24,93),(73,94),(202,95),(268,93),(302,91),(326,91),(385,92),(403,87),(424,91),(444,83),(510,87),(531,88),(564,86),(586,92)]:
        flower(x,y,*r.choice([('fffdec','ffb62b'),('ffdd56','f58637'),('fff9fd','ff6b75')]))
    sparkles([(416,26),(525,14),(277,19)])
    plus(400,34,'ffffff',2);plus(538,23,'ffffff',2)
    save('discover')
    # Blend the skyline before compositing the cat, leaving room for the mobile search box.
    small=I.crop((41,0,285,108))
    crop=I.crop((389,0,544,100)).resize((99,64),Image.Resampling.NEAREST)
    mask=Image.new('L',crop.size)
    for x in range(crop.width):
        for y in range(crop.height):
            mask.putpixel((x,y),round(255*min(1,x/21,(63-y)/5)))
    small.paste(crop,(145,0),mask)
    turf=I.crop((350,90,594,100))
    small.paste(turf,(0,98))
    # Continue the near field below the search area without scaling its last scanline.
    base=ImageDraw.Draw(small)
    for x in range(244):
        y=round(101+2*sin(x/34))
        base.line((x,y,x,107),fill='#62cc68')
        base.line((x,y,x,y+2),fill='#b5ef72')
        if x%7==0:base.line((x,y+4,x+3,y+4),fill='#90ea73')
    for x in [7,20,117,142,222,231]:
        base.rectangle((x,101,x+1,105),fill='#30815a')
        base.rectangle((x-2,100,x+2,102),fill='#fffbe4')
        base.rectangle((x-1,99,x+1,103),fill='#fffbe4')
        base.point((x,101),fill='#ffad32')
    small.save(out/'pocket.png')
banner()
I.resize((1200,200),Image.Resampling.NEAREST).save(Path(gettempdir())/'gg-banner.png')


import json
art={}
def cover(key):
    save('pic-'+key);art[key]=dict(src='assets/pic-'+key+'.png',w=W,h=H)
def niceSky(h,mode=0):
    start(128,h)
    top,bot,cl,hi,mt,tree,tree2=[
      ('42bdfa','d1f8fc','b8e7fc','fffffa',('8fd6e5','62bddb','fcfffd'),'449ead','308b8e'),
      ('7063ce','ffb4c5','d09aea','ffdedf',('b196ec','9371cf','ffd5f3'),'766cc1','534f9b'),
      ('202957','7083ce','646db8','988fd7',('435da2','38447c','92a5e2'),'253659','162340'),
      ('ff9173','ffeca4','ffbb7f','ffebc3',('ffb27c','ed8b72','fff1b0'),'bc6080','904d6d')
    ][mode]
    gradient(top,bot,0,h-20)
    if mode!=2:
        for x,y,s in [(-13,h//3,1.55),(15,h//2,.75),(92,27,1.7),(73,11,.65),(57,h//2,.69)]:
            cloud(x,y,s,cl,hi)
    else:
        for _ in range(73):dot(r.randrange(W),r.randrange(52),r.choice(['fffdbb','d1f1fb','7976be']))
        for _ in range(7):plus(r.randrange(W),r.randrange(42),'fff9c6',1)
    mountains(h-10,30,mt);trees(h-9,7,21,tree);trees(h-5,4,16,tree2)
def landscape(h,mode=0):
    niceSky(h,mode)
    grassy(h-11,[None,('49387e','6152a1','ab78d9','f7b8e9'),('172740','254361','4f5a88','8a7f9e'),('7b405d','d06e57','fc9d54','fddb66')][mode])
    if mode==0:
        for x,y,a in [(0,h-14,10),(13,h-12,6),(113,h-10,8),(126,h-16,9)]:
            tuft(x,y,a,('266268','23926d','33ba6c','7add68','dbf38c'))
        for x,y in [(4,h-5),(10,h-10),(16,h-4),(121,h-4),(111,h-8)]:flower(x,y)
def room(h,theme=0):
    start(128,h)
    a,b,c,d,e,f=[
        ('eb9c53','ffc666','ffe797','ce7357','ffac59','fcd073'),
        ('9c4272','ef7181','ffad96','9f4060','ed6570','ff8980'),
        ('215073','28868c','5cc8ac','226071','388d91','5cc8a9'),
        ('453377','7752ac','c695dc','493573','8058a2','bc88cf'),
        ('3a5791','549bcd','8ae3ea','334b88','5485b4','91c5e4')][theme]
    gradient(b,c)
    for i in range(-1,128,8):
        for j in range(0,h-20,8):
            dot(i,j,a);dot(i+1,j,c)
    box(0,h-24,128,2,d)
    box(0,h-22,128,22,e)
    box(0,h-22,128,2,f)
    for j in range(h-20,h):
        for _ in range(3):
            x=r.randrange(W);box(x,j,r.randint(3,19),1,r.choice([f,d,e]))
def plant(x,y):
    # potted succulent
    for a,b in [(-10,-17),(9,-21),(-6,-22),(6,-14),(0,-25)]:
        line([(x,y-6),(x+a,y+b)],'235158',2)
        oval(x+a,y+b,3,5,'254856');oval(x+a,y+b,2,4,'3fbc66');box(x+a-1,y+b-2,2,4,'a5ef74')
    panel(x-8,y-11,16,12,3,'cb725b')
    panel(x-10,y-13,20,6,2,'fff4db')
    box(x-6,y-7,4,5,'ffb27d')
def pixelText(x,y,s,c,m=1):
    glyphs={'P':'11110/10001/10001/11110/10000/10000/10000','D':'11110/10001/10001/10001/10001/10001/11110','F':'11111/10000/10000/11110/10000/10000/10000',
     'A':'01110/11011/10001/11111/10001/10001/10001','I':'11111/00100/00100/00100/00100/00100/11111','T':'11111/00100/00100/00100/00100/00100/00100','R':'11110/10001/10001/11110/10100/10010/10001','E':'11111/10000/10000/11110/10000/10000/11111','C':'01111/10000/10000/10000/10000/10000/01111',
      '1':'00100/01100/00100/00100/00100/00100/11111','0':'01110/10001/10011/10101/11001/10001/01110','>':'00000/10000/01000/00100/01000/10000/00000','+':'00000/00100/00100/11111/00100/00100/00000',
     'G':'01111/10000/10000/10111/10001/10001/01110','H':'10001/10001/10001/11111/10001/10001/10001','B':'11110/10001/10001/11110/10001/10001/11110','O':'01110/10001/10001/10001/10001/10001/01110','K':'10001/10010/10100/11000/10100/10010/10001',
     'S':'01111/10000/10000/01110/00001/00001/11110','N':'10001/11001/11001/10101/10011/10011/10001','Y':'10001/10001/01010/00100/00100/00100/00100','V':'10001/10001/10001/10001/10001/01010/00100','Z':'11111/00001/00010/00100/01000/10000/11111'}
    for i,v in enumerate(s):
        if v in glyphs:stamp(x+i*m*6,y,glyphs[v].replace('/','\n'),{'1':c},m)
def folder(x,y):
    panel(x,y,15,10,2,'ffdc5a')
    panel(x,y+3,29,19,3,'f4933b')
    panel(x-2,y+6,30,17,2,'ffcf40')
    box(x,y+8,26,2,'fff99d');box(x,y+18,26,3,'ffa531');box(x+2,y+11,2,5,'fff494')
def monitors():
    landscape(90)
    oval(63,81,46,3,'449a75')
    panel(15,28,61,44,4,'8cb5db')
    panel(18,31,55,37,2,'224a8d')
    gradient_area=[('5680e7',3),('77abff',4),('91d9fe',8)]
    for t,c in enumerate(['4164b5','5287ed','60b9ed','90e9ff','cefff2']):box(20,33+t*6,51,7,c)
    poly([(20,61),(29,51),(34,52),(39,45),(59,64),(20,65)],'9befff')
    poly([(40,65),(60,50),(71,58),(71,66)],'215ebe')
    box(21,64,50,2,'252d60');box(29,64,23,1,'86bffb')
    poly([(15,68),(75,68),(84,76),(84,80),(7,80),(6,76)],K)
    poly([(16,70),(74,70),(81,76),(9,76)],'b7d7ea');box(10,77,70,2,'6d829f')
    for j in range(2):
        for x in range(18-j*3,74+j*3,4):box(x,71+j*2,3,1,'42506c')
    box(39,75,13,1,'768ca8')
    panel(86,26,29,54,5,'6c597c');panel(88,28,25,48,4,'52dfbf')
    box(90,31,21,12,'27b797');rr(96,29,9,3,1,K)
    for i in range(3):
        for j in range(3):rr(92+6*i,46+6*j,5,5,1,['ffffea','4593f6','ffc144','ef5e73'][(i+2*j)%4])
    box(91,69,19,3,'96fee6');box(96,76,9,1,'ccf4f7')
    for i in range(15):
        t=i/14;u=int(39+t*61);v=int(40-26*sin(pi*t)-4*t)
        oval(u,v,2,2,K);dot(u,v,'fffcf9')
    folder(55,7)
    stamp(93,32,"""kkkk   kkkk
kttk   kttk
 kttk kttk
  kttkttk
   ktttk
    ktk
     k""",dict(k=K,t='faed7b'))
    glint(17,15);glint(113,15);plus(43,9)
    cover('transfer')
def llama():
    landscape(108,1)
    oval(23,22,10,10,'ffe6a8');oval(27,18,9,9,'9280de')
    for x,y in [(13,7),(75,10),(62,5),(102,45),(41,37),(8,51),(112,67),(28,66)]:plus(x,y,'fff7ac',r.randint(1,2))
    for x in [0,10,119,125]:pine(x,99,r.randint(25,39),'4c4178','654888')
    # white fluffy llama
    ink='372f54';cream='fffcec';lo='d6c4e4'
    shape=[(53,43,11,14),(58,40,11,14),(69,39,10,11),(76,46,9,11),(81,54,8,9),(76,60,7,7),(49,51,11,10),(56,59,13,9),(66,58,14,15),(63,75,13,20),(63,91,16,12),(63,99,22,10),(73,96,16,12),(81,100,15,9)]
    for x in [50,72]:
        poly([(x-3,42),(x-8,19),(x-7,11),(x-2,11),(x+5,20),(x+6,39)],ink)
        poly([(x,39),(x-6,18),(x-5,13),(x-3,13),(x+3,22),(x+4,39)],cream)
        poly([(x,35),(x-4,17),(x+1,23),(x+2,34)],'ffa2ab')
    for i,c in [(0,ink),(2,lo),(4,cream)]:
        for x,y,u,v in shape:oval(x-(i==4),y-2*(i==4),u-i,v-i,c)
        for j in range(3):oval(76,69+j*9,6-i//2,7-i//2,c)
    rr(52,54,22,45,7,cream)
    for x,y in [(51,34),(58,32),(65,33),(73,35),(74,43),(64,39)]:
        oval(x,y,5,5,lo);oval(x-1,y-2,5,5,cream)
    for a in [47,69]:
        rr(a,43,5,8,2,ink);box(a+1,44,2,2,'fffefa')
        box(a-2,52,7,3,'ffada7')
    oval(60,56,9,7,'ffddce')
    rr(57,52,6,4,2,ink);line([(60,55),(60,58),(57,60),(55,58)],ink)
    line([(60,58),(63,60),(65,58)],ink)
    # scarf
    panel(46,73,36,12,4,'ee6c71',ink)
    box(48,76,31,3,'ffaf76');box(54,82,20,1,'bc455c')
    panel(69,78,11,22,3,'e65573',ink)
    for i in [82,91,95]:box(71,i,7,2,'ffb264')
    panel(89,11,31,21,6,cream,ink);poly([(94,30),(92,38),(104,30)],ink);poly([(96,30),(95,34),(101,30)],cream)
    for a in [96,103,110]:box(a,20,3,3,ink)
    sparkles([(29,53),(95,62)])
    for x in [11,24,38,89,102,116]:flower(x,r.randint(94,105),'ffbee9','ffec70')
    cover('llama')
def drawing():
    room(82,0)
    plant(9,69)
    panel(21,13,83,56,3,'ae6b4a')
    panel(17,9,83,57,3,'fffcee')
    for y in range(14,64,6):
        for x in range(21,97,6):dot(x,y,'dcc9b0')
    box(48,7,23,6,'f6ae49');box(50,8,18,1,'ffd66a')
    panel(26,21,24,14,3,'8be1ca');box(30,24,15,2,'d4ffec')
    oval(40,51,13,8,K);oval(40,51,11,6,'ffaaa0')
    line([(51,27),(66,27),(66,36)],K,2);line([(62,32),(66,36),(70,32)],K,2)
    line([(56,51),(61,51),(62,48)],K,2)
    line([(36,36),(36,42)],K,2)
    poly([(62,46),(73,36),(84,46),(73,56)],K)
    poly([(65,46),(73,39),(81,46),(73,53)],'bd9cec')
    # diagonal pencil
    poly([(68,66),(74,50),(111,13),(116,13),(124,21),(124,26),(87,62)],K)
    poly([(72,63),(76,51),(110,17),(120,26),(86,60)],'fec036')
    poly([(76,53),(110,18),(112,20),(79,55)],'fff687')
    poly([(83,57),(116,23),(119,26),(85,60)],'e47e26')
    poly([(108,19),(113,15),(116,15),(122,21),(122,24),(117,28)],'ff7b86')
    line([(105,20),(117,31)],K,3);line([(103,22),(115,33)],'f7ffef',2)
    poly([(72,63),(76,52),(85,60)],'ffe4ad');poly([(71,64),(74,57),(78,62)],K)
    glint(109,51);glint(14,17)
    panel(27,60,21,12,3,'ff8585');box(37,62,9,8,'c9effa');box(35,62,2,8,K)
    cover('draw')
def papers():
    room(99,1)
    for x,y in [(4,17),(20,35),(115,31),(58,14),(31,9),(100,60),(13,66)]:plus(x,y,'fff6bb',2)
    for a in range(2):
        panel(23+a*5,19-a*4,62,66,4,'ffd0aa')
        box(27+a*5,24-a*4,1,53,'fff9e1')
    ink='482639'
    panel(34,10,60,69,3,'fffcf1',ink)
    poly([(75,9),(99,9),(99,31),(94,31),(74,11)],'f88587')
    poly([(74,10),(94,30),(74,30)],ink)
    poly([(76,15),(89,28),(76,28)],'ffb3a7')
    for i in range(3):box(43,21+i*5,23-i*4,2,'c5b0b7')
    panel(29,37,55,25,3,'ed434e',ink)
    box(32,40,49,2,'ff7870')
    pixelText(39,43,'PDF','fffafd',2)
    for x in range(39,86,5):box(x,68,3,1,'bb9ba5')
    # pair of scissors
    for x1,y1,x2,y2 in [(89,46,103,81),(113,47,88,80)]:
        line([(x1,y1),(x2,y2)],ink,8)
        line([(x1,y1),(x2,y2)],'d3f4ff',4)
    for x,y in [(84,82),(106,82)]:
        oval(x,y,10,10,ink);oval(x,y,8,8,'4fdad5');oval(x,y,5,5,ink);oval(x,y,3,3,'ee7c7a')
    oval(98,66,4,4,ink);oval(98,66,2,2,'ffe18b')
    sparkles([(14,51),(108,16)])
    cover('pdf')
monitors();llama();drawing();papers()
def contact():
    sample=Image.new('RGB',(4*266,((len(art)+3)//4)*234),'white')
    for i,(n,v) in enumerate(art.items()):
        a=Image.open(out/('pic-'+n+'.png'))
        sample.paste(a.resize((256,v['h']*2),Image.Resampling.NEAREST),((i%4)*266,(i//4)*234))
    sample.save(Path(gettempdir())/'gg-sheet.png')
contact()

def laptop(h,screen='233654',bg='4',style='crt'):
    room(h,int(bg))
    y=h-73
    if style=='crt':
        plant(12,h-9)
        panel(42,h-25,45,15,2,'b39199')
        panel(20,y,87,55,6,'d5bdaf')
        rr(22,y+2,80,46,5,'ffe8bc')
        panel(27,y+6,72,39,5,screen)
        box(91,y+48,8,2,'ff7d52');box(76,y+48,12,2,'645463')
        panel(30,h-14,68,10,2,'ffdea7')
        for i in range(12):box(34+i*5,h-11,4,3,'b59084')
        return (31,y+11)
    panel(16,y+1,96,57,5,'7693bc');panel(19,y+4,90,50,3,screen)
    panel(8,h-18,112,9,4,'b0d4ef')
    box(54,h-16,20,2,'51688f')
    return (24,y+9)
def studio():
    x,y=laptop(104,'143b4c','2')
    for i in (0,1):panel(x+14+i*26,y+2,12,11,4,'ffffff')
    rr(x+14,y+4,38,21,7,'fffdf2')
    for i in (0,1):box(x+21+20*i,y+10,4,5,K)
    rr(x+29,y+12,7,4,2,K)
    line([(x,y+27),(x+10,y+27),(x+14,y+19),(x+17,y+31),(x+21,y+26),(x+50,y+26),(x+53,y+17),(x+56,y+29),(x+59,y+21),(x+64,y+21)],'42ffa6',2)
    glint(22,20);glint(104,15);cover('watch')
    x,y=laptop(91,'1c2944','3','thin')
    for i in range(3):oval(x+3+i*5,y,1,1,['ff6661','ffdf76','88ea70'][i])
    for i in range(8):
        t=x+5+[0,3,6,12,6,9,3,0][i]
        for j in range(r.randint(2,4)):
            m=r.randint(4,13)
            box(t,y+6+i*4,m,2,r.choice(['67f0d6','ba88f2','ffcb7e','ff787e']))
            t+=m+2
    panel(71,23,49,32,4,'398af2')
    line([(85,32),(78,39),(85,45)],'ffffff',3);line([(106,32),(113,39),(106,45)],'ffffff',3);line([(99,29),(92,48)],'ffffff',3)
    sparkles([(18,16),(99,13)]);cover('editor')
    x,y=laptop(99,'30223f','1','thin')
    box(x,y,4,4,'ff4745');pixelText(x+8,y-1,'REC','fee9e0')
    for i in range(36):
        h=round(9*abs(sin(i*.48))*(1+sin(i*.36)*.6))+2
        box(29+i*2,48-h,1,h*2,'f2a0eb' if i<18 else 'ffd97b')
    for i in range(4):
        box(28,65+i*2,42+7*i,1,'5ad3bf')
    panel(75,45,43,34,5,'ec5268')
    poly([(91,52),(91,71),(106,62)],'fff7ee')
    glint(16,18);cover('video')
def camera():
    landscape(87)
    oval(64,80,43,4,'339968')
    panel(30,22,24,14,4,'d05a56');panel(51,15,28,20,3,'ffbf57')
    panel(21,28,84,48,5,'f7eed1')
    box(23,40,80,23,'36465e');box(23,43,80,14,'596481');box(23,69,80,5,'b6a1aa')
    panel(29,33,11,6,1,'fbb043',K,1)
    for c,a in [('1b2336',24),('bf8792',22),('fff6d8',20),('24223a',18),('453f7e',14),('6487bd',12),('18244b',9)]:
        oval(66,52,a,a,c)
    oval(59,45,5,5,'bdeffc');box(57,41,5,4,'ffffff');box(71,59,4,3,'78fdf8')
    sparkles([(15,27),(96,19)]);cover('camera')
    landscape(103,3)
    panel(31,19,66,73,2,'fff7e6');box(36,24,56,55,'9fdfff');oval(74,43,13,13,'fff891')
    poly([(36,66),(55,42),(77,66),(91,51),(91,78),(36,78)],'4384af')
    poly([(36,71),(77,49),(91,65),(91,78),(36,78)],'1e9a81')
    box(36,70,56,9,'5fce86');box(53,83,23,3,'d8af89')
    plant(21,95);sparkles([(93,15),(101,53)]);cover('gallery')
def camp():
    landscape(98,2)
    oval(82,15,9,9,'ffeb97');oval(86,13,8,8,'343e71')
    for x in (1,11,19,99,110,122):pine(x,91,r.randint(42,68),'101e34','223454')
    for i in range(23):
        x=r.randint(40,91);y=r.randint(8,72)
        box(x,y,1,r.randint(1,3),'ffbc45')
    oval(64,87,38,5,'1b1b37')
    for a,b in [(40,86),(88,86)]:
        line([(a,b),(128-a,73)],K,11);line([(a,b),(128-a,73)],'8a4430',7)
        oval(a,b,6,6,K);oval(a,b,4,4,'f4a161');oval(a,b,2,2,'bd744d')
    poly([(39,64),(39,46),(50,54),(47,33),(56,42),(66,15),(76,39),(76,46),(87,33),(91,60),(84,74),(60,81),(45,76)],'db3d3a')
    poly([(45,67),(44,55),(53,60),(56,48),(62,47),(67,30),(72,55),(84,46),(82,70),(70,77),(52,76)],'ff8533')
    poly([(51,69),(56,56),(60,60),(67,41),(71,63),(77,57),(76,71),(66,78),(58,77)],'ffe646')
    oval(64,70,7,6,'ffffba')
    for x in [14,26,100,113]:plus(x,r.randint(12,40),'ffe884')
    cover('camp')
def controller():
    niceSky(86,0);grassy(72)
    for a in [23,64,105]:
        oval(a,12,5,7,'bd6929');oval(a,11,4,6,'ffd938');box(a-2,7,2,6,'fff9b0')
    poly([(26,32),(34,24),(94,24),(102,32),(113,63),(106,73),(96,73),(81,57),(47,57),(32,73),(21,73),(15,66)],K)
    poly([(28,33),(36,27),(92,27),(100,33),(110,63),(104,70),(97,70),(82,54),(46,54),(31,70),(22,70),(18,64)],'abbde4')
    poly([(28,33),(36,27),(92,27),(100,33),(108,59),(103,65),(96,65),(83,51),(45,51),(30,65),(22,65),(19,60)],'f5f2ff')
    box(28,38,21,7,K);box(35,31,7,21,K)
    box(31,40,15,2,'455163');box(37,33,2,16,'455163')
    for x,y,c in [(88,34,'ffad41'),(81,42,'53d8ac'),(95,42,'f25668'),(88,50,'5a7be9')]:
        oval(x,y,4,4,K);oval(x,y,3,3,c);dot(x-1,y-1,'ffffff')
    box(55,44,6,3,'7a6e94');box(65,44,6,3,'7a6e94')
    sparkles([(12,28),(113,21)]);cover('game')
def books():
    room(101,0)
    plant(111,90)
    for i,c in enumerate(['ec635b','43c6a3','5b85c4','ff9d57']):
        x=15+i*5%13;y=75-i*14
        panel(x,y,72,16,3,c)
        box(x+12,y+4,58,8,'fff8de');box(x+12,y+9,58,1,'ead2ad')
        box(x+5,y+3,2,10,'ffefae')
        box(x+54,y+5,5,11,c)
    panel(37,16,51,19,4,'fffdf2');pixelText(45,19,'101','405378',2)
    sparkles([(23,18),(98,32)]);cover('books')
def microphone():
    start(128,92);gradient('51309a','eda5e8')
    for j in range(80):dot(r.randrange(W),r.randrange(H),'d5afff')
    for i in range(32):
        a=round(14*abs(sin(i*.4))*(1.1+cos(i*.9)*.4))+3
        rr(i*4,46-a,2,2*a,1,'e8cad8' if i%2==0 else 'f4f478')
    panel(59,58,10,23,2,'9ad2f2');panel(43,77,41,7,3,'abcaf6')
    line([(40,38),(40,54),(50,65),(78,65),(88,54),(88,38)],K,7)
    line([(40,38),(40,54),(50,65),(78,65),(88,54),(88,38)],'fac574',3)
    panel(46,10,36,50,16,'3c6199')
    rr(49,12,29,44,14,'98eafa');rr(52,14,18,37,10,'cffff8')
    for j in range(4):
        for x in (47,72):box(x,23+j*6,9,2,K)
    glint(22,19);glint(105,21);cover('audio')
def robot():
    room(96,4)
    plant(119,83)
    panel(61,10,6,15,2,'ffde75');oval(64,11,5,5,K);oval(64,11,3,3,'ff805f')
    panel(17,34,94,20,4,'6476d2')
    panel(34,55,60,28,6,'b7cee4')
    panel(24,21,79,44,11,'f8fcff')
    panel(31,26,65,32,9,'213356')
    for a in [45,75]:rr(a,35,6,10,3,'45f8c2')
    line([(57,46),(60,49),(67,49),(70,46)],'5bfccb',2)
    panel(42,70,44,9,2,'80dcba')
    glint(18,18);glint(106,23);cover('bot')
def notebook():
    room(94,2)
    panel(19,14,87,66,4,'1c7387')
    for x in [23,63]:
        panel(x,10,42,63,4,'fff4d8',K,1)
        box(x+2,67,38,5,'e6c693')
        for j in range(7):box(x+7,22+j*6,r.randint(17,28),2,'7397ac' if j else 'f16d5d')
    box(65,11,5,26,'ff835c')
    line([(91,79),(112,23)],K,10);line([(91,79),(112,23)],'ffb84a',6)
    box(108,23,8,6,'f25958');plant(9,83)
    glint(110,12);cover('notes')
def home():
    landscape(105,3)
    for x in [10,23,108,120]:pine(x,94,r.randint(37,73),'5a3959','a44665')
    panel(32,48,65,46,1,'fff2ba')
    panel(76,22,12,27,1,'af4941')
    poly([(20,56),(64,11),(107,56),(98,60),(64,25),(28,60)],K)
    poly([(24,55),(64,15),(103,55),(98,57),(64,21),(28,57)],'e94544')
    poly([(33,55),(64,26),(95,55)],'fff2ba')
    for x in [38,77]:
        panel(x,60,15,18,2,'ffb943')
        box(x+7,61,1,15,K);box(x+1,68,13,1,K)
    panel(56,62,18,31,5,'b76335')
    oval(65,45,7,7,K);oval(65,45,5,5,'67badf');box(69,76,2,3,'fff272')
    for x in (17,26,43,79,99,112):flower(x,93)
    cover('home')
def cards():
    room(89,3)
    for x,y,c in [(21,23,'fea65b'),(34,16,'60d5cb'),(45,9,'fffbe7')]:
        panel(x,y,62,57,4,c)
    pixelText(60,20,'AI','9859de',3)
    box(53,46,44,2,'faa071');box(59,52,34,2,'7696ba')
    sparkles([(23,13),(104,71)]);cover('cards')
studio();camera();camp();controller();books();microphone();robot();notebook();home();cards()
contact()

def extras():
    room(92,4)
    for i in range(3):
        y=13+20*i
        panel(25,y,78,24,5,'636ba4')
        box(28,y+3,72,13,'b0ecf7')
        for j in range(3):box(34+j*6,y+6,4,5,'397fa5')
        for j in range(3):oval(79+j*7,y+8,2,2,['fac949','55c69e','449394'][j])
    sparkles([(10,14),(111,44)])
    cover('data')
    room(102,3)
    for x,y,c in [(13,35,'ffb440'),(78,10,'9febc7'),(78,55,'ffa8bf')]:
        panel(x,y,36,30,4,'f5ffed')
        box(x+2,y+2,32,7,c)
        for j in range(3):box(x+6,y+12+j*5,20-j*3,2,'637695')
    line([(49,50),(61,50),(61,25),(78,25)],K,3)
    line([(61,50),(61,70),(78,70)],K,3)
    for x,y in [(49,50),(78,25),(78,70)]:
        oval(x,y,4,4,K);oval(x,y,2,2,'ffda62')
    sparkles([(24,17),(101,49)])
    cover('flow')
    landscape(85,3)
    for j,(x,y) in enumerate([(20,28),(75,39),(44,9)]):
        panel(x,y,41,34,4,'e4965f')
        box(x+2,y+2,37,6,'ffd080');box(x+17,y+2,8,13,'ffdf8e')
        box(x+7,y+20,16,8,'fff7c5');box(x+9,y+23,9,2,K)
    glint(99,14);cover('boxes')
    x,y=laptop(102,'242748','3')
    for j,c in enumerate(['45ce9e','ffb447','ec568b']):
        box(34+j*20,y+4,17,20,c)
        for p in (0,1):box(36+j*20,y+9+p*5,12,3,'fff9ed')
    glint(52,13);glint(102,28);cover('plan')
    niceSky(93,1);grassy(83)
    panel(29,26,70,56,10,'643c78')
    panel(34,30,60,46,7,'ffe3c3')
    panel(40,35,48,36,5,'343365')
    line([(54,26),(42,13)],K,3);line([(72,26),(83,11)],K,3)
    poly([(59,42),(59,64),(75,53)],'ffc061')
    sparkles([(24,20),(103,23)]);cover('tv')
    room(96,0);plant(116,85)
    panel(18,18,82,57,3,'fffbea')
    for x1,y1,c in [(36,33,'35cd7a'),(60,34,'ff627d'),(82,35,'4dbbfe'),(36,58,'9a73dc'),(60,58,'ffc245'),(82,58,'61d7bd')]:
        oval(x1,y1,9,9,K);oval(x1,y1,7,7,c);box(x1-4,y1-4,3,3,'fffffa')
    line([(29,82),(95,14)],K,8);line([(29,82),(95,14)],'bd5d48',4)
    poly([(91,12),(108,5),(104,20),(99,23),(88,19)],K)
    poly([(93,14),(105,8),(102,19),(98,21),(91,19)],'5dbaff')
    glint(21,14);cover('paint')
    landscape(101,2)
    panel(26,33,77,49,5,'90a9d3');panel(30,37,69,40,3,'4e4a95')
    for i in range(4):box(40,45+7*i,19+9*i,3,['9e9af3','78dbed','eeeabf','62b8fe'][i])
    panel(18,79,94,7,3,'d2e1fc')
    glint(72,23,size=2);glint(92,15);glint(31,34);cover('magic')
    room(95,2)
    for i in range(6):
        x=9+i*18;y=16+(i%3)*7
        panel(x,y,19,80-y,2,['df776b','edc850','618bd0','f5c576','bc79cf','7cd8b1'][i])
        box(x+2,y+6,15,2,'fff5c9');box(x+2,71,15,2,'fff5c9')
        box(x+8,y+14,3,12,'fff5c9')
    glint(92,14);cover('shelf')
    landscape(88,0)
    folder(12,45);folder(88,45)
    for j in (0,1):
        line([(32,36),(32,25),(98,25),(98,36)] if not j else [(32,75),(98,75)],K,4)
    poly([(89,33),(106,33),(98,41)],K)
    poly([(27,75),(37,69),(37,81)],K)
    glint(65,46);cover('sync')
    x,y=laptop(85,'374773','2','thin')
    pixelText(29,28,'AP'+'I','fff4ae',3);pixelText(87,28,'>','52ffce',3)
    glint(13,21);cover('api')
    room(98,1)
    for x,y,c in [(14,12,'a5edcf'),(49,40,'ffc859')]:
        panel(x,y,67,38,7,c)
        poly([(x+8,y+35),(x+8,y+47),(x+21,y+37)],K)
        poly([(x+10,y+34),(x+10,y+43),(x+18,y+35)],c)
        for j in range(3):oval(x+17+j*15,y+19,3,3,K)
    glint(97,24);cover('chat')
    room(98,4)
    panel(15,14,98,66,5,'fffdee')
    box(17,16,94,10,'72d8a9')
    for j in range(3):oval(23+j*6,21,2,2,['ff6570','ffd264','fffce7'][j])
    for i in range(5):
        panel(23,34+8*i,18,6,1,'bccde8',K,1);box(45,35+8*i,r.randint(21,51),3,'94b3db')
    glint(104,59);cover('web')
    landscape(96,1)
    for i in range(3):
        panel(19+8*i,23-6*i,66,63,4,['ef736a','76bdff','fff5ca'][i])
    glint(67,42,'f9e252','dd8531',3);glint(110,32);cover('flash')
    x,y=laptop(105,'273e67','4')
    for j in range(3):
        box(x+4,y+6+j*7,18,3,'85fff4')
    for zz in range(2):
        line([(76,63),(76,23)],K,13)
        line([(76,63),(76,23)],'ffcb64',9)
    poly([(53,49),(80,48),(75,37),(101,37),(82,82),(81,62),(58,62)],K)
    poly([(57,51),(82,51),(80,39),(98,39),(84,72),(84,60),(61,60)],'ffda4b')
    glint(34,20);cover('speed')
extras()
contact()
(out.parent/'js'/'pixels.js').write_text('window.scenes='+json.dumps(art,ensure_ascii=False,indent=1)+';\n')

