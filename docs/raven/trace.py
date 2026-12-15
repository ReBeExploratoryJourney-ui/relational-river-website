import cv2, numpy as np, json
im=cv2.imread('/root/.claude/uploads/13ed0e66-f884-581f-a758-117f28fdd06d/861415c2-image.jpg')
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
v=hsv[:,:,2]
mask=(v<110).astype(np.uint8)*255
tree=np.array([(1030,612),(1200,612),(1200,1286),(880,1286),(893,830),(902,770),(930,712),(982,672)],np.int32)
cv2.fillPoly(mask,[tree],0)
mask[:380,:]=0; mask[:, :700]=0; mask[:, 1120:]=0; mask[880:,:]=0
mask=cv2.morphologyEx(mask,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
mask=cv2.GaussianBlur(mask,(9,9),0); mask=(mask>127).astype(np.uint8)*255
low=mask[720:900,:].copy(); low=cv2.morphologyEx(low,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(23,23))); low=cv2.GaussianBlur(low,(31,31),0); mask[720:900,:]=((low>127)*255).astype(np.uint8)
clip=np.zeros_like(mask); cv2.fillPoly(clip,[np.array([(0,0),(2000,0),(2000,700),(965,700),(885,862),(812,866),(752,700),(0,700)],np.int32)],255); mask=cv2.bitwise_and(mask,clip); mask=cv2.GaussianBlur(mask,(15,15),0); mask=((mask>127)*255).astype(np.uint8)
cs,_=cv2.findContours(mask,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
c=max(cs,key=cv2.contourArea)
ap=cv2.approxPolyDP(c,2.2,True)[:,0,:]
print(len(c),len(ap), cv2.boundingRect(c))
json.dump(ap.tolist(),open('rv-pts.json','w'))
cv2.imwrite('rv-mask.png',mask[380:900,700:1150])
