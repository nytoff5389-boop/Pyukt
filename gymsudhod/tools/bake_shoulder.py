# อบรูปผิวรอบไหล่ → shoulder.bin: BAKE_DIR=<โฟลเดอร์งาน> (1) bake_dirs.py เลือกทิศแขน (2) node bake_dump.mjs (3) python3 bake_shoulder.py ../shoulder.bin
import sys
from bake_arap import *
from multiprocessing import Pool
from scipy.spatial import cKDTree
Nr=np.array(d['nor']).reshape(-1,3);mu=np.array(d['mu']).reshape(-1,3);K=len(dirs);NC=14
def fnrm(X,f):
    a=np.cross(X[f[:,1]]-X[f[:,0]],X[f[:,2]]-X[f[:,0]]);return a/np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-12)
def hinge(f):
    e={};o=[]
    for t,r in enumerate(f):
        for a,b in((0,1),(1,2),(2,0)):
            k=(min(r[a],r[b]),max(r[a],r[b]))
            if k in e:o.append((e[k],t,*k))
            else:e[k]=t
    return np.array(o)
def relax(R,X,rounds=6,it=30,cut=28.):
    # คลี่รอยพับ: หาขอบที่หักเกินรูปพัก แล้วเกลี่ยเฉพาะบริเวณนั้นให้เป็นผิวโค้งต่อเนื่อง
    f,h,G=R['f'],R['h'],R['G'];m=R['m'];X=X.copy();ang=lambda X:np.degrees(np.arccos(np.clip((lambda n:(n[h[:,0]]*n[h[:,1]]).sum(1))(fnrm(X,f)),-1,1)))
    for _ in range(rounds):
        b=ang(X)-R['h0']>cut
        if b.sum()<3: break
        w=np.zeros(len(X));w[np.unique(f[np.unique(h[b][:,:2])])]=1
        g=w.copy()
        for _ in range(4): g=np.maximum(w,.5*g+.5*(G@g))
        g[m:]=0;g=np.clip(g*1.6,0,1)[:,None]*.6
        for _ in range(it): X+=g*(G@X-X)
    return X
def one(a):
    s,k=a;R=RS[s];X=R['p'].copy()
    for st in range(8): X=solve(R,target(R,MT[k,st]),X,it=10 if st<7 else 45)
    X=relax(R,X)
    base=lbs(MT[k,7]);Y=base.copy();rg=R['idx'][:R['m']];Y[rg]=X[:R['m']]
    a=np.einsum('vk,vkij->vij',wt[rg],MT[k,7][ji[rg]][...,:3,:3]);n0=np.einsum('vij,vj->vi',a,Nr[rg]);n0/=np.maximum(np.linalg.norm(n0,axis=1,keepdims=True),1e-9)
    n1=norms(Y)[rg]; n1*=np.sign((norms(P)[rg]*Nr[rg]).sum(1,keepdims=True)+1e-9)
    c=(n0*n1).sum(1,keepdims=True);h=np.sqrt(np.maximum((1+c)/2,.02));S=np.cross(n0,n1)/(2*h)
    return Y[rg]-base[rg],S
RS={s:setup(s) for s in'RL'}
for R in RS.values():
    R['ar']=np.median(L)**2;solver(R);R['h']=hinge(R['f']);n0=fnrm(R['p'],R['f']);R['h0']=np.degrees(np.arccos(np.clip((n0[R['h'][:,0]]*n0[R['h'][:,1]]).sum(1),-1,1)))
    A=(R['K']>0).astype(float);R['G']=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
if __name__=='__main__':
    with Pool(4) as p: out=p.map(one,[(s,k) for s in'RL' for k in range(K)],chunksize=4)
    th=np.arccos(np.clip(dirs@dirs.T,-1,1));SG=.5;Phi=np.exp(-(th/SG)**2);inv=np.linalg.inv(Phi+1e-3*np.eye(K))
    blob=[];hdr=dict(k=K,nc=NC,sg=SG,dirs=dirs.round(5).ravel().tolist(),sides=[]);allr=[]
    for q,s in enumerate('RL'):
        D=np.stack([np.concatenate([a,.06*b],1).ravel() for a,b in out[q*K:(q+1)*K]]) # K x 6m
        U,sv,Vt=np.linalg.svd(D,full_matrices=False);C=U[:,:NC]*sv[:NC];B=Vt[:NC]
        sc=np.abs(B.reshape(NC,-1,6)[...,:3]).max((1,2));sn=np.abs(B.reshape(NC,-1,6)[...,3:]).max((1,2))/.06;err=(C@B-D).reshape(K,-1,6)[...,:3];print(s,'max Δ',np.linalg.norm(D.reshape(K,-1,6)[...,:3],axis=2).max().round(3),'pca err rms/max mm',(1000*np.sqrt((err**2).sum(2).mean())).round(2),(1000*np.sqrt((err**2).sum(2)).max()).round(1))
        W1=inv@C # สัมประสิทธิ์ = phi(u) @ W1
        hdr['sides'].append(dict(m=RS[s]['m'],coef=W1.round(5).ravel().tolist(),sc=sc.round(7).tolist(),sn=sn.round(7).tolist()));B6=B.reshape(NC,-1,6);blob.append((np.round(B6[...,:3]/sc[:,None,None]*32767).astype('<i2'),np.round(B6[...,3:]/.06/sn[:,None,None]*127).astype('i1')));allr.append(RS[s]['idx'][:RS[s]['m']])
    rg=np.concatenate(allr);tr=cKDTree(P[rg]);dd,ii=tr.query(mu);w=ss(.06,.03,dd);ss_=(mu[:,0]*P[rg][ii][:,0]>0);keep=np.where((w>.02)&ss_)[0];print('muscle verts',len(keep),'region',len(rg))
    hdr['nm']=len(keep);hdr['nv']=[n,len(mu)];j=json.dumps(hdr,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    f=open(sys.argv[1],'wb');f.write(np.uint32([len(j)]).tobytes());f.write(j);f.write(rg.astype('<u4').tobytes());f.write(keep.astype('<u4').tobytes());f.write(ii[keep].astype('<u2').tobytes());f.write(np.round(w[keep]*255).astype('<u2').tobytes())
    for a,b in blob: f.write(a.tobytes())
    for a,b in blob: f.write(b.tobytes())
    f.close();import os;print(os.path.getsize(sys.argv[1]))
