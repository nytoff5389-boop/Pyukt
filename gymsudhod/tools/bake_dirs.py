# เลือก 56 ทิศต้นแขนที่กระจายครอบทุกท่า: dir0-2.json = ทิศที่เก็บจากท่าจริง [ท่า, t, ข้าง, x, y, z]
import json,os,numpy as np
W=os.environ['BAKE_DIR'].rstrip('/')+'/'
r=sum([json.load(open(W+f'dir{i}.json')) for i in range(3)],[]);u=np.array([x[3:] for x in r])
S=[];d=np.full(len(u),999.);j=int(np.argmax(-u[:,1]))
while len(S)<56:
    S.append(j);d=np.minimum(d,np.degrees(np.arccos(np.clip(u@u[j],-1,1))));j=int(d.argmax())
    if len(S)%8==0:print(len(S),round(d.max(),1))
json.dump(u[S].tolist(),open(W+'dirs.json','w'))
