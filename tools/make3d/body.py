import numpy as np,mujoco,trimesh,json,fast_simplification as fs
from flygym.compose import NeuroMechFly,KinematicPosePreset,ActuatorType
from flygym.anatomy import Skeleton,AxisOrder,JointPreset,ActuatedDOFPreset
from flygym_demo.spotlight_data import MotionSnippet
fly=NeuroMechFly();sk=Skeleton(axis_order=AxisOrder.YAW_PITCH_ROLL,joint_preset=JointPreset.LEGS_ONLY);fly.add_joints(sk,neutral_pose=KinematicPosePreset.NEUTRAL)
dofs=fly.skeleton.get_actuated_dofs_from_preset(ActuatedDOFPreset.LEGS_ACTIVE_ONLY);fly.add_actuators(dofs,actuator_type=ActuatorType.POSITION,kp=150,neutral_input=KinematicPosePreset.NEUTRAL);fly.colorize()
spec=getattr(fly,'mjcf_root',None) or getattr(fly,'spec',None);print(type(spec),[a for a in dir(fly) if not a.startswith('__')][:60])
m,_=fly.compile() if hasattr(fly,'compile') else (spec.compile(),0);d=mujoco.MjData(m)
print('몸',m.nbody,'관절',m.njnt,'q',m.nq,'메시',m.nmesh,m.ngeom)
order=fly.get_actuated_jointdofs_order(ActuatorType.POSITION);FPS=82.5
A=MotionSnippet().get_joint_angles(1/FPS,order);print(A.shape)
adr=[m.jnt_qposadr[m.actuator_trnid[i,0]] for i in range(m.nu)][:len(order)]
mujoco.mj_resetData(m,d)
if m.nkey:mujoco.mj_resetDataKeyframe(m,d,0)
bn=[mujoco.mj_id2name(m,1,i) for i in range(m.nbody)];print(bn)
def frame(q):
    d.qpos[adr]=q;mujoco.mj_kinematics(m,d);return d.xpos.copy(),d.xmat.reshape(-1,3,3).copy()
PP=[];RR=[]
for q in A:p,r=frame(q);PP.append(p);RR.append(r)
PP=np.array(PP);RR=np.array(RR);th=next(i for i,b in enumerate(bn) if b and b.endswith('c_thorax'));R0=RR[:,th];P0=PP[:,th]
PP=np.einsum('tji,tbj->tbi',R0,PP-P0[:,None]);RR=np.einsum('tji,tbjk->tbik',R0,RR)
G=[]
for g in range(m.ngeom):
    me=m.geom_dataid[g]
    if me<0:continue
    va,vn,fa,fn=m.mesh_vertadr[me],m.mesh_vertnum[me],m.mesh_faceadr[me],m.mesh_facenum[me];V=m.mesh_vert[va:va+vn].copy();F=m.mesh_face[fa:fa+fn].copy()
    Rg=np.zeros(9);mujoco.mju_quat2Mat(Rg,m.geom_quat[g]);V=V@Rg.reshape(3,3).T+m.geom_pos[g];rgba=m.geom_rgba[g];mat=m.geom_matid[g];col=m.mat_rgba[mat] if mat>=0 else rgba
    G.append((m.geom_bodyid[g],V,F,col,bn[m.geom_bodyid[g]]))
print(len(G),sum(len(g[2]) for g in G));np.savez('body.npz',PP=PP,RR=RR,A=A);import pickle;pickle.dump((bn,G),open('geo.pkl','wb'))
print({g[4]:[round(float(c),2) for c in g[3]] for g in G if g[4][-6:] not in('tarsus',)})
