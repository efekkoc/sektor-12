import sys,re,difflib,json,os,glob,soundfile as sf,numpy as np
from faster_whisper import WhisperModel
from scipy.signal import resample_poly
from ortak import oku
nr=lambda s:re.sub(r'[^a-zçğıöşü]','',s.lower().replace('i̇','i').replace('â','a').replace('î','i'))
J=json.load(open('metin.json'));w=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
S=json.load(open('denet.json')) if os.path.exists('denet.json') else {}
for v in sys.argv[1:]:
  P=[]
  for i,t in enumerate(J[v]):
    f=f'ham/{v}_{i}.wav';k=f'{v}_{i}'
    if not os.path.exists(f): continue
    m=os.path.getmtime(f)
    if k not in S or S[k][2]!=m:
      x,_=sf.read(f);s,_=w.transcribe(np.pad(resample_poly(x,2,3).astype(np.float32),(4000,4000)),language='tr',beam_size=2);h=' '.join(q.text for q in s);b=re.sub(r'\d+',lambda q:oku('a '+q[0])[2:],h);S[k]=[round(difflib.SequenceMatcher(None,nr(oku(t)),nr(b)).ratio(),3),h.strip(),m]
    P.append(S[k][0])
    if S[k][0]<.8: print('  ',k,S[k][0],'|',t[:70],'|',S[k][1][:70])
  print(v,len(P),'ort',round(float(np.mean(P)),3),flush=True);json.dump(S,open('denet.json','w'))
