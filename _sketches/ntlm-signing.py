"""Draws the NTLM signing header. Run it, then render the SVG with headless Edge at 2x (1200x630)."""
import random, pathlib
random.seed(7)
INK, GREEN, RED, BLUE, ORANGE = '#1c1c1c', '#1f7a34', '#c62828', '#1b4fb5', '#d2691e'
out = []

def line(pts, c=INK, w=3, dash='', close=False):
    for _ in range(2):
        p = [(x + random.uniform(-1, 1), y + random.uniform(-1, 1)) for x, y in pts]
        d = 'M%.1f %.1f' % p[0]
        for (x0, y0), (x1, y1) in zip(p, p[1:]):
            d += ' Q%.1f %.1f %.1f %.1f' % ((x0+x1)/2 + random.uniform(-1.5, 1.5), (y0+y1)/2 + random.uniform(-1.5, 1.5), x1, y1)
        out.append(f'<path d="{d}{"Z" if close else ""}" fill="none" stroke="{c}" stroke-width="{w*.62}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="{dash}"/>')
        if dash: break

def box(x, y, w, h, c, fill='#fff', r=14, sw=3.4):
    for i in range(2):
        j = [random.uniform(-1.2, 1.2) for _ in range(8)]
        d = (f'M{x+r+j[0]} {y+j[1]} L{x+w-r} {y+j[2]} Q{x+w} {y} {x+w+j[3]} {y+r} L{x+w+j[4]} {y+h-r} Q{x+w} {y+h} {x+w-r} {y+h+j[5]} '
             f'L{x+r} {y+h+j[6]} Q{x} {y+h} {x+j[7]} {y+h-r} L{x+j[3]} {y+r} Q{x} {y} {x+r+j[0]} {y+j[1]}Z')
        out.append(f'<path d="{d}" fill="{fill if i == 0 else "none"}" stroke="{c}" stroke-width="{sw*.62}" stroke-linejoin="round"/>')

def text(x, y, s, size=22, c=INK, anchor='middle', weight=400, mono=False):
    f = "Consolas,monospace" if mono else "'Segoe Print','Ink Free','Comic Sans MS',cursive"
    out.append(f'<text x="{x}" y="{y}" font-family="{f}" font-size="{size}" fill="{c}" text-anchor="{anchor}" font-weight="{weight}">{s}</text>')

def arrow(x0, y0, x1, y1, c, dash=''):
    line([(x0, y0), ((x0+x1)/2, (y0+y1)/2), (x1, y1)], c, 5, dash)
    import math
    a = math.atan2(y1-y0, x1-x0)
    line([(x1-15*math.cos(a-.5), y1-15*math.sin(a-.5)), (x1, y1), (x1-15*math.cos(a+.5), y1-15*math.sin(a+.5))], c, 5)

def mark(x, y, ok):
    c = GREEN if ok else RED
    out.append(f'<circle cx="{x}" cy="{y}" r="19" fill="#fff" stroke="{c}" stroke-width="3"/>')
    if ok: line([(x-9, y), (x-2, y+8), (x+10, y-8)], c, 5)
    else:
        line([(x-8, y-8), (x+8, y+8)], c, 5); line([(x+8, y-8), (x-8, y+8)], c, 5)

def laptop(x, y, c):
    box(x-24, y-22, 48, 32, c, r=4); line([(x-34, y+16), (x+34, y+16)], c, 5)
    line([(x-9, y-6), (x-2, y+1), (x+10, y-13)], c, 4)

def scanner(x, y, c):
    line([(x-26, y-8), (x+20, y-24)], c, 5)
    box(x-30, y-6, 60, 24, c, r=4); line([(x-20, y+6), (x+8, y+6)], c, 3)
    out.append(f'<circle cx="{x+19}" cy="{y+6}" r="3" fill="{c}"/>')

def server(x, y):
    for i in range(3):
        box(x-32, y-44+i*30, 64, 24, BLUE, '#eef3ff', r=4)
        out.append(f'<circle cx="{x+20}" cy="{y-32+i*30}" r="3.5" fill="{BLUE}"/>')
        line([(x-22, y-32+i*30), (x+4, y-32+i*30)], BLUE, 3)

def panel(x, title, c, fill, accepted):
    box(x, 112, 552, 336, c, fill, r=18)
    text(x+276, 154, title, 28, c, weight=700)
    for y, col, f, icon, label in ((180, GREEN, '#f3fbf4', laptop, 'Signs'), (312, RED, '#fdf4f3', scanner, "Doesn't sign")):
        box(x+22, y, 158, 116, col, f)
        icon(x+101, y+42, col); text(x+101, y+98, label, 20, col, weight=700)
    box(x+422, 222, 110, 160, BLUE, '#fff'); server(x+477, 284); text(x+477, 366, 'Server', 20, BLUE, weight=700)
    arrow(x+190, 238, x+412, 264, GREEN); mark(x+300, 251, True)
    if accepted:
        arrow(x+190, 370, x+412, 338, ORANGE, '11 9'); mark(x+300, 354, True)
        text(x+300, 410, 'let in, but logged', 19, ORANGE, weight=700)
    else:
        arrow(x+190, 370, x+288, 356, RED, '11 9'); mark(x+318, 352, False)
        text(x+306, 410, 'rejected', 22, RED, weight=700)

out.append('<rect width="1200" height="630" fill="#f8f8f6"/>')
text(600, 62, 'NTLM signing — What changes in May 2027', 38, weight=700)
line([(150, 84), (600, 81), (1050, 85)], INK, 5)
panel(32, 'Today', INK, '#ffffff', True)
panel(616, 'May 2027', RED, '#ffffff', False)
box(32, 468, 1136, 136, INK, '#fff', r=16)
text(60, 512, 'Spot it in the log:', 23, anchor='start', weight=700)
text(60, 548, 'events 4022', 20, anchor='start'); text(60, 578, 'and 4023', 20, anchor='start')
def flags(x, a, d, b, c, label):
    out.append(f'<text x="{x}" y="532" font-family="Consolas,monospace" font-size="40" fill="{INK}" font-weight="700">{a}<tspan fill="{c}">{d}</tspan>{b}</text>')
    cx = x + 40*.55*(len(a)+.5)
    line([(cx-13, 544), (cx+13, 544)], c, 6)
    text(x+110, 582, label, 21, c, weight=700)
flags(400, '0xE08882', '1', '5', GREEN, 'signs'); mark(652, 518, True)
flags(800, '0xA08882', '0', '5', RED, "doesn't sign"); mark(1052, 518, False)
pathlib.Path(__file__).with_suffix('.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">' + '\n'.join(out) + '</svg>', encoding='utf-8')
