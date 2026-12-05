import sys, subprocess, math
sys.argv=['x','/dev/null']
exec(open('/home/claude/relational-river-website/tools/inlet_cards.py').read().split('data = json.loads')[0].replace("Path(__file__).resolve().parent.parent","Path('/home/claude/relational-river-website')"))
exec('def wrap(t,n):\n    return textwrap.wrap(t,n)\n'+open('/home/claude/relational-river-website/tools/inlet_cards.py').read().split('def wrap(t, n):\n    return textwrap.wrap(t, n)\n')[1].split('def og(')[0])
exec('def qr_path'+open('/home/claude/relational-river-website/tools/inlet_cards.py').read().split('def qr_path')[1].split('def poster(')[0])
CREAM='#F5EEE1'; INK='#2F2B28'
LEAF='#4F7A4A'; LEAF2='#6E9659'; LEAF3='#3C6640'; POT='#C48A5C'; POTD='#A8714A'

def monstera_leaf(x,y,rot,s,fill):
    # heart-shaped leaf pointing up from base (0,0), with slits cut in cream
    body=f'<path d="M0 0 C -46 -6 -70 -46 -62 -88 C -54 -126 -18 -140 0 -122 C 18 -140 54 -126 62 -88 C 70 -46 46 -6 0 0 Z" fill="{fill}"/>'
    rib=f'<path d="M0 -4 C 2 -50 2 -90 0 -122" stroke="{LEAF3}" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
    slits=''
    for side in (-1,1):
        for i,(yy,ln) in enumerate([(-28,30),(-52,40),(-78,42),(-102,32)]):
            x2=side*(64 if i in (1,2) else 52); x1=side*(64-ln)
            slits+=f'<path d="M{x2*1.05:.0f} {yy-6} C {(x1+x2)/2:.0f} {yy-2}, {x1:.0f} {yy+2}, {x1*0.6:.0f} {yy+4}" stroke="{CREAM}" stroke-width="4.5" fill="none" stroke-linecap="round"/>'
    holes=''.join(f'<ellipse cx="{side*24}" cy="{yy}" rx="4" ry="7" fill="{CREAM}" transform="rotate({side*-20} {side*24} {yy})"/>' for side in (-1,1) for yy in (-40,-66,-90))
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">{body}{rib}{slits}{holes}</g>'

def art_monstera():
    bx,by=208,652
    out=''
    stems=[(-40,-90,-60,-96,-82,-46,0.62,LEAF),(-10,10,-84,6,-100,-4,0.7,LEAF2),(30,90,-70,100,-88,44,0.64,LEAF),(-20,-40,-40,-60,-52,-70,0.5,LEAF2),(10,60,-36,74,-46,72,0.46,LEAF3)]
    for sx,cx,cy,ex,ey,rot,s,f in stems:
        out+=f'<path d="M{bx+sx*0.3} {by-76} Q {bx+cx*0.5} {by-76+cy*0.6} {bx+ex} {by-76+ey}" stroke="{LEAF3}" stroke-width="3" fill="none" stroke-linecap="round"/>'
    for sx,cx,cy,ex,ey,rot,s,f in stems:
        out+=monstera_leaf(bx+ex,by-76+ey,rot,s,f)
    # pot
    out+=f'<path d="M{bx-50} {by-70} L {bx+50} {by-70} L {bx+38} {by} L {bx-38} {by} Z" fill="{POT}"/><rect x="{bx-56}" y="{by-82}" width="112" height="16" rx="4" fill="{POTD}"/>'
    out+=f'<ellipse cx="{bx}" cy="{by+2}" rx="70" ry="6" fill="{INK}" opacity="0.12"/>'
    return out

def heart(x,y,rot,s,fill,vein=True):
    v=f'<path d="M0 -2 L0 -30" stroke="{LEAF3}" stroke-width="1.4" stroke-linecap="round"/>' if vein else ''
    return f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot:.0f}) scale({s})"><path d="M0 0 C -14 -4 -20 -18 -16 -28 C -12 -38 -2 -38 0 -32 C 2 -38 12 -38 16 -28 C 20 -18 14 -4 0 0 Z" fill="{fill}"/>{v}</g>'

