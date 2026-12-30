"""Draws the NTLM checkpoint header as ntlm-checkpoint.html. Screenshot it with headless Edge at 1200x630, 2x scale."""
import math
HEAD='''<!doctype html><meta charset=utf-8><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..850&family=Cascadia+Code:wght@400;600&family=Silkscreen:wght@400;700&display=block">
<style>body{margin:0}svg{display:block}text{font-family:Archivo,"Segoe UI",sans-serif}.x{font-stretch:125%;font-weight:800}.p{font-family:Silkscreen,monospace;font-weight:700}</style><svg width=1200 height=630 viewBox="0 0 1200 630">'''
N,Y,R,G,W='#012456','#ffc933','#ff6b5e','#6fdc8c','#fff'
def t(x,y,s,z,f=W,c='',a='start',w=''):
    k=f'font-weight="{w}"' if w else ''
    return f'<text x="{x}" y="{y}" font-size="{z}" fill="{f}" class="{c}" text-anchor="{a}" {k}>{s}</text>'
def save(n,b): open(n+'.html','w',encoding='utf-8').write(HEAD+b+'</svg>')

# D: isometric sorting line
S=44; OX,OY=700,285
def P(x,y,z=0): return OX+(x-y)*S*.866, OY+(x+y)*S*.5-z*S
def poly(pts,f,ex=''): return '<polygon points="'+' '.join('%.1f,%.1f'%P(*p) for p in pts)+f'" fill="{f}" {ex}/>'
def cube(x,y,z,w,d,h,top,left,right):
    a,b,c=x+w,y+d,z+h
    return poly([(x,b,z),(a,b,z),(a,b,c),(x,b,c)],left)+poly([(a,y,z),(a,b,z),(a,b,c),(a,y,c)],right)+poly([(x,y,c),(a,y,c),(a,b,c),(x,b,c)],top)
def topmark(x,y,z,ok):
    f=lambda u,v:'%.1f,%.1f'%P(x+u,y+v,z)
    if ok: return f'<polygon points="{" ".join(f(.6+.42*math.cos(i*.3927),.6+.42*math.sin(i*.3927)) for i in range(16))}" fill="{Y}"/><polyline points="{f(.42,.74)} {f(.7,.78)} {f(.74,.36)}" fill="none" stroke="{N}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
    return f'<path d="M{f(.6,.22)}L{f(.6,.98)}M{f(.22,.6)}L{f(.98,.6)}" stroke="{W}" stroke-width="5" stroke-linecap="round"/>'
def pkt(x,y,ok):
    c=('#eaf1f9','#b9c9dd','#93a9c4') if ok else (R,'#d14a3f','#a93429')
    return cube(x,y,.5,1.2,1.2,.9,*c)+topmark(x,y,1.4,ok)
b='<rect width="1200" height="630" fill="#081a33"/>'
b+=cube(-.5,-4.2,0,3,3,3.5,'#ffe08a',Y,'#d9a514')
for i in range(3):
    z=.45+i*1.0
    b+=poly([(2.5,-3.9,z),(2.5,-1.5,z),(2.5,-1.5,z+.7),(2.5,-3.9,z+.7)],N)
    cx,cy=P(2.5,-3.5,z+.35); b+=f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="5" fill="{G}"/>'
    if i: b+=poly([(-.2,-1.2,z),(2.2,-1.2,z),(2.2,-1.2,z+.7),(-.2,-1.2,z+.7)],N)
b+=poly([(.1,-1.2,0),(1.9,-1.2,0),(1.9,-1.2,1.55),(.1,-1.2,1.55)],'#081a33')
b+=cube(0,-1.2,0,2,14.2,.5,'#27436a','#16305a','#0f2747')
for y in range(0,13): b+='<path d="M%.1f %.1fL%.1f %.1f" stroke="#3a5b8c" stroke-width="2"/>'%(*P(0,y,.5),*P(2,y,.5))
b+=pkt(.4,.6,True)
b+=cube(-.5,4,0,.5,1,3,'#b9a2ff','#7f68c9','#6a54b0')
b+=cube(2,3.6,0,5,1.9,.5,'#4a2b3c','#37202f','#2a1825')
for x in range(3,7): b+='<path d="M%.1f %.1fL%.1f %.1f" stroke="#7a4452" stroke-width="2"/>'%(*P(x,3.6,.5),*P(x,5.5,.5))
b+=cube(-.5,4,2.5,3,1,.6,'#cdbcff','#7f68c9','#6a54b0')
b+=pkt(3.5,3.95,False)
b+=cube(7,3.2,0,2.4,2.6,.9,'#2a0f14','#d14a3f','#a93429')+pkt(7.5,3.8,False)
b+=pkt(.4,7,True)+pkt(.4,9.2,False)+pkt(.4,11.4,True)
b+=t(56,92,'NTLM checkpoint',48,W,'x')+t(56,150,'opens May 2027',48,Y,'x')
b+=t(980,225,'Signed',34,G,w=700)+t(980,260,'gets in',25,'#c4d6ee')
b+=t(960,470,'Not signed',34,'#ff9d92',w=700)+t(960,505,'rejected',25,'#c4d6ee')
save('ntlm-checkpoint',b)
