/* Âncora de verdade: guincho na proa, corrente de elos e âncora que desce até o fundo, segura o barco e volta. Nada nasce dentro do passo. */
import{Obra,junta,inst}from"./base.js";
const cl=(v,a,b)=>v<a?a:v>b?b:v,su=t=>t*t*(3-2*t);
export const FUNDO_MAX=60;
export function ancora(C,L,M,F,mt,mun){
  const T=C.T,raiz=new T.Group,NE=C.leve?72:110,D=[];raiz.name="expAncora";
  const cz=[.58,.61,.65],es=[.40,.43,.47],o=new Obra;
  /* origem na argola de cima; haste, cepo e duas patas */
  o.tub("c",[[-.11,-.04,0],[-.09,.10,0],[.09,.10,0],[.11,-.04,0]],.028,5,cz);
  o.tub("c",[[0,.02,0],[0,-.5,0],[0,-1.02,0]],.062,7,cz);
  o.alm("c",0,-1.10,0,.98,.20,.24,.05,es);
  for(const s of[-1,1]){o.q("c",[s*.17,-1.12,.10],[s*.46,-1.12,.10],[s*.40,-.34,.30],[s*.33,-.30,.31],cz,3);o.q("c",[s*.46,-1.12,-.10],[s*.17,-1.12,-.10],[s*.33,-.30,.27],[s*.40,-.34,.26],cz,3);o.q("c",[s*.46,-1.12,.10],[s*.46,-1.12,-.10],[s*.40,-.34,.26],[s*.40,-.34,.30],es,3);o.q("c",[s*.17,-1.12,-.10],[s*.17,-1.12,.10],[s*.33,-.30,.31],[s*.33,-.30,.27],es,3)}
  const g=junta(C,o,[.55,.62]),k=new T.Mesh(g,mt);k.name="iateAncora";k.frustumCulled=false;raiz.add(k);D.push(g);
  /* elo de 1 m, encolhido no passo */
  const e=new Obra;{const P=[];for(let i=0;i<=10;i++){const a=i/10*Math.PI*2;P.push([Math.cos(a)*.30,0,Math.sin(a)*.58])}e.tub("c",P,.085,4,cz)}
  const ge=junta(C,e,[.55,.62]),kc=inst(C,ge,mt,NE,"iateCorrente");raiz.add(kc);D.push(ge,kc);
  const R={x:0,y:0,z:0},a={st:0,L:0,P:0,x:0,z:0,y:0,t:0,raiz,malhas:[k,kc],vira:0,rolo:0};
  const A=kc.instanceMatrix.array;
  /* escreve um elo entre dois pontos, com giro alternado de 90 graus */
  const elo=(i,x,y,z,dx,dy,dz,v)=>{const l=Math.hypot(dx,dy,dz)||1e-4,fx=dx/l,fy=dy/l,fz=dz/l;let ax=fz,ay=0,az=-fx,m=Math.hypot(ax,az);if(m<.05){ax=1;az=0;m=1}ax/=m;az/=m;const bx=fy*az-fz*ay,by=fz*ax-fx*az,bz=fx*ay-fy*ax,c=v?1:0,s=v?0:1,ux=ax*c+bx*s,uy=ay*c+by*s,uz=az*c+bz*s,wx=uy*fz-uz*fy,wy=uz*fx-ux*fz,wz=ux*fy-uy*fx,q=.17,h=l*1.0,o=i*16;
    A[o]=ux*q;A[o+1]=uy*q;A[o+2]=uz*q;A[o+3]=0;A[o+4]=wx*q;A[o+5]=wy*q;A[o+6]=wz*q;A[o+7]=0;A[o+8]=fx*h;A[o+9]=fy*h;A[o+10]=fz*h;A[o+11]=0;A[o+12]=x+dx/2;A[o+13]=y+dy/2;A[o+14]=z+dz/2;A[o+15]=1};
  a.lanca=()=>{if(a.st===1||a.st===2)return;mun(0,1.62,-9.62,R);const p=M.fundo(R.x,R.z);a.P=p;a.st=1;a.v=0;if(a.L<.1)a.L=.1};
  a.sobe=()=>{if(a.st)a.st=3};
  a.passo=(dt,ao)=>{mun(0,1.62,-9.62,R);a.R=R;
    if(a.st===1){a.v=Math.min(a.L<1.7?.7:3.4,(a.v||0)+dt*1.8);a.L+=a.v*dt;a.x=R.x;a.z=R.z;a.y=R.y-a.L;const f=-M.fundo(a.x,a.z)+1.05;if(!a.mo&&a.y<1.1){a.mo=1;ao("agua")}if(a.y<=f){a.y=f;a.st=2;a.t=0;a.mo=0;ao("fundo")}}
    else if(a.st===2){a.t+=dt;const d=Math.hypot(R.x-a.x,R.y-a.y,R.z-a.z);a.L=Math.max(a.L,d)+(Math.max(a.P*1.22+4,d*1.04)-a.L)*Math.min(1,dt*.35)}
    else if(a.st===3){const dx=R.x-a.x,dz=R.z-a.z,k=Math.min(1,dt*1.6);a.x+=dx*k;a.z+=dz*k;a.L=Math.max(0,Math.min(a.L,Math.hypot(dx,R.y-a.y,dz)+1.2)-1.7*dt);a.y=Math.max(a.y,R.y-a.L);if(a.L<=.02){a.st=0;a.L=0;ao("dentro")}}
    if(!a.st){a.x=R.x;a.y=R.y;a.z=R.z}
    a.rolo+=(a.st===1?a.v:a.st===3?-1.7:0)*dt;
    k.position.set(a.x,a.y,a.z);const de=a.st===2?su(cl(a.t/1.6,0,1)):a.st===3?cl((-a.y-M.fundo(a.x,a.z)+2.2)/-1.6,0,1)*0:0;k.rotation.set(de*1.45,-F.psi,a.st===1||a.st===3?Math.sin(a.L*2.2)*.09:0,"YXZ");if(!a.st)k.rotation.set(F.pit,-F.psi,-F.rol,"YXZ");
    /* corrente: da roldana até a argola, com barriga que encosta no fundo */
    if(a.st){const X=a.x-R.x,Y=a.y+.1-R.y,Z=a.z-R.z,re=Math.hypot(X,Y,Z)||.01,fo=Math.sqrt(Math.max(0,a.L-re)*re*.375),n=cl(Math.ceil(a.L/.30),2,NE),ch=-a.P+.08;let px=R.x,py=R.y,pz=R.z;for(let i=1;i<=n;i++){const t=i/n,b=4*t*(1-t)*fo,q=re>.1?Math.hypot(X,Z)/re:0;let x=R.x+X*t,z=R.z+Z*t,y=R.y+Y*t-b*(.25+.75*q);if(y<ch)y=ch;elo(i-1,px,py,pz,x-px,y-py,z-pz,i&1);px=x;py=y;pz=z}kc.count=n;kc.instanceMatrix.needsUpdate=true}kc.visible=a.st>0};
  a.dispose=()=>{for(const q of D)q.dispose();if(raiz.parent)raiz.parent.remove(raiz)};
  return a}
