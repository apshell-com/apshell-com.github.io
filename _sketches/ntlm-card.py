"""Draws the NTLM checkpoint card cover, _includes/art/checkpoint.svg. Keep the scene inside x 45-355: cards crop the sides."""
import pathlib
N, W, R, G = '#012456', '#fff', '#e5483a', '#6fdc8c'
S, OX, OY = 16.4, 200, 109
def P(x, y, z=0): return OX + (x-y)*S*.866, OY + (x+y)*S*.5 - z*S
def pts(*p): return ' '.join('%.1f,%.1f' % P(*q) for q in p)
def poly(f, *p): return f'<polygon points="{pts(*p)}" fill="{f}"/>'
def line(c, w, *p): return f'<polyline points="{pts(*p)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def cube(x, y, z, w, d, h, top, left, right):
    a, b, c = x+w, y+d, z+h
    return (poly(left, (x,b,z), (a,b,z), (a,b,c), (x,b,c)) + poly(right, (a,y,z), (a,b,z), (a,b,c), (a,y,c))
            + poly(top, (x,y,c), (a,y,c), (a,b,c), (x,b,c)))
def box(x, y, ok):
    z = 1.6
    s = cube(x, y, .4, 1.4, 1.4, 1.2, *((W, '#cfdaea', '#a9bbd3') if ok else ('#ff6b5e', R, '#b93226')))
    if ok: return s + line(N, 2.9, (x+.42,y+.86,z), (x+.8,y+.92,z), (x+.92,y+.36,z))
    return s + line(W, 2.9, (x+.7,y+.25,z), (x+.7,y+1.15,z)) + line(W, 2.9, (x+.25,y+.7,z), (x+1.15,y+.7,z))
BELT = ('#2b5290', '#0b356f', N)
o = cube(-.6, -4.2, 0, 3.2, 3, 3.1, '#1c4685', '#0b356f', N)
for z in (.35, 1.25, 2.15):
    o += poly('#fff', (2.6,-3.9,z), (2.6,-1.5,z), (2.6,-1.5,z+.55), (2.6,-3.9,z+.55))
    cx, cy = P(2.6, -3.5, z+.28); o += f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="2.6" fill="#178a45"/>'
o += poly('#001533', (.1,-1.2,0), (1.9,-1.2,0), (1.9,-1.2,2.1), (.1,-1.2,2.1))
o += cube(0, -1.2, 0, 2, 9, .4, *BELT)
o += box(.3, -.6, True)
o += cube(-.6, 2.6, 0, .6, 1, 2.6, '#cdbcff', '#7f68c9', '#6a54b0')
o += cube(2, 2.2, 0, 3.4, 1.8, .4, *BELT)
o += cube(-.6, 2.6, 2.6, 3.2, 1, .6, '#cdbcff', '#7f68c9', '#6a54b0')
o += box(2.9, 2.4, False)
o += cube(5.2, 1.9, 0, 2.3, 2.4, .7, '#5c120b', R, '#b93226') + box(5.65, 2.4, False)
o += box(.3, 5.9, True)
svg = f'<svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">{o}</svg>'
(pathlib.Path(__file__).parent.parent / '_includes/art/checkpoint.svg').write_text(svg, encoding='utf-8', newline='')
