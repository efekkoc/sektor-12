import json,os,sys,subprocess,base64,soundfile as sf,numpy as np
from concurrent.futures import ThreadPoolExecutor
from ortak import SES
J=json.load(open('metin.json'));CIK=sys.argv[1];os.makedirs(CIK,exist_ok=True);os.makedirs('mp3',exist_ok=True)
def bir(a):
  v,i=a;w=f'ham/{v}_{i}.wav';o=f'mp3/{v}_{i}.mp3'
  if not os.path.exists(w): return None
  x,_=sf.read(w);p=SES[v][1];on=np.abs(x)>.02;rms=np.sqrt((x[on]**2).mean()) if on.any() else .05
  if not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime(w):
    g=min(.115/rms,.97*3/max(1e-3,np.abs(x).max()));n=len(x)/24000
    af=(f'asetrate={round(24000*p)},aresample=24000,' if p!=1 else '')+f'highpass=f=70,volume={g:.3f},alimiter=limit=0.85:attack=3:release=60:level=0,silenceremove=stop_periods=-1:stop_duration=0.34:stop_threshold=-34dB,afade=t=in:d=0.012,areverse,afade=t=in:d=0.05,areverse'
    subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-af',af,'-ac','1','-ar','24000','-c:a','libmp3lame','-b:a','32k','-write_xing','0','-id3v2_version','0',o],check=True)
  d=open(o,'rb').read();return [J[v][i],d,round(len(d)/4000,2)]
for v in (sys.argv[2:] or SES):
  with ThreadPoolExecutor(6) as p: R=[r for r in p.map(bir,[(v,i) for i in range(len(J[v]))]) if r]
  if not R: continue
  b=b'';L=[]
  for t,d,s in R: L.append([t,len(b),len(d),s]);b+=d
  open(f'{CIK}/{v}.js','w').write('Snd.veri('+json.dumps(v)+','+json.dumps(L,ensure_ascii=False,separators=(',',':'))+',"'+base64.b64encode(b).decode()+'");')
  print(v,len(R),'/',len(J[v]),len(b)//1024,'KB')
