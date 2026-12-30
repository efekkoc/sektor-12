# kullanım: aday_uret.py <deneme> anahtar... ; zayıf klipler için yeni denemeler
import sys
A=sys.argv[:];sys.argv=A[:1]
exec(open('uret.py').read().split("sira=")[0])
N=int(A[1]);G={}
for k in A[2:]: v,i=k.rsplit('_',1);G.setdefault(v,[]).append(int(i))
for v,L in G.items():
  st=m.get_state_for_audio_prompt(f'ref/{SES[v][0]}.wav',truncate=True)
  for i in L:
    c=oku(J[v][i]).rstrip(' ,.');c=c[0].upper()+c[1:]+'.'
    for d in range(N):
      a=kirp(m.generate_audio(st,c).numpy()).astype(np.float32)
      if len(a)>4000 and len(a)/24000<.12*len(c)+1.2: sf.write(f'aday/{v}_{i}_{d}.wav',a,24000)
  print(v,len(L),flush=True)
