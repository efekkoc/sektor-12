import re
SES={ # ses: (örnek, perde çarpanı)
'tahsin':('bill_boerst',.93),'sen':('p245_023_enhanced',1),'ikiz':('p241_023_enhanced',1.03),'kemal':('p226_023_enhanced',1.04),'selim':('stuart_bell',.96),'postaci':('peter_yearsley',.95),'tolga':('p232_023_enhanced',1),'rifat':('p246_023_enhanced',.94),
'nermin':('caro_davy',1),'zeynep':('p229_023_enhanced',1),'derya':('p225_023_enhanced',1.03),'adsiz':('p276_023_enhanced',.92),'mubeccel':('p262_023_enhanced',.92),'elif':('p261_023_enhanced',1.16),'t102':('p237_023_enhanced',.9),
'e1':('p260_023_enhanced',1),'e2':('p247_023_enhanced',.97),'eo':('p254_023_enhanced',.95),'k1':('p228_023_enhanced',.97),'k2':('p267_023_enhanced',1),'ko':('p264_023_enhanced',.88)}
S1=['','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz'];S2=['','on','yirmi','otuz','kırk','elli','altmış','yetmiş','seksen','doksan']
def say(n):
  if n==0: return 'sıfır'
  o=[]
  if n>=1000: o+=[S1[n//1000] if n//1000>1 else '','bin'];n%=1000
  if n>=100: o+=[S1[n//100] if n//100>1 else '','yüz'];n%=100
  return ' '.join(x for x in o+[S2[n//10],S1[n%10]] if x)
def oku(t):
  t=t.replace("102'ye",'yüz ikiye').replace('Sektör-12','Sektör on iki').replace('Şahin-1','Şahin bir')
  t=re.sub(r'\bS-(\d+)',lambda m:'Se '+say(int(m[1])),t);t=re.sub(r'\b(\d+)\b',lambda m:say(int(m[1])),t)
  t=t.replace("'",'').replace('’','')
  return t[0].upper().replace('I','I') + t[1:] if t[0]!='i' else 'İ'+t[1:]
def bol(t):
  L=[x.strip() for x in re.findall(r'[^.!?]+(?:\.\.\.|[.!?])*',t) if x.strip(' .,')];o=[]
  for x in L:
    if o and (len(x)<9 or len(o[-1])<9): o[-1]+=' '+x
    else: o.append(x)
  return o
