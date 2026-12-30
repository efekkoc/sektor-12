import json,os,sys,torch,soundfile as sf,numpy as np,time
from pocket_tts import TTSModel
from ortak import *
torch.set_num_threads(4);J=json.load(open('metin.json'));os.makedirs('ham',exist_ok=True)
m=TTSModel.load_model(config='m/yerel.yaml',temp=.3)
def kirp(a):
  e=np.convolve(np.abs(a),np.ones(480)/480,'same');i=np.where(e>.006)[0]
  return a[max(0,i[0]-900):i[-1]+1800] if len(i) else a[:0]
sira=sys.argv[1:] or list(SES)
for v in sira:
  st=m.get_state_for_audio_prompt(f'ref/{SES[v][0]}.wav',truncate=True);t0=time.time();top=0
  for i,t in enumerate(J[v]):
    f=f'ham/{v}_{i}.wav'
    if os.path.exists(f): continue
    P=[]
    for c in bol(oku(t)):
      if c[-1] not in '.!?': c=c.rstrip(',')+'.'
      n=len(c);en=None
      for d in range(4):
        a=kirp(m.generate_audio(st,c).numpy());s=len(a)/24000;puan=0 if .045*n+.05<=s<=.12*n+1 else min(abs(s-.045*n),abs(s-.12*n-1))+.01
        if en is None or puan<en[0]: en=(puan,a)
        if puan==0: break
      P+=[en[1],np.zeros(int(24000*(.34 if c[-1]!='?' else .42)))]
    a=np.concatenate(P[:-1]).astype(np.float32);top+=len(a)/24000;sf.write(f,a,24000)
  print(v,len(J[v]),round(top),'sn ses',round(time.time()-t0),'sn',flush=True)
print('BITTI',flush=True)
