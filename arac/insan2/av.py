# avatar -> npz (motor ekseni: x sol, y yukarı, z ön)
import bpy,sys,numpy as np,os
from mathutils import Matrix
C=Matrix(((1,0,0),(0,0,1),(0,-1,0)))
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
def esle(n):
  n=n.replace('Bip01 ','').replace('Bip02 ','')
  if n in GV: return n
  if n in('MBottomLip','MTongue','LMouthBottom','RMouthBottom'): return 'MJaw'
  if 'Footsteps' in n or n=='Bip01': return 'Pelvis'
  return 'Head'
if __name__=='__main__':
  for ad in sys.argv[sys.argv.index('--')+1:]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=f'av/{ad}/{ad}.fbx',use_anim=False)
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
    W=[]; ON=arm.data.bones[0].name.split(' ')[0]+' '
    for b in GV:
      bo=arm.data.bones.get(ON+b)
      if bo is None: print('YOK',ad,b); bo=arm.data.bones[ON+'Head' if GV.index(b)>51 else ON+'Pelvis']
      m=arm.matrix_world@bo.matrix_local; R=(C@m.to_3x3().normalized()); p=C@m.translation
      W.append([*[x for r in R for x in r],*p])
    V=[];N=[];U=[];MT=[];BI=[];BW=[];T=[];MA=[]
    for o in [o for o in bpy.data.objects if o.type=='MESH']:
      me=o.data; me.calc_loop_triangles(); mw=o.matrix_world; nm=mw.to_3x3().inverted().transposed()
      vg=[esle(g.name) for g in o.vertex_groups]; uv=me.uv_layers[0].data; mats=[m.name for m in me.materials]; ix={}
      wt=[]
      for v in me.vertices:
        d={}
        for g in v.groups: d[GV.index(vg[g.group])]=d.get(GV.index(vg[g.group]),0)+g.weight
        L=sorted(d.items(),key=lambda q:-q[1])[:4]; t=sum(w for _,w in L) or 1
        wt.append(([b for b,_ in L]+[0]*4)[:4]); BWv=[w/t for _,w in L]; wt[-1]=(wt[-1],(BWv+[0]*4)[:4])
      cn=[c.vector.copy() for c in me.corner_normals]
      for t in me.loop_triangles:
        for l in t.loops:
          vi=me.loops[l].vertex_index; n=(C@(nm@cn[l])).normalized(); u=uv[l].uv
          k=(vi,round(n.x,2),round(n.y,2),round(n.z,2),round(u.x,5),round(u.y,5),t.material_index)
          if k not in ix:
            ix[k]=len(V); V.append(C@(mw@me.vertices[vi].co)); N.append(n); U.append((u.x,1-u.y)); BI.append(wt[vi][0]); BW.append(wt[vi][1])
          T.append(ix[k])
        MT.append(mats[t.material_index])
    os.makedirs('np',exist_ok=True)
    np.savez(f'np/{ad}.npz',W=np.array(W),V=np.array(V),N=np.array(N),U=np.array(U),BI=np.array(BI),BW=np.array(BW),T=np.array(T).reshape(-1,3),MT=np.array(MT))
    U=np.array(U);print('AV',ad,len(V),len(T)//3,sorted(set(MT)),U.min(0).round(2),U.max(0).round(2),'boy',np.array(V)[:,1].max().round(2),np.array(V)[:,1].min().round(3))