def vine(pts, n, start_rot, seed):
    # pts: cubic bezier control points; place leaves along
    import random; r=random.Random(seed)
    (x0,y0),(x1,y1),(x2,y2),(x3,y3)=pts
    d=f'<path d="M{x0} {y0} C {x1} {y1} {x2} {y2} {x3} {y3}" stroke="{LEAF3}" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
    L=''
    for i in range(1,n+1):
        t=i/(n+0.4)
        bx=(1-t)**3*x0+3*(1-t)**2*t*x1+3*(1-t)*t*t*x2+t**3*x3
        by=(1-t)**3*y0+3*(1-t)**2*t*y1+3*(1-t)*t*t*y2+t**3*y3
        side=1 if i%2 else -1
        rot=start_rot+side*(55+r.randint(-15,15))
        col=[LEAF,LEAF2,'#86A86C'][i%3]
        L+=heart(bx,by,rot,0.85+r.random()*0.4,col)
    return d+L

def art_pothos(W,H,qs):
    qx=W-56-qs-16; qy=H-56-qs-16-30  # qr box top-left
    px=qx+qs/2+16; py=qy  # pot sits on QR box
    out=''
    out+=vine([(px-30,py-60),(px-120,py-40),(px-170,py+10),(px-205,py+90)],7,180,1)
    out+=vine([(px-20,py-62),(px-90,py-110),(px-210,py-80),(px-268,py-10)],8,160,2)
    out+=vine([(px-5,py-66),(px-20,py-150),(px-70,py-170),(px-110,py-190)],5,40,4)
    for i,(dx,dy,rt) in enumerate([(-14,-78,-20),(12,-82,15),(-2,-92,0),(26,-74,40),(-30,-72,-45)]):
        out+=heart(px+dx,py+dy,rt,1.15,[LEAF,LEAF2,'#86A86C'][i%3])
    out+=f'<path d="M{px-46} {py-62} L {px+46} {py-62} L {px+36} {py} L {px-36} {py} Z" fill="#E6C394"/><rect x="{px-52}" y="{py-72}" width="104" height="14" rx="3" fill="#D9A877"/>'
    return out

def art_specimen():
    cx,cy=195,535
    sprig=f'<g fill="none" stroke="{INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'
    sprig+='<path d="M0 90 C 6 50 -4 10 8 -30 C 16 -60 30 -80 44 -96"/>'
    for (x,y,rot,s) in [(4,60,-60,1.4),(2,22,55,1.6),(10,-20,-50,1.5),(26,-62,40,1.3),(42,-94,-15,1.0)]:
        sprig+=f'<g transform="translate({x} {y}) rotate({rot}) scale({s})"><path d="M0 0 C -14 -4 -20 -18 -16 -28 C -12 -38 -2 -38 0 -32 C 2 -38 12 -38 16 -28 C 20 -18 14 -4 0 0 Z"/><path d="M0 -2 L0 -30" stroke-width="1"/><path d="M0 -10 L-8 -18 M0 -18 L8 -25 M0 -14 L7 -20 M0 -22 L-6 -27" stroke-width="0.8"/></g>'
    sprig+='<path d="M-8 78 C -14 86 -20 92 -28 96 M2 86 C 4 96 0 104 -4 110"/>'
    sprig+='</g>'
    wash=f'<g opacity="0.55">'+''.join(heart(x,y,r,s,LEAF2,False) for x,y,r,s in [(4,60,-60,1.4),(2,22,55,1.6),(10,-20,-50,1.5),(26,-62,40,1.3),(42,-94,-15,1.0)])+'</g>'
    card=f'''<g transform="translate({cx} {cy}) rotate(-3)">
<rect x="-128" y="-128" width="256" height="248" fill="#FBF7EF" stroke="{INK}" stroke-opacity="0.18"/>
<rect x="-150" y="-140" width="70" height="20" fill="#E6C394" opacity="0.75" transform="rotate(-28 -115 -130)"/>
<rect x="84" y="-142" width="70" height="20" fill="#9FD3DC" opacity="0.65" transform="rotate(24 119 -132)"/>
<g transform="translate(-30 -6)">{wash}{sprig}</g>
<line x1="-108" y1="92" x2="108" y2="92" stroke="{INK}" stroke-opacity="0.35" stroke-width="0.8"/>
<text x="-108" y="108" font-family="Averia Serif Libre" font-style="italic" font-size="12.5" fill="{INK}">Epipremnum aureum · golden pothos</text>
<text x="70" y="-100" font-family="Jost" font-size="9.5" fill="{INK}" opacity="0.7" text-anchor="middle">no. 1</text>
</g>'''
    return card

