"""paket.py çıktısındaki m_<ad>.js ve .webp dokularını tek dosyada toplar.
Kullanım: python tekdosya.py <cik klasörü> <www/insan>"""
import base64,glob,json,os,sys
C,H=sys.argv[1:3]
for f in sorted(glob.glob(C+'/m_*.js')):
  ad=os.path.basename(f)[:-3];D={}
  for s in('','_n','_s'):
    w=f'{C}/{ad}{s}.webp'
    if os.path.exists(w): D[ad+s]=base64.b64encode(open(w,'rb').read()).decode()
  open(f'{H}/{ad}.js','w').write('Model.doku('+json.dumps(D,separators=(',',':'))+');'+open(f).read())
print(len(glob.glob(H+'/m_*.js')),'karakter')
