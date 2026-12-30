import numpy as np,base64,json,sys,os,glob
from PIL import Image,ImageFilter
from scipy import ndimage as nd
sys.path.insert(0,'.')
CIK=sys.argv[1]
A={ # anahtar: (kaynak, {ayar})
'tahsin':('Gardener_Male_01',dict(tahsin=1)),'sen':('Male_Adult_07',{}),'ikiz':('Male_Adult_11',{}),'elif':('Female_Child_01',dict(kirmizi=1)),'zeynep':('Female_Adult_09',{}),
'kemal':('Military_Male_05',dict(haki=1)),'asker2':('Military_Male_02',dict(haki=1)),'asker3':('Military_Male_03',dict(haki=1)),'selim':('Medical_Male_03',{}),'nermin':('Business_Female_02',{}),'postaci':('Security_Male_01',{}),
'derya':('Female_Adult_15',{}),'tolga':('Male_Adult_02',{}),'rifat':('Delivery_Male_01',{}),'mubeccel':('Female_Adult_06',dict(yas=1,koyu=1)),'adsiz':('Female_Adult_07',{}),
'yaratik':('Sports_Male_01',dict(canavar=1)),
'e1':('Business_Male_02',{}),'e2':('Business_Male_03',{}),'e3':('Business_Male_04',{}),'e4':('Business_Male_07',{}),'e5':('Male_Adult_03',{}),'e6':('Male_Adult_04',{}),'e7':('Male_Adult_06',{}),'e8':('Male_Adult_08',{}),'e9':('Male_Adult_09',{}),'e10':('Male_Adult_12',{}),'e11':('Male_Adult_13',{}),'e12':('Male_Adult_14',{}),'e13':('Male_Adult_17',{}),'e14':('Male_Adult_20',{}),'e15':('Wood_Male_01',{}),'e16':('Medical_Male_01',{}),
'k1':('Business_Female_01',{}),'k2':('Business_Female_03',{}),'k3':('Female_Adult_02',{}),'k4':('Female_Adult_04',{}),'k5':('Female_Adult_11',{}),'k6':('Female_Adult_14',{}),'k7':('Medical_Female_01',{}),'k8':('Medical_Female_02',{}),'k9':('Business_Female_03',dict(yas=1)),'k10':('Female_Adult_02',dict(yas=1)),'oglan':('Male_Child_01',{})}
from av_ad import GV,PAR
lum=lambda a:a@np.array([.3,.59,.11])
def oku(d,son,mod='RGB'):
  f=glob.glob(f'{d}/*{son}'); f=[x for x in f if 'glasses' not in x and 'helmet' not in x]
  return np.asarray(Image.open(f[0]).convert(mod)).astype(np.float32)/255 if f else None
def lab(a):
  M=np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]]);x=(np.power(a,2.2)@M.T)/np.array([.95,1,1.09]);x=np.cbrt(x+1e-6);return np.stack([116*x[...,1]-16,500*(x[...,0]-x[...,1]),200*(x[...,1]-x[...,2])],-1)
def gurul(n,s,sd):
  r=np.random.RandomState(sd);return sum(nd.zoom(r.rand(k+3,k+3),n/(k+1)+.01,order=3)[:n,:n]*w for k,w in((s,.5),(s*3,.3),(s*9,.2)))
