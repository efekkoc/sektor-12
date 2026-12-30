# klipleri 26 sn'lik pencerelerde birleştirip tanır: toplu.py <çıktı.json> ses...
import sys,re,difflib,json,os,soundfile as sf,numpy as np
from faster_whisper import WhisperModel
from scipy.signal import resample_poly
from ortak import oku
nr=lambda s:re.sub(r'[^a-zçğıöşü]','',s.lower().replace('i̇','i').replace('â','a').replace('î','i'))
J=json.load(open('metin.json'));w=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4);S={}
def isle(G):
  a=np.concatenate([q[2] for q in G]);W=[x for s in w.transcribe(a,language='tr',beam_size=1,word_timestamps=True,condition_on_previous_text=False)[0] for x in s.words];t=0
  for k,m,x in G:
    e=t+len(x)/16000;h=' '.join(q.word.strip() for q in W if t<=(q.start+q.end)/2<e);t=e
    b=re.sub(r'\d+',lambda q:oku('a '+q[0])[2:],h);S[k]=[round(difflib.SequenceMatcher(None,nr(oku(m)),nr(b)).ratio(),3),h]
for v in sys.argv[2:]:
  G=[];u=0
  for i,m in enumerate(J[v]):
    x,_=sf.read(f'ham/{v}_{i}.wav');x=np.pad(resample_poly(x,2,3).astype(np.float32),(8000,8000));L=len(x)/16000
    if u+L>27: isle(G);G=[];u=0
    G.append((f'{v}_{i}',m,x));u+=L
  isle(G);P=[S[k][0] for k in S if k.startswith(v+'_')];print(v,len(P),'ort',round(float(np.mean(P)),3),'zayıf',sum(p<.7 for p in P),flush=True);json.dump(S,open(sys.argv[1],'w'),ensure_ascii=False)
