import sys,re,difflib,json,os,glob,shutil,soundfile as sf,numpy as np
from faster_whisper import WhisperModel
from scipy.signal import resample_poly
from ortak import oku
nr=lambda s:re.sub(r'[^a-zçğıöşü]','',s.lower().replace('i̇','i').replace('â','a').replace('î','i'))
J=json.load(open('metin.json'));w=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
S={}
for f in('denet.json','denet_a.json','denet_b.json'):
  if os.path.exists(f): S.update(json.load(open(f)))
E={}
for f in sorted(glob.glob('aday/*.wav')):
  k,_=os.path.basename(f)[:-4].rsplit('_',1);v,i=k.rsplit('_',1);t=J[v][int(i)]
  x,_=sf.read(f);s,_=w.transcribe(np.pad(resample_poly(x,2,3).astype(np.float32),(4000,4000)),language='tr',beam_size=1);h=' '.join(q.text for q in s);b=re.sub(r'\d+',lambda q:oku('a '+q[0])[2:],h)
  p=difflib.SequenceMatcher(None,nr(oku(t)),nr(b)).ratio()
  if k not in E or p>E[k][0]: E[k]=(p,f,h.strip())
for k,(p,f,h) in E.items():
  o=S.get(k,[0])[0]
  if p>=max(.75,o+.02): shutil.copyfile(f,f'ham/{k}.wav');print('✓',k,o,'->',round(p,2),h)
  else: print('-',k,o,round(p,2),h)
