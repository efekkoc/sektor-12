const fs=require('fs'),vm=require('vm'),P=process.argv[2]+'/';
const src=['iskelet.js','model.js','insan/klip.js','oynat.js'].map(f=>fs.readFileSync(P+f,'utf8').replace(/if \(typeof module[^\n]*|if\(typeof module[^\n]*/g,'')).join('\n');
const C={console,Math,atob,require:f=>require(P+f.replace('./','')),performance,Float32Array,Int16Array,Uint8Array,Uint16Array,Map,Promise,document:{createElement:()=>({}),head:{append(){}}},setTimeout};
vm.createContext(C);vm.runInContext(src+';this.M=Model;this.O=Oynat;this.I=Iskelet;this.K=Klipler',C);
const L=(process.argv[3]||'tahsin,e8,e12,derya,k6,elif,kemal,rifat').split(',');for(const m of L)vm.runInContext(fs.readFileSync(P+'insan/m_'+m+'.js','utf8'),C);
let s=5;Math.random=()=>{s=Math.imul(s^s>>>15,2246822519)+1|0;return((s>>>0)%1e6)/1e6};
const aci=a=>Math.atan2(Math.sin(a),Math.cos(a));
for(const m of L){const J=C.M.var(m).J,k=C.I.yap({tur:'e',p:{},art:{sex:/^k\d|der|elif/.test(m)?'k':'e'},x:0,z:0});k.B=1;k.tarif={};k.ifade=[0,0];
 let kay=[],diz=[],yer=[],zip=0,once=null,girT=0,N=0,ayY=[],kafa=[];const yolu=[[0,4],[3,5],[3,2],[0,0]];let h=0,bek=0;
 for(let f=0;f<60*22;f++){const g=yolu[h]||[k.x,k.z];let dx=g[0]-k.x,dz=g[1]-k.z,d=Math.hypot(dx,dz),hz=[0,0],yw=k.yaw;if(d<.15&&h<4){h++;bek=h===4?0:h===2?90:0;}else if(bek>0)bek--;else if(h<4){const v=Math.min(1.25,Math.sqrt(4.4*d)*.9+.05),don=Math.max(.25,Math.cos(Math.min(1.5,Math.abs(aci(Math.atan2(dx,dz)-k.yaw)))));hz=[dx/d*v*don,dz/d*v*don];yw=Math.atan2(dx,dz);}
  C.O.adim(k,1/60,{J,hiz:hz,yaw:yw,bak:h>=4?[0,1.6,6]:null,konus:h>=4&&f%600<300});const P=C.O.PW.map(p=>p.slice()),R=C.O.RW;
  if(once){for(let i=0;i<60;i++)zip=Math.max(zip,Math.hypot(P[i][0]-once[i][0],P[i][1]-once[i][1],P[i][2]-once[i][2]));
   for(const i of[0,1]){const t=47+i*4,a=P[t],b=once[t];if(k.ayak[i].k&&k.ayak[i].u<0&&a[1]<J.P0[t][1]+.02)kay.push(Math.hypot(a[0]-b[0],a[2]-b[2])*60);}}
  once=P;for(const i of[0,1]){const b=44+i*4;yer.push(Math.min(P[b+3][1]-J.P0[b+3][1],P[b+2][1]-J.P0[b+2][1]));const a=C.I.V.c(P[b+1],P[b]),c=C.I.V.c(P[b+2],P[b+1]),q=C.I.V.d(C.I.V.n(a),C.I.V.n(c));diz.push(Math.acos(Math.min(1,q))*57.3);const on=[Math.sin(k.yaw),0,Math.cos(k.yaw)],mid=C.I.V.l(P[b],P[b+2],.5),ko=C.I.V.d(C.I.V.c(P[b+1],mid),on);ayY.push(ko);
    const e=P[9+i*4],sp=P[2],g=mvt(R,P,e);if(g<.11)girT++;N++;}
 }
 kay.sort((a,b)=>a-b);diz.sort((a,b)=>a-b);yer.sort((a,b)=>a-b);ayY.sort((a,b)=>a-b);const q=(L,p)=>L[Math.min(L.length-1,L.length*p|0)].toFixed(3);
 console.log(m.padEnd(8),'kayma cm/s orta',(q(kay,.5)*100).toFixed(1),'%90',(q(kay,.9)*100).toFixed(1),'| diz açı en çok',q(diz,1),'ters diz en az',q(ayY,.002),'| tabana göre en alt',q(yer,0),'| tek karede en büyük atlama cm',(zip*100).toFixed(1),'| el gövdede %',(girT/N*100).toFixed(1));}
function mvt(R,P,e){// elin omurga eksenine uzaklığı
 const a=P[0],b=P[4],ab=b.map((v,i)=>v-a[i]),t=Math.max(0,Math.min(1,ab.reduce((s,v,i)=>s+v*(e[i]-a[i]),0)/ab.reduce((s,v)=>s+v*v,0)));return Math.hypot(...a.map((v,i)=>v+ab[i]*t-e[i]));}