def yap(key):
  kay,o=A[key];d='av/'+kay
  if not os.path.exists(d+'/tamam') or not os.path.exists(f'np/{kay}.npz'): return key+' YOK'
  Z=np.load(f'np/{kay}.npz');W=Z['W'];V=Z['V'].copy();N=Z['N'];U=Z['U'];BI=Z['BI'];BW=Z['BW'];T=Z['T'];MT=np.array([m.split('_')[-1] for m in Z['MT']])
  K=oku(d,'_head_color*.png');B=oku(d,'_body_color*.png');Kn=oku(d,'_head_normal.png');Bn=oku(d,'_body_normal.png');S=oku(d,'_opacity_color.png','RGBA')
  if K is None or B is None: return key+' EKSIK '+' '.join(os.listdir(d))
  n=K.shape[0]
  # ten maskesi: yanaktaki renge yakınlık
  LK=lab(K);p=LK[int(n*.42):int(n*.46),int(n*.42):int(n*.58)].reshape(-1,3);m0=np.median(p,0)
  def tm(L,g=1): D=(L-m0)/np.array([34,9,11])/g; return np.exp(-(D**2).sum(-1)*.7)
  mk=nd.gaussian_filter(tm(LK,1.25),2);mb=nd.gaussian_filter(tm(lab(B)),2)
  mk=np.clip((mk-.25)*2.2,0,1);mb=np.clip((mb-.3)*2.4,0,1)
  Y,X=np.mgrid[0:n,0:n]/n; ic=((Y>.6)&(X<.195))|((Y>.84)&(X<.36)); dud=np.exp(-((Y-.42)/.045)**2-((X-.5)/.09)**2)+sum(np.exp(-((Y-.285)/.035)**2-((X-c)/.05)**2) for c in(.42,.58)); mk=np.maximum(mk,np.clip(dud*2.2,0,1)*(key!='rifat' or 1)); mk=np.where(ic,0,mk)
  gri=lum(B)[...,None]
  from PIL import ImageDraw
  eb=BI[np.arange(len(V)),BW.argmax(1)];el=(eb==9)|(eb==13)|((eb>=14)&(eb<44));HI=Image.new('L',(n,n));dr=ImageDraw.Draw(HI)
  for t in T[(MT=='body')&el[T].all(1)]: dr.polygon([tuple(q) for q in (np.clip(U[t],0,1)*n)],fill=255,outline=255)
  Hm=nd.binary_dilation(np.asarray(HI)>0,iterations=2)
  if Hm.any() and np.median(mb[Hm])>.4: mb=np.maximum(mb,nd.gaussian_filter(Hm.astype(float),1.2)*(nd.gaussian_filter(gri[...,0],1)>.12))
  if o.get('tahsin'):
    hs=B.max(-1)-B.min(-1);sari=nd.gaussian_filter(((B[...,2]<B[...,0]*.6)&(B[...,0]>.45)).astype(float),2)[...,None]
    kose=((Y>.79)&((X<.245)|(X>.755)))[...,None]
    elg=np.clip((gri/np.median(gri[kose[...,0]]))**.55,.6,1.3)*np.array([.70,.50,.40]);B=np.where(kose,elg,B);B=B*(1-sari)+gri*np.array([.30,.21,.14])*sari
    l=lum(K);sac=np.clip(1-mk*1.4,0,1)*np.clip((.36-Y)/.06,0,1)*(~ic);kg=np.clip(l*1.1+.36+.05*np.random.RandomState(2).randn(n,n),0,1)[...,None]*np.array([1,.98,.95]);K=K*(1-sac[...,None])+kg*sac[...,None]
    if S is not None: l=lum(S[...,:3])[...,None];S[...,:3]=np.clip(l*1.9+.13,0,1)*np.array([1,.98,.95])
    B=np.where(kose|(sari>.1),B,gri*np.array([1.62,1.62,1.05])*1.02+.012);mb=kose[...,0]*1.
  if key=='rifat': g_=(gri/np.median(gri[Hm]))**.7;B=np.where(Hm[...,None],np.clip(g_,.5,1.4)*np.array([.66,.47,.37]),B);mb=np.maximum(mb,Hm)
  if o.get('haki'): B=np.where(mb[...,None]>.5,B,np.clip(gri*np.array([.62,.60,.38]),0,1)); sp=((Y>.5)&(mk<.5)&~ic)[...,None]; K=np.where(sp,lum(K)[...,None]*np.array([.62,.60,.38]),K)
  if o.get('kirmizi'):
    mor=nd.binary_dilation((B[...,2]-B[...,1]>.1)&(B[...,0]-B[...,1]>.1),iterations=3)&(Y>.3);mb=np.where(mor,0.,mb);B=np.where(mor[...,None],gri*np.array([1.,.1,.1])+np.array([.25,0,0]),B)
    f=np.clip((mb-.2)*3,0,1)[...,None];ust=(Y<.62)&((B.max(-1)-B.min(-1)>.22)|(B.min(-1)>.62)|mor); u=nd.gaussian_filter(ust.astype(float),1.5)[...,None]*(1-f); B=B*(1-u)+np.clip(gri/np.maximum(.02,nd.gaussian_filter(gri[...,0],22)[...,None]),.55,1.35)*np.array([.50,.075,.07])*u
  if o.get('koyu'): B=np.where(mb[...,None]>.6,B,gri*np.array([.55,.42,.46])); 
  if o.get('yas'):
    l=lum(K);f=mk[...,None];g=np.clip(l*1.25+.22,0,1)[...,None]*np.array([1,.98,.94])
    if not o.get('koyu'): K=np.where(ic[...,None],K,K*f+g*(1-f))
    else:
      ort=K*f+(lum(K)[...,None]*np.array([.50,.36,.42]))*(1-f);K=np.where(ic[...,None],K,ort)
    if S is not None and not o.get('koyu'): S[...,:3]=np.clip(lum(S[...,:3])*1.35+.2,0,1)[...,None]*np.array([1,.98,.94])
    # kırışık: ince ayrıntı ve normalin kıvrımları
    l=lum(K);ince=l-nd.gaussian_filter(l,5);div=nd.gaussian_filter(nd.sobel(Kn[...,0],1)+nd.sobel(Kn[...,1],0),1.2);wr=np.random.RandomState(4)
    yat=nd.gaussian_filter(wr.randn(n,n),(1.3,26));yat/=yat.std();al=np.exp(-((Y-.215)/.035)**2-((X-.5)/.14)**2);goz=sum(np.exp(-((Y-.285)/.03)**2-((X-c)/.03)**2) for c in(.365,.635));agz=np.exp(-((Y-.41)/.05)**2-((X-.5)/.12)**2);dik=nd.gaussian_filter(wr.randn(n,n),(16,1.4));dik/=dik.std()
    kir=np.minimum(0,yat+.3)*(al*.07+goz*.075)+np.minimum(0,dik+.4)*agz*.04
    K=np.clip(K+(ince[...,None]*.35+kir[...,None]*.75-.035*np.clip(np.abs(div),0,1)[...,None])*f,0,1)
    K=np.clip(K*(1-f)+f*(K*np.array([.95,.90,.85])),0,1)
  if o.get('canavar'):
    def olu(a,m,sd):
      l=lum(a)[...,None];g=gurul(a.shape[0],7,sd)[...,None];q=nd.gaussian_filter(np.random.RandomState(sd).randn(*a.shape[:2]),7);q/=q.std();dm=np.exp(-(q/.13)**2)[...,None]
      r=l*np.array([.93,.94,.88])*(.62+.6*g);r=r*(1-dm*.38)+np.array([.10,.09,.15])*dm*.22; return np.clip(r,0,1)
    K=np.where(ic[...,None],K*np.array([.55,.35,.33]),olu(K,mk,3));tr=(mb<.3);B2=olu(B,mb,5);trs=nd.gaussian_filter(nd.binary_closing(tr,iterations=2).astype(float),1.5)[...,None]*(1-0);B=B2*(1-trs)+gri*np.array([.12,.11,.10])*trs
    mk=np.where(ic,0,1.);mb=1-trs[...,0]
  else: # kıyafet: soluk, kirli, birbirine yakın tonlar
    f=mb[...,None];g=lum(B)[...,None];C=g+(B-g)*(.62 if key!='elif' else .9);C=np.where(C>.6,.6+(C-.6)*.45,C);kr=gurul(n,6,len(key)*7+ord(key[-1]))[...,None];C*=.70+.42*kr;C=C*(1-.0)+np.array([.012,.010,.006]);B=B*f+C*(1-f)
    f=mk[...,None];g=lum(K)[...,None];K=np.clip(g+(K-g)*(.86),0,1)*(1-.0)
  # yaratık: uzuvlar uzar
  if o.get('canavar'):
    ol={b:1. for b in GV}
    for s in 'LR': ol.update({s+' UpperArm':1.2,s+' Forearm':1.38,s+' Thigh':1.1,s+' Calf':1.12})
    ol['Neck']=1.7;kal={s+' '+b:q for s in 'LR' for b,q in(('UpperArm',.8),('Forearm',.74),('Thigh',.80),('Calf',.78))};kal.update({'Spine1':.86,'Spine2':.9,'Spine':.84,'Pelvis':.86,'Neck':.8})
    for s in 'LR':
      for q in range(5):
        for z in('','1','2'): ol[f'{s} Finger{q}{z}']=1.45;kal[f'{s} Finger{q}{z}']=.85
    R=W[:,:9].reshape(-1,3,3);P=W[:,9:];P2=P.copy();cok={}
    for i,b in enumerate(GV):
      j=PAR[i]
      if j<0: continue
      loc=R[j].T@(P[i]-P[j]); q=ol.get(GV[j],1.)
      if GV[i] in('L Clavicle','R Clavicle','L Thigh','R Thigh') or i>51 or 'Finger' in b and b[-1]!='1' and b[-1]!='2' or j==0 : q=1. if not('Finger' in b) else 1.
      if 'Finger' in b and len(b)>9: q=ol[GV[j]]
      if b in('L Forearm','R Forearm','L Hand','R Hand','L Calf','R Calf','L Foot','R Foot','Head'): q=ol[GV[j]]
      loc=loc*np.array([q,1,1]); P2[i]=P2[j]+R[j]@loc
    X2=np.zeros_like(V)
    for k in range(4):
      b=BI[:,k];w=BW[:,k][:,None];l=np.einsum('nij,ni->nj',R[b],V-P[b]);sx=np.array([ol.get(GV[i],1.) if i<52 else 1. for i in b]);sy=np.array([kal.get(GV[i],1.) for i in b]);l=l*np.stack([sx,sy,sy],1);X2+=w*(P2[b]+np.einsum('nij,nj->ni',R[b],l))
    V=X2;W=W.copy();W[:,9:]=P2;dy=V[:,1].min();V[:,1]-=dy;W[:,10]-=dy
  # köşeler
  nv=len(V);sl=np.zeros(nv,int);tb=np.zeros(nv,int) # 0 gövde 1 baş 2 saç
  tip={'body':0,'head':1,'opacity':2}
  tut=np.array([m in tip for m in MT]);T=T[tut];MT=MT[tut];tt=np.array([tip[m] for m in MT])
  for k in(0,1,2): tb[np.unique(T[tt==k])]=k
  goz=[GV.index('LEye'),GV.index('REye')];enb=BI[np.arange(nv),BW.argmax(1)]
  sl[(tb==1)&np.isin(enb,goz)&(BW.max(1)>.6)]=1
  ui=np.clip((U*n).astype(int),0,n-1);sl[(tb==1)&(sl==0)&(U[:,1]>.6)&(U[:,0]<.2)]=2
  sl[(tb==0)&(mb[ui[:,1],ui[:,0]]>.45)]=3; sl[(tb==1)&(sl==0)]=3
  buf=np.zeros(nv,dtype=[('p','<f4',3),('n','i1',4),('u','<i2',2),('b','u1',4),('w','u1',4),('k','i1',8)])
  U2=U.copy();U2=np.clip(U2,0,1);U2[tb==1,0]=U2[tb==1,0]*.5;U2[tb==0,0]=.5+U2[tb==0,0]*.5
  buf['p']=V;buf['n'][:,:3]=np.round(N*127);buf['n'][:,3]=sl;buf['u']=np.round(U2*16384);buf['b']=BI
  w=np.round(BW*255).astype(int);w[:,0]+=255-w.sum(1);buf['w']=w
  gr=[];I=[]
  for k in(0,1,2):
    t=T[tt==k].ravel();gr.append([sum(map(len,I)),len(t)]);I.append(t)
  I=np.concatenate(I).astype('<u2');b=buf.tobytes()+I.tobytes()
  open(f'{CIK}/m_{key}.js','w').write('Model.veri('+json.dumps(key)+','+json.dumps(dict(nv=nv,g=gr,W=[[round(float(x),5) for x in r] for r in W]),separators=(',',':'))+',"'+base64.b64encode(b).decode()+'");')
  im=lambda a:Image.fromarray((np.clip(a,0,1)*255).round().astype(np.uint8))
  im(np.concatenate([K,B],1)).save(f'{CIK}/m_{key}.webp',quality=84,method=5)
  Kn=Kn.copy();Bn=Bn.copy();Kn[...,2]=mk;Bn[...,2]=mb
  im(np.concatenate([Kn,Bn],1)).resize((1024,512),Image.LANCZOS).save(f'{CIK}/m_{key}_n.webp',quality=84,method=5)
  if S is not None and gr[2][1]:
    g=lum(S[...,:3])[...,None];S[...,:3]=g+(S[...,:3]-g)*.85;ix=nd.distance_transform_edt(S[...,3]<.35,return_distances=False,return_indices=True);S[...,:3]=S[...,:3][ix[0],ix[1]];im(S).resize((1024,1024) if 0 else (768,768),Image.LANCZOS).save(f'{CIK}/m_{key}_s.webp',quality=80,method=5,exact=True)
  return key+f' {nv} {sum(os.path.getsize(f)for f in glob.glob(f"{CIK}/m_{key}[._]*"))//1024}KB'
if __name__=='__main__':
  from multiprocessing import Pool
  L=sys.argv[2:] or list(A)
  with Pool(5) as p:
    for r in p.imap_unordered(yap,L): print(r,flush=True)
