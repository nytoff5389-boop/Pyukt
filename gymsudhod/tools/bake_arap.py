import json,sys,numpy as np,scipy.sparse as sp,time
from scipy.sparse.linalg import splu
from scipy.sparse.csgraph import dijkstra
W='/tmp/claude-0/s/427854686229/scratchpad/work/sh/'
d=json.load(open(W+'d.json'));P=np.array(d['pos']).reshape(-1,3);F=np.array(d['tri']).reshape(-1,3);ji=np.array(d['ji']).reshape(-1,4);wt=np.array(d['wt']).reshape(-1,4);wt=wt/wt.sum(1,keepdims=True)
names=d['names'];MT=np.array(d['mats']).reshape(len(d['mats']),8,len(names),4,4).transpose(0,1,2,4,3);J=d['J'];n=len(P)
dirs=np.array(json.load(open(W+'dirs.json')))
def norms(X,F=F):
    f=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]]);N=np.zeros_like(X)
    for k in range(3): np.add.at(N,F[:,k],f)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def lbs(M,idx=None):
    a=np.einsum('vk,vkij->vij',wt if idx is None else wt[idx],M[ji if idx is None else ji[idx]]); p=P if idx is None else P[idx]
    return np.einsum('vij,vj->vi',a[:,:3,:3],p)+a[:,:3,3]
E=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);L=np.linalg.norm(P[E[:,0]]-P[E[:,1]],axis=1)
def part(aw_mask,hard):
    # น้ำหนักเฉพาะฝั่งแขน/ลำตัว ไม่ปนกัน
    w=wt*aw_mask;t=w.sum(1,keepdims=True);return np.where(t>1e-3,w/np.maximum(t,1e-3),wt)
def skinw(M,w,idx):
    a=np.einsum('vk,vkij->vij',w[idx],M[ji[idx]]);return np.einsum('vij,vj->vi',a[:,:3,:3],P[idx])+a[:,:3,3]
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def setup(s):
    j=J[s];S=np.array(j['S']);El=np.array(j['E']);sg=np.sign(S[0])
    armn=[i for i,x in enumerate(names) if x.endswith(s) and x[:3] in('hum','for','twa','twb','rad','han','thu') or x[:2] in('f2','f3','f4','f5') and x.endswith(s) or x.endswith('hum'+s) or x.endswith('fore'+s)]
    aw=(wt*np.isin(ji,armn)).sum(1); t=(P-S)@(El-S)/((El-S)@(El-S))
    msk=np.isin(ji,armn);wa=part(msk,0);wtor=part(~msk,0)
    # ระยะตามผิวจากแกนไหล่
    top=np.argmin(np.linalg.norm(P-(S+[sg*.03,.03,0]),axis=1)); G=sp.csr_matrix((np.r_[L,L],(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)); gd=dijkstra(G,indices=[top])[0]
    isarm=(aw>.5)
    # ความแข็งของการยึดกับ LBS: แขนใต้กลางต้นแขน และลำตัวไกลไหล่
    y=P[:,1]; lat=P[:,0]*sg
    keepA=ss(.24,.55,t)*ss(.4,.9,aw)
    far=np.maximum.reduce([ss(.135,.05,lat), ss(1.17,1.04,y), ss(1.35,1.42,y)*ss(.105,.065,lat)])*(1-ss(.1,.5,aw))
    soft=np.maximum(.06*ss(.6,.95,aw)*ss(-.02,.03,(P-S)@np.array([sg*.8,.45,0])), CT*ss(.35,.05,aw)*ss(1.32,1.2,y)); c=np.maximum(keepA,far); reg=np.where((c<.999)&(lat>.02)&(y>.9)&(gd<.6))[0]
    # เก็บวงรอบ 1 ชั้นเป็นขอบตายตัว
    inr=np.zeros(n,bool);inr[reg]=1; ring=np.unique(E[inr[E[:,0]]^inr[E[:,1]]]);ring=ring[~inr[ring]]
    idx=np.r_[reg,ring];m=len(reg);loc=-np.ones(n,int);loc[idx]=np.arange(len(idx))
    f=F[(loc[F]>=0).all(1)&(inr[F]).any(1)]; f=loc[f];p=P[idx]
    I=[];JJ=[];Wt=[]
    for a,b,q in((0,1,2),(1,2,0),(2,0,1)):
        u=p[f[:,a]]-p[f[:,q]];v=p[f[:,b]]-p[f[:,q]];ct=np.clip((u*v).sum(1)/np.maximum(np.linalg.norm(np.cross(u,v),axis=1),1e-12),.05,5)/2
        I+=[f[:,a],f[:,b]];JJ+=[f[:,b],f[:,a]];Wt+=[ct,ct]
    K=sp.csr_matrix((np.concatenate(Wt),(np.concatenate(I),np.concatenate(JJ))),(len(idx),)*2)
    ta=ss(.35,.65,aw)[idx][:,None]
    return dict(wa=wa,wt=wtor,ta=ta,S=S,sg=sg,idx=idx,m=m,K=K,f=f,p=p,c=np.maximum(c,soft)[idx],aw=aw,t=t,gd=gd)
CT=.22
def target(R,M):
    t=R['ta'];T=skinw(M,R['wa'],R['idx'])*t+skinw(M,R['wt'],R['idx'])*(1-t);T[R['m']:]=lbs(M,R['idx'][R['m']:]);return T
def solver(R,kc=3.,beta=.0):
    K=R['K'];N=K.shape[0];m=R['m'];co=K.tocoo();R['i'],R['j'],R['w']=co.row,co.col,co.data
    Lp=sp.diags(np.asarray(K.sum(1)).ravel())-K; md=np.median(Lp.diagonal()); C=kc*md*R['c'][:m]**2; R['C']=C
    A=(Lp[:m,:m]+sp.diags(C)).tocsc(); R['lu']=splu(A);R['B']=Lp[:m,m:]
def solve(R,tar,X,it=20,smooth=.35):
    m=R['m'];i,j,w,p=R['i'],R['j'],R['w'],R['p'];N=len(p);X=X.copy();X[m:]=tar[m:];Q=None
    K=R['K'];nb=np.asarray(K.sum(1)).ravel()
    for _ in range(it):
        e0=p[i]-p[j];e1=X[i]-X[j];H=np.zeros((N,3,3));
        T=(w[:,None,None]*e0[:,:,None]*e1[:,None,:])
        for a in range(3):
            for b in range(3): H[:,a,b]=np.bincount(i,T[:,a,b],N)
        if Q is not None and smooth: # SR-ARAP: ให้การหมุนของจุดข้างเคียงใกล้กัน
            A=np.stack([K@Q[:,a,:] for a in range(3)],1); H+=smooth*R['ar']*A.transpose(0,2,1)
        U,s,Vt=np.linalg.svd(H);Q=np.einsum('nji,nkj->nik',Vt,U);dt=np.linalg.det(Q);Vt[dt<0,2]*=-1;Q=np.einsum('nji,nkj->nik',Vt,U)
        r=np.einsum('eij,ej->ei',.5*(Q[i]+Q[j]),e0)*w[:,None];b=np.stack([np.bincount(i,r[:,a],N) for a in range(3)],1)[:m]
        b+=R['C'][:,None]*tar[:m]-R['B']@X[m:]
        X[:m]=R['lu'].solve(b)
    return X
if __name__=='__main__':
    for s in'RL':
        R=setup(s);print(s,'verts',R['m'],'ring',len(R['idx'])-R['m'])
