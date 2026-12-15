import cv2, numpy as np, json
def chaikin(p,n=2):
    for _ in range(n):
        q=[]
        for i in range(len(p)):
            a=p[i]; b=p[(i+1)%len(p)]
            q+=[(.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]),(.25*a[0]+.75*b[0],.25*a[1]+.75*b[1])]
        p=q
    return p
def contour(mask,eps=1.0):
    cs,_=cv2.findContours(mask,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
    return cv2.approxPolyDP(c,eps,True)[:,0,:].tolist()
m=cv2.imread('fly-soar-mask.png',0); H,W=m.shape
CY=210  # body line in the trace
S=0.72; TX=112-0; TY=232-CY*S   # body line lands on y=232 in Raven's 323 x 347 artwork
def T(x,y,flip): X,Y=x*S+TX,y*S+TY; return (X,464-Y) if flip else (X,Y)
def P(pts,flip): return 'M'+' L'.join('%.1f %.1f'%T(x,y,flip) for x,y in chaikin(pts,2))+' Z'
Y,X=np.mgrid[0:H,0:W]
up=((Y<CY+3)&(X>=70)).astype(np.uint8)*255; lo=((Y>CY-3)&(X>=70)).astype(np.uint8)*255
bodyR=((((X<72)&(abs(Y-CY)<40))|((Y>CY-22)&(Y<CY+22)))).astype(np.uint8)*255
mu=cv2.bitwise_and(m,up); ml=cv2.bitwise_and(m,lo); mb=cv2.bitwise_and(m,bodyR)
pts={k:contour(v) for k,v in [('up',mu),('lo',ml),('body',mb)]}
def lines(flip):
    L=lambda a,b,c,d:'M%.1f %.1f L%.1f %.1f'%(T(a,b,flip)+T(c,d,flip))
    up=' '.join([L(108,200,121,40),L(132,200,136,52)]); lo=' '.join([L(108,220,121,376),L(132,220,136,366)])
    tail=' '.join([L(70,203,26,201),L(70,216,30,224)])
    return up,lo,tail
def eye(flip): return T(161,205,flip)
def gape(flip): return 'M%.1f %.1f L%.1f %.1f'%(T(170,208,flip)+T(188,209,flip))
pivx=T(110,CY,False)[0]
json.dump({'pts':pts,'S':S,'TX':TX,'TY':TY,'pivx':pivx},open('soar-parts.json','w'))
out={}
for flip in (False,True):
    up,lo,tail=lines(flip)
    out[flip]=dict(up=P(pts['up'],flip),lo=P(pts['lo'],flip),body=P(pts['body'],flip),uplines=up,lolines=lo,tail=tail,eye=eye(flip),gape=gape(flip))
json.dump({str(k):v for k,v in out.items()},open('soar-svg.json','w'))
print('pivot x',pivx)
