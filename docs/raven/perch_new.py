import json
# Raven perched, drawn upright after Jyo's photo and the reference: local coords, facing right
P=[(396,122),(384,110),(366,100),(346,94),(330,86),(312,79),(292,79),(276,87),(265,103),(260,124),(250,150),(234,180),(212,214),(192,250),(174,290),(158,330),(144,368),(132,398),(124,414),(132,418),(152,404),(178,384),(206,364),(224,354),(250,350),(280,344),(306,330),(330,304),(346,270),(354,232),(354,202),(358,188),(352,184),(358,172),(352,168),(356,154),(352,142),(358,134),(374,130),(386,128)]
json.dump(P,open('perch-hand.json','w'))
def cr(pts,n=8):
    out=[];N=len(pts)
    for i in range(N):
        p0,p1,p2,p3=pts[i-1],pts[i],pts[(i+1)%N],pts[(i+2)%N]
        for k in range(n):
            t=k/n;t2=t*t;t3=t2*t
            out.append(tuple(0.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3) for j in (0,1)))
    return out
sm=cr(P)
json.dump(sm,open('perch-hand-smooth.json','w'))
d='M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in sm)+' Z'
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="80 70 340 350" width="400" height="412">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1D2244"/><stop offset="0.45" stop-color="#121428"/><stop offset="0.75" stop-color="#2A3772"/><stop offset="1" stop-color="#0D0E1C"/></linearGradient></defs>
<g stroke="#2A2C40" stroke-width="7" stroke-linecap="round" fill="none"><path d="M242 348 L226 400 M226 400 l-16 6 M226 400 l16 4 M272 344 L276 400 M276 400 l-16 6 M276 400 l18 4"/></g>
<path d="{d}" fill="url(#g)" stroke="rgba(178,192,245,.75)" stroke-width="3" stroke-linejoin="round"/>
<path d="M284 172 C 250 236 186 320 132 404" stroke="#5E72C4" stroke-opacity=".55" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<path d="M290 196 C 272 236 248 268 218 292" stroke="#5E72C4" stroke-opacity=".35" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M160 370 L 128 412" stroke="#5E72C4" stroke-opacity=".4" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M346 150 l -8 5 M347 166 l -8 5 M346 182 l -8 5 M344 198 l -8 5" stroke="#8C9BE0" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>
<path d="M262 170 C 236 214 204 262 176 310" stroke="#7D95E6" stroke-opacity=".3" stroke-width="7" stroke-linecap="round" fill="none"/>
<path d="M340 114 L 392 123" stroke="#3A4A94" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>
<circle cx="322" cy="102" r="5.4" fill="#F5EEE1"/><circle cx="323" cy="102" r="3.1" fill="#0D0E1C"/>
</svg>'''
open('perch-hand.svg','w').write(svg)
