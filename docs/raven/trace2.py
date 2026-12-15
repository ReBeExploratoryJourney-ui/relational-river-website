import cv2, numpy as np, json, sys
def trace(path, name, flip=False, eps=0.004, FACT=0.55):
    im=cv2.imread(path); h,w=im.shape[:2]
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
    bg=np.median(g)
    mask=(g<bg*FACT).astype(np.uint8)*255
    mask=cv2.morphologyEx(mask,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); mask=cv2.morphologyEx(mask,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
    cs,_=cv2.findContours(mask,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    c=max(cs,key=cv2.contourArea); x,y,bw,bh=cv2.boundingRect(c)
    sc=400/max(bw,bh)
    m=np.zeros((bh+40,bw+40),np.uint8); cv2.drawContours(m,[c-[x-20,y-20]],-1,255,-1)
    m=cv2.resize(m,(int(m.shape[1]*sc),int(m.shape[0]*sc)),interpolation=cv2.INTER_CUBIC)
    m=cv2.GaussianBlur(m,(5,5),0); m=(m>127).astype(np.uint8)*255
    if flip: m=cv2.flip(m,1)
    cs2,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    c2=max(cs2,key=cv2.contourArea)
    ap=cv2.approxPolyDP(c2,1.4,True)[:,0,:]
    json.dump({'pts':ap.tolist(),'w':m.shape[1],'h':m.shape[0]},open(name+'.json','w'))
    cv2.imwrite(name+'-mask.png',m)
    print(name,(w,h),(x,y,bw,bh),len(ap),m.shape)
U='/root/.claude/uploads/13ed0e66-f884-581f-a758-117f28fdd06d/'
trace(U+'b29f37eb-image.jpg','fly-flap',flip=True)
trace(U+'06fabc58-image.jpg','fly-glide',flip=False)
trace(U+'a5523a29-image.jpg','fly-bank',flip=False)