def poster(name, art_fn):
    W,H=595,842; d={'kicker':'Houseplants','title':'Is your houseplant judging you?','sub':'Probably not. But they are paying more attention than you might think.','bg':'#DCE6D2'}
    slug='houseplant'; url='https://relationalriver.org/'+slug
    n,rects=qr_path(url); t=wrap(d['title'],20)[:4]; sub=wrap(d['sub'],44)[:3]; qs=170
    art = art_fn(W,H,qs) if name=='pothos' else art_fn()
    front = name=='pothos'
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{W}pt" height="{H}pt" viewBox="0 0 {W} {H}">
<rect width="{W}" height="{H}" fill="#F5EEE1"/>
<rect x="28" y="28" width="{W-56}" height="{H-56}" rx="26" fill="none" stroke="#2F2B28" stroke-width="1.4" stroke-dasharray="2 6"/>
<path d="M28 {H-190} C 150 {H-215}, 260 {H-165}, 380 {H-192} S 540 {H-210}, {W-28} {H-188} L {W-28} {H-28} L 28 {H-28} Z" fill="{d['bg']}"/>
{'' if front else art}
<image x="56" y="58" width="56" height="56" xlink:href="data:image/png;base64,{LOGO}"/>
{lines(['RELATIONAL RIVER'],124,92,15,0,'#2F2B28','Jost','600')}
{lines([d['kicker'].upper()],56,168,15,0,'#5A524B','Jost','600')}
{lines(t,56,222,44,52,'#2F2B28','Averia Serif Libre','bold')}
{lines(sub,56,222+len(t)*52+18,19,27,'#2F2B28','Averia Serif Libre','normal','italic')}
<rect x="{W-56-qs-16}" y="{H-56-qs-16-30}" width="{qs+32}" height="{qs+32}" rx="18" fill="#FFFFFF"/>
<g transform="translate({W-56-qs} {H-56-qs-30}) scale({qs/n})" fill="#2F2B28">{rects}</g>
{art if front else ''}
{lines(['Scan to begin, or visit'],56,H-122,17,0,'#2F2B28','Jost','600')}{lines(['relationalriver.org/'+slug],56,H-98,17,0,'#2F2B28','Jost','600')}
{lines(['A free, open commons tended by the Institute of Relational Being.'],56,H-56,11,0,'#2F2B28','Jost')}
</svg>'''
    p=f'/tmp/hp/{name}.svg'; open(p,'w').write(svg)
    subprocess.run(['rsvg-convert','-f','pdf',p,'-o',f'/tmp/hp/houseplant-{name}.pdf'],check=True)
    subprocess.run(['rsvg-convert','-w','700',p,'-o',f'/tmp/hp/houseplant-{name}.png'],check=True)

poster('monstera',art_monstera); poster('pothos',art_pothos); poster('specimen',art_specimen)
subprocess.run('convert /tmp/hp/houseplant-monstera.png /tmp/hp/houseplant-pothos.png /tmp/hp/houseplant-specimen.png +append -resize 1800x /tmp/hp/all.png',shell=True)
print('ok')
