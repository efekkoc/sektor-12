import bpy,sys,numpy as np,os
sys.path.insert(0,os.getcwd())
from av import GV,PAR,C
from mathutils import Matrix,Quaternion
NB=52
for ad in sys.argv[sys.argv.index('--')+1:]:
  bpy.ops.wm.read_factory_settings(use_empty=True)
  bpy.ops.import_scene.fbx(filepath=f'an/{ad}.fbx')
  arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; sc=bpy.context.scene
  act=arm.animation_data.action; a,b=[int(round(x)) for x in act.frame_range]
  yur='walk' in ad or 'run' in ad; ad_=1 if yur else 2
  P=[];Q=[]
  for f in range(a,b+1,ad_):
    sc.frame_set(f); mw=arm.matrix_world; R=[];
    for i in range(NB):
      pb=arm.pose.bones['Bip01 '+GV[i]]; m=mw@pb.matrix; R.append((C@m.to_3x3().normalized()@Matrix.Identity(3)))
      if i==0: P.append(C@m.translation)
    # yön dışındaki her şey yerel; kök dünya
    q=[R[0].to_quaternion()]+[(R[PAR[i]].transposed()@R[i]).to_quaternion() for i in range(1,NB)]
    Q.append([[c.w,c.x,c.y,c.z] for c in q])
  P=np.array(P);Q=np.array(Q)
  np.savez(f'np/k_{ad}.npz',P=P,Q=Q,yur=yur,fps=30/ad_)
  d=np.abs((Q[0]*Q[-1]).sum(-1)).clip(0,1);print('KL',ad,len(P),'kay',(P[-1]-P[0]).round(2),'kapanis',np.degrees(2*np.arccos(d)).max().round(1),'hiz',(np.linalg.norm((P[-1]-P[0])[[0,2]])/((len(P)-1)/(30/ad_))).round(2),flush=True)
