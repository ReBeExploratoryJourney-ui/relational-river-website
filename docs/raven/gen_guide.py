import cv2, numpy as np, json
def chaikin(p,n=2):
    for _ in range(n):
        q=[]
        for i in range(len(p)):
            a=p[i]; b=p[(i+1)%len(p)]
            q+=[(.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]),(.25*a[0]+.75*b[0],.25*a[1]+.75*b[1])]
        p=q
    return p
def contour(mask,eps=1.2):
    cs,_=cv2.findContours(mask,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
    return cv2.approxPolyDP(c,eps,True)[:,0,:].tolist()
def path(pts,s,tx,ty):
    sm=chaikin(pts,2); return 'M'+' L'.join('%.1f %.1f'%T(x,y,s,tx,ty) for x,y in sm)+' Z'
FLIPY=False
def T(x,y,s,tx,ty):
    X,Y=x*s+tx,y*s+ty
    return (X,464-Y) if FLIPY else (X,Y)

# --- flying (flap pose), split into near wing, body, far wing
m=cv2.imread('fly-flap-mask.png',0)
H,W=m.shape
near=np.zeros_like(m); cv2.fillPoly(near,[np.array([(130,0),(W,0),(W,205),(335,218),(300,232),(220,236),(150,222),(130,205)],np.int32)],255)
far=np.zeros_like(m); cv2.fillPoly(far,[np.array([(150,330),(240,300),(320,296),(W,300),(W,H),(150,H)],np.int32)],255)
mn=cv2.bitwise_and(m,near); mf=cv2.bitwise_and(m,far)
mb=cv2.bitwise_and(m,cv2.bitwise_not(cv2.bitwise_or(near,far)))
# let the body run a little under the wings so no gaps open when they move
grow=cv2.bitwise_and(m,cv2.dilate(mb,np.ones((15,15),np.uint8)))
s,tx,ty=0.70,6,22
FLIPY=True
fly={k:path(contour(v),s,tx,ty) for k,v in [('near',mn),('far',mf),('body',grow)]}
pivN=T(240,226,s,tx,ty); pivF=T(250,312,s,tx,ty)
eyeF=T(360,262,s,tx,ty)
flylines=f'M{T(290,214,s,tx,ty)[0]:.1f} {T(290,214,s,tx,ty)[1]:.1f} C {T(270,160,s,tx,ty)[0]:.1f} {T(270,160,s,tx,ty)[1]:.1f} {T(255,110,s,tx,ty)[0]:.1f} {T(255,110,s,tx,ty)[1]:.1f} {T(250,60,s,tx,ty)[0]:.1f} {T(250,60,s,tx,ty)[1]:.1f} M{T(250,220,s,tx,ty)[0]:.1f} {T(250,220,s,tx,ty)[1]:.1f} C {T(230,170,s,tx,ty)[0]:.1f} {T(230,170,s,tx,ty)[1]:.1f} {T(215,130,s,tx,ty)[0]:.1f} {T(215,130,s,tx,ty)[1]:.1f} {T(205,90,s,tx,ty)[0]:.1f} {T(205,90,s,tx,ty)[1]:.1f}'
taillines=' '.join(f'M{T(a,b,s,tx,ty)[0]:.1f} {T(a,b,s,tx,ty)[1]:.1f} L{T(c,d,s,tx,ty)[0]:.1f} {T(c,d,s,tx,ty)[1]:.1f}' for a,b,c,d in [(150,236,70,204),(150,258,60,272),(150,280,90,342)])
sheenF=f'M{T(300,250,s,tx,ty)[0]:.1f} {T(300,250,s,tx,ty)[1]:.1f} C {T(260,262,s,tx,ty)[0]:.1f} {T(260,262,s,tx,ty)[1]:.1f} {T(210,268,s,tx,ty)[0]:.1f} {T(210,268,s,tx,ty)[1]:.1f} {T(170,262,s,tx,ty)[0]:.1f} {T(170,262,s,tx,ty)[1]:.1f}'

FLIPY=False
# --- perched (traced from the treetop photo, local coords as in raven-new-perched.svg)
P=json.load(open('rv-pts.json'))
pp=[(x-700,y-380) for x,y in P]
ps,ptx,pty=0.68,20,56
perch=path(pp,ps,ptx,pty)
def PT(x,y): return T(x,y,ps,ptx,pty)
def seg(*pts):
    out=f'M{PT(*pts[0])[0]:.1f} {PT(*pts[0])[1]:.1f}'
    return out
legs=' '.join(f'M{PT(a,b)[0]:.1f} {PT(a,b)[1]:.1f} L{PT(c,d)[0]:.1f} {PT(c,d)[1]:.1f}' for a,b,c,d in [(248,318,244,358),(272,304,272,356)])
toes=' '.join(f'M{PT(a,b)[0]:.1f} {PT(a,b)[1]:.1f} L{PT(c,d)[0]:.1f} {PT(c,d)[1]:.1f}' for a,b,c,d in [(244,358,228,366),(244,358,262,364),(272,356,256,364),(272,356,290,362)])
def C(*q): # cubic in perched local coords
    a=[PT(*p) for p in q]; return f'M{a[0][0]:.1f} {a[0][1]:.1f} C {a[1][0]:.1f} {a[1][1]:.1f} {a[2][0]:.1f} {a[2][1]:.1f} {a[3][0]:.1f} {a[3][1]:.1f}'
pwing=C((292,118),(262,210),(210,300),(120,430))+' '+C((280,150),(260,190),(230,230),(185,262))
phack=' '.join(f'M{PT(a,b)[0]:.1f} {PT(a,b)[1]:.1f} l 4 6' for a,b in [(303,104),(300,118),(300,132)])
psheen=C((235,110),(200,180),(160,260),(120,360))
peye=PT(296,64); pgape=PT(306,74), PT(352,70)

svg=f'''<svg class="rv-svg" viewBox="0 0 323 347" width="100" height="107"><defs><radialGradient id="rvHalo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#BECDFF" stop-opacity="0.28"></stop><stop offset="0.55" stop-color="#BECDFF" stop-opacity="0.12"></stop><stop offset="1" stop-color="#BECDFF" stop-opacity="0"></stop></radialGradient><linearGradient id="rvBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1D2244"></stop><stop offset="0.45" stop-color="#121428"></stop><stop offset="0.75" stop-color="#2A3772"></stop><stop offset="1" stop-color="#0D0E1C"></stop></linearGradient></defs><ellipse class="rv-halo" cx="170" cy="190" rx="200" ry="190" fill="url(#rvHalo)"></ellipse><g class="rv-flyg"><g class="rv-farwing"><path class="rv-shape" d="{fly['far']}" fill="url(#rvBody)"></path></g><g class="rv-bodyg"><path class="rv-shape" d="{fly['body']}" fill="url(#rvBody)"></path><path d="{taillines}" fill="none" stroke="#7B83B0" stroke-width="2" stroke-linecap="round" opacity="0.5"></path><g class="rv-eye"><circle cx="{eyeF[0]:.1f}" cy="{eyeF[1]:.1f}" r="4.4" fill="#F5EEE1"></circle><circle cx="{eyeF[0]+0.8:.1f}" cy="{eyeF[1]:.1f}" r="2.5" fill="#050508"></circle></g><path class="rv-sheen" d="{sheenF}" fill="none" stroke="#7D95E6" stroke-width="4" stroke-linecap="round" opacity="0.35"></path></g><g class="rv-tuck"></g><g class="rv-wing"><path class="rv-shape" d="{fly['near']}" fill="url(#rvBody)"></path><path d="{flylines}" fill="none" stroke="#5E72C4" stroke-width="2.4" opacity="0.45"></path></g></g><g class="rv-perch"><g stroke="#2A2C40" stroke-width="5" stroke-linecap="round" fill="none"><path d="{legs}"></path><path d="{toes}"></path></g><path class="rv-shape" d="{perch}" fill="url(#rvBody)"></path><path d="{pwing}" fill="none" stroke="#5E72C4" stroke-width="2.4" opacity="0.5"></path><path d="{phack}" fill="none" stroke="#7B83B0" stroke-width="1.8" stroke-linecap="round" opacity="0.6"></path><g class="rv-eye"><circle cx="{peye[0]:.1f}" cy="{peye[1]:.1f}" r="4.2" fill="#F5EEE1"></circle><circle cx="{peye[0]+0.8:.1f}" cy="{peye[1]:.1f}" r="2.4" fill="#050508"></circle></g><path d="M{pgape[0][0]:.1f} {pgape[0][1]:.1f} L{pgape[1][0]:.1f} {pgape[1][1]:.1f}" stroke="#3A4A94" stroke-width="1.4" opacity="0.7"></path><path class="rv-sheen" d="{psheen}" fill="none" stroke="#7D95E6" stroke-width="4" stroke-linecap="round" opacity="0.35"></path></g></svg>'''
open('guide-raven.svg','w').write(svg)
json.dump({'pivN':pivN,'pivF':pivF},open('guide-pivots.json','w'))
print(pivN,pivF,len(svg))
