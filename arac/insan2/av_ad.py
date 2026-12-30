GV=['Pelvis','Spine','Spine1','Spine2','Neck','Head','L Clavicle','L UpperArm','L Forearm','L Hand','R Clavicle','R UpperArm','R Forearm','R Hand']
for s in 'LR':
  for f in range(5):
    for k in ('','1','2'): GV.append(f'{s} Finger{f}{k}')
GV+=['L Thigh','L Calf','L Foot','L Toe0','R Thigh','R Calf','R Foot','R Toe0','LEye','REye','MJaw','LEyeBlinkTop','REyeBlinkTop','LEyeBlinkBottom','REyeBlinkBottom','LMouthCorner','RMouthCorner']
EB={'Spine':'Pelvis','Spine1':'Spine','Spine2':'Spine1','Neck':'Spine2','Head':'Neck'}
for s in 'LR':
  EB.update({s+' Clavicle':'Spine2',s+' UpperArm':s+' Clavicle',s+' Forearm':s+' UpperArm',s+' Hand':s+' Forearm',s+' Thigh':'Pelvis',s+' Calf':s+' Thigh',s+' Foot':s+' Calf',s+' Toe0':s+' Foot'})
  for f in range(5): EB.update({f'{s} Finger{f}':s+' Hand',f'{s} Finger{f}1':f'{s} Finger{f}',f'{s} Finger{f}2':f'{s} Finger{f}1'})
PAR=[-1]+[GV.index(EB.get(b,'Head')) for b in GV[1:]]
