import numpy as np,json,base64,sys
from av_ad import GV,PAR
# saklanan kemikler: parmak uçları ikinci boğumu izler
SK=[i for i,b in enumerate(GV[:52]) if not('Finger' in b and b[-2:] in('02','12','22','32','42'))]
G={'yur':'m_walk_neutral_01 m_walk_neutral_02 m_walk_neutral_03 m_walk_slow_01 m_walk_stroll_01 m_walk_bruised m_walk_drunk m_run_injured f_walk_neutral_01 f_walk_neutral_02 f_walk_neutral_03 f_walk_slow_01 f_walk_injured',
'bek':'m_idle_breathe_02 m_idle_breathe_03 m_idle_neutral_01 m_idle_neutral_02 m_idle_nervous_03 f_idle_breathe_02 f_idle_breathe_03 f_idle_neutral_01 f_idle_neutral_02 f_idle_nervous_03 m_idle_drunk_01',
'kon':'m_gestic_talk_neutral_01 m_gestic_talk_neutral_02 m_gestic_talk_relaxed_01 m_gestic_talk_nervous_01 m_gestic_presentation_left_01 m_gestic_presentation_right_01 f_gestic_talk_neutral_01 f_gestic_talk_neutral_02 f_gestic_talk_relaxed_01 f_gestic_talk_nervous_01 f_gestic_talk_sad_01',
'jst':'m_idle_cough_01 m_idle_look_around_01 m_idle_scratch_head_01 m_idle_touch_face_01 m_idle_dust_01 m_idle_yawn_01 m_gestic_listen_accept_01 m_gestic_shrug_01 m_wave_01 f_idle_cough_01 f_idle_look_around_01 f_idle_scratch_head_01 f_idle_touch_face_01 f_idle_dust_01 f_idle_touch_hair_01 f_gestic_listen_accept_01 f_gestic_shrug_01'}
def mat(q):
  w,x,y,z=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def fk(Q,P,W):
  R0=W[:,:9].reshape(-1,3,3);T=W[:,9:];n=len(Q);RR=np.zeros((n,52,3,3));PP=np.zeros((n,52,3))
  for f in range(n):
    for i in range(52):
      m=mat(Q[f,i])
      if i==0: RR[f,0]=m;PP[f,0]=P[f]
      else: j=PAR[i];RR[f,i]=RR[f,j]@m;PP[f,i]=PP[f,j]+RR[f,j]@(R0[j].T@(T[i]-T[j]))
  return RR,PP
if __name__=='__main__':
  Wm={'m':np.load('np/Male_Adult_08.npz')['W'],'f':np.load('np/Female_Adult_09.npz')['W']}
  buf=[];ofs=0;M={}
  Lx=GV.index('L Thigh')
  for tur,L in G.items():
    for ad in L.split():
      Z=np.load(f'np/k_{ad}.npz');P=Z['P'].copy();Q=Z['Q'].copy();yur=tur=='yur';fps=float(Z['fps']);W=Wm[ad[0]]
      if ad=='m_idle_drunk_01': P=P[:420];Q=Q[:420]
      n=len(P);R0=W[:,:9].reshape(-1,3,3)
      # yön: yürüyüşte gidiş yönü z; duruşta leğenin ortalama yönü
      if yur: d=P[-1]-P[0];yaw=np.arctan2(d[0],d[2]);hiz=np.hypot(d[0],d[2])/((n-1)/fps);lin=np.linspace(0,1,n)[:,None]*d*np.array([1,0,1]);P=P-lin
      else:
        F=np.array([mat(q[0])@R0[0].T@np.array([0,0,1.]) for q in Q]);m=F.mean(0);yaw=0;hiz=0
      if abs(yaw)>.02:
        c,s=np.cos(-yaw),np.sin(-yaw);Y=np.array([[c,0,s],[0,1,0],[-s,0,c]]);P=P@Y.T;qy=np.array([np.cos(-yaw/2),0,np.sin(-yaw/2),0])
        a=Q[:,0].copy();w,x,y,z=qy;Q[:,0]=np.stack([w*a[:,0]-y*a[:,2],w*a[:,1]+y*a[:,3],w*a[:,2]+y*a[:,0],w*a[:,3]-y*a[:,1]],1)
      P[:,[0,2]]-=P[:,[0,2]].mean(0) if yur else P[0,[0,2]]
      RR,PP=fk(Q,P,W);an=[GV.index(s+' Foot') for s in 'LR'];to=[GV.index(s+' Toe0') for s in 'LR']
      am=PP[:,an,1].min();tm=PP[:,to,1].min(0);temas=''
      if yur:
        for s in(0,1): temas+=''.join('1' if PP[f,to[s],1]<tm[s]+.022 or PP[f,an[s],1]<PP[:,an[s],1].min()+.012 else '0' for f in range(n))+('|' if s==0 else '')
      Q2=Q[:,SK];Q2=np.where(Q2[...,:1]<0,-Q2,Q2);D=np.concatenate([np.round(P*8192).reshape(n,3),np.round(Q2[...,1:]*32767).reshape(n,-1)],1).astype('<i2')
      M[ad]=dict(t=tur,o=ofs,n=n,f=fps,h=round(float(hiz),3),a=round(float(am),4),c=temas);buf.append(D.tobytes());ofs+=D.size
      top=PP[:,GV.index('Head')]-PP[:,0]; print(ad,n,'yon',round(np.degrees(yaw)),'bilek',round(am,3),'bas-legen one',top[:,2].mean().round(3),'yan',top[:,0].mean().round(3),'temas' if yur else '',sum(c=='1' for c in temas)/max(1,2*n) if yur else '')
  b=b''.join(buf);leg=lambda W:float(np.linalg.norm(W[Lx,9:]-W[Lx+1,9:])+np.linalg.norm(W[Lx+1,9:]-W[Lx+2,9:]))
  open(sys.argv[1],'w').write('// Hareket kayıtları: Microsoft Rocketbox (MIT). Üretim: arac/insan2/klip.py\nconst Klipler='+json.dumps(dict(sk=SK,kan=3+3*len(SK),bacak={k:round(leg(W),4) for k,W in Wm.items()},k=M),separators=(',',':'))+';Klipler.b="'+base64.b64encode(b).decode()+'";\nif(typeof module!=="undefined")module.exports=Klipler;')
  print(len(b)//1024,'KB')
