import json,subprocess,os
from PIL import Image
d=json.load(open('agac.json'));T=[x for x in d['tree'] if x['type']=='blob' and x['path'].startswith('Assets/')]
B='https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/'
from urllib.parse import quote
def al(L):
  open('c.cfg','w').write(''.join(f'url = "{B+quote(p)}"\noutput = "{o}"\n' for p,o in L))
  subprocess.run(['curl','-sL','--retry','3','--compressed','--parallel','--parallel-max','10','-K','c.cfg'],check=True)
AN='''m_walk_neutral_01 m_walk_neutral_02 m_walk_neutral_03 m_walk_slow_01 m_walk_slow_02 m_walk_stroll_01 m_walk_bruised m_walk_drunk m_run_neutral_01 m_run_injured f_walk_neutral_01 f_walk_neutral_02 f_walk_neutral_03 f_walk_slow_01 f_walk_injured f_walk_stroll_01
m_idle_breathe_01 m_idle_breathe_02 m_idle_breathe_03 m_idle_neutral_01 m_idle_neutral_02 m_idle_nervous_01 m_idle_nervous_03 f_idle_breathe_01 f_idle_breathe_02 f_idle_breathe_03 f_idle_neutral_01 f_idle_neutral_02 f_idle_nervous_01 f_idle_nervous_03
m_gestic_talk_neutral_01 m_gestic_talk_neutral_02 m_gestic_talk_relaxed_01 m_gestic_talk_nervous_01 m_gestic_talk_sad_01 f_gestic_talk_neutral_01 f_gestic_talk_neutral_02 f_gestic_talk_relaxed_01 f_gestic_talk_nervous_01 f_gestic_talk_sad_01
m_idle_cough_01 m_idle_look_around_01 m_idle_look_around_03 m_idle_scratch_head_01 m_idle_touch_face_01 m_idle_dust_01 m_idle_yawn_01 m_idle_roll_head_01 f_idle_cough_01 f_idle_look_around_01 f_idle_look_around_03 f_idle_scratch_head_01 f_idle_touch_face_01 f_idle_dust_01 f_idle_yawn_01 f_idle_touch_hair_01
m_knock_door f_knock_door m_gestic_listen_accept_01 f_gestic_listen_accept_01 m_gestic_shrug_01 f_gestic_shrug_01 m_wave_01 m_gestic_presentation_left_01 m_gestic_presentation_right_01 m_gestic_talk_left_01 m_gestic_talk_right_01 m_moderate_01 m_idle_drunk_01'''.split()
L=[(x['path'],'an/'+x['path'].split('/')[-1].replace('.max.fbx','.fbx')) for x in T if x['path'].split('/')[-1].replace('.max.fbx','') in AN]
print(len(AN),len(L)); al(L)
AV='''Business_Male_02 Business_Male_03 Business_Male_04 Business_Male_07 Male_Adult_02 Male_Adult_03 Male_Adult_04 Male_Adult_05 Male_Adult_06 Male_Adult_07 Male_Adult_08 Male_Adult_09 Male_Adult_11 Male_Adult_12 Male_Adult_13 Male_Adult_14 Male_Adult_17 Male_Adult_20 Delivery_Male_01 Gardener_Male_01 Wood_Male_01 Construction_Male_05 Medical_Male_01 Medical_Male_03 Military_Male_02 Military_Male_05 Security_Male_01 Sports_Male_01
Business_Female_01 Business_Female_02 Business_Female_03 Female_Adult_02 Female_Adult_04 Female_Adult_06 Female_Adult_07 Female_Adult_09 Female_Adult_11 Female_Adult_14 Female_Adult_15 Medical_Female_01 Medical_Female_02 Female_Child_01 Female_Child_02 Male_Child_01'''.split()
AV.sort(key=lambda a:a not in('Gardener_Male_01','Male_Adult_05','Female_Adult_09','Male_Child_01','Sports_Male_01'))
for a in AV:
  if os.path.exists(f'av/{a}/tamam'): continue
  os.makedirs('av/'+a,exist_ok=True)
  L=[(x['path'],f"av/{a}/"+x['path'].split('/')[-1]) for x in T if f'/{a}/' in x['path'] and not x['path'].endswith('.png') and not x['path'].endswith('_facial.fbx')]
  al(L)
  for p,o in L:
    if o.endswith('.tga'):
      im=Image.open(o);print(a,os.path.basename(o),im.size,im.mode)
      if max(im.size)>1024: im=im.resize((im.width//2,im.height//2),Image.LANCZOS)
      im.save(o[:-3]+'png');os.remove(o)
  open(f'av/{a}/tamam','w').close();print('OK',a,flush=True)
