/* A briga: linha elástica, freio que solta sob carga, peixe com fôlego e jeito próprio de correr. Passo fixo de 1/60 s, em metros e quilos-força, nas coordenadas do lugar.
   Não sabe nada de desenho; por isso também roda sozinha nos testes. */
import{TEC,SALTA,FUNDEIA,forca,corre,folego}from"./pescacfg.js";
const cl=(v,a,b)=>v<a?a:v>b?b:v,G=9.81;
/* fases: 0 descanso, 1 corrida, 2 mergulho para o recife, 3 varrida de lado, 4 cabeçadas, 5 salto, 6 entregue */
export const FASE=["REST","BURST_RUN","DEEP_DIVE_REEF_RUN","LATERAL_SWEEP","HEADSHAKE","SURFACE_BREACH","TIRED"];
const FK=[.10,1,.95,.80,.55,.95,.20],FV=[.4,1,.9,.85,.6,1,.45];
export function fisgou(r,e,kg,R,aco){r.e=e;r.kg=kg;r.est=1;r.f0=forca(e,kg);r.vm=corre(e);r.fo=folego(e,kg);r.fa=1;r.ft=2.5+R()*3;r.bt=0;r.raspa=r.lasca=r.folga=r.slip=r.rev=0;r.lado=R()<.5?-1:1;r.dx=r.dy=r.dz=0;r.ar=0;r.vx=r.vy=r.vz=0;r.corta=e.aco&&!aco&&R()<.75?5+15*R():0;r.tx=0;r.onde=0;r.aco=aco}
function troca(r,q,R){const a=r.fa,pr=-r.y,fu=q.fu;if(r.est<.13){r.fa=6;r.ft=3+R()*3;r.lado=-r.lado;return}
  /* quanto mais cansado, mais descansa */
  if(a!==0&&R()<.30+.55*(1-r.est)){r.fa=0;r.ft=1.4+R()*2.6+(1-r.est)*2;return}
  const s=SALTA[r.e.k]&&pr<9&&r.est>.25?1.5:0,f=(FUNDEIA[r.e.k]?1.5:.18)*(fu-pr>2?1:.1),k=R()*(1.6+f+1+.9+s);r.lado=R()<.5?-1:1;let v=k;
  if((v-=1.6)<0){r.fa=1;r.ft=2.5+R()*4.5}else if((v-=f)<0){r.fa=2;r.ft=2.5+R()*3}else if((v-=1)<0){r.fa=3;r.ft=2.5+R()*3.5}else if((v-=.9)<0){r.fa=4;r.ft=1.6+R()*1.8}else{r.fa=5;r.ft=4}}
/* q: tx,ty,tz ponta da vara; rec 0..1 recolhendo; M mar; loc lugar->barco; cx,cz corrente; onda altura do mar. Devolve o motivo quando acaba: "linha","recife","casco","dentes","anzol" */
export function briga(r,h,q,R){const t=TEC[r.t],mx=t.max;let dx=r.x-q.tx,dy=r.y-q.ty,dz=r.z-q.tz;const d=Math.hypot(dx,dy,dz)||1e-3;dx/=d;dy/=d;dz/=d;r.bt+=h;r.d=d;
  const K=mx/(2.4+.03*r.L),e=d-r.L;let Te=e>0?Math.max(0,K*e+.05*K*(r.vx*dx+r.vy*dy+r.vz*dz)):0;if(r.fa===4&&Te>0)Te*=1+.38*Math.sin(r.bt*31);
  const Dk=r.drag*mx;r.slip*=.8;if(Te>(r.slip>.03?Dk:Dk*1.1)&&r.L<t.lin){const s=(Te-Dk)/mx*45;r.L=Math.min(t.lin,r.L+s*h);r.slip=Math.max(r.slip,s);if(Te>Dk*1.25)Te=Dk+(Te-Dk)*.5}
  r.rev=0;if(q.rec>0&&Te<Dk*1.05){r.rev=t.rec*q.rec*Math.max(0,1-Te/(.55*mx));r.L=Math.max(1.4,r.L-r.rev*h)}
  r.ten+=(Te-r.ten)*.3;r.lasca=Te>mx||r.L>=t.lin&&Te>mx*.6?r.lasca+h:r.lasca*.94;
  /* fase e direção */
  const fu=q.fu=q.M.fundo(r.x,r.z);r.ft-=h;if(r.ft<=0&&!r.ar)troca(r,q,R);const ho=Math.hypot(dx,dz)||1,ox=dx/ho,oz=dz/ho;let a=ox,b=0,c=oz;const s=r.lado;
  if(r.fa===1){a=ox*.88-oz*s*.42;c=oz*.88+ox*s*.42;b=r.y<-fu+3?.10:r.y>-2?-.25:-.08}else if(r.fa===2){a=ox*.45;c=oz*.45;b=-.88}else if(r.fa===3){a=ox*.25-oz*s;c=oz*.25+ox*s;b=r.y<-fu+3?.08:-.05}else if(r.fa===4){a=ox*.6-oz*s*.3;c=oz*.6+ox*s*.3;b=r.y<-fu+3?0:-.3}else if(r.fa===5){a=-oz*s*.55+ox*.2;c=ox*s*.55+oz*.2;b=.86}else if(r.fa===6){a=-oz*s*.8;c=ox*s*.8;b=-.1}
  /* embaixo do barco: peixe nenhum fica parado ali; mira para fora. Raso demais: volta para o fundo */
  if(fu<1.4){const g=3,X=q.M.fundo(r.x+g,r.z)-q.M.fundo(r.x-g,r.z),Z=q.M.fundo(r.x,r.z+g)-q.M.fundo(r.x,r.z-g),l=Math.hypot(X,Z)||1;a=X/l;c=Z/l;b=0}
  const m1=Math.hypot(a,b,c)||1,ag=Math.min(1,h*3.2);r.dx+=(a/m1-r.dx)*ag;r.dy+=(b/m1-r.dy)*ag;r.dz+=(c/m1-r.dz)*ag;
  const vi=.25+.75*r.est,P=r.f0*vi*FK[r.fa],V=Math.hypot(r.vx,r.vy,r.vz),g=G/(r.kg*1.25);
  if(r.ar){/* no ar: só o peso e a linha */r.vy-=G*h;r.vx-=dx*Te*g*h;r.vz-=dz*Te*g*h}
  else{const C=r.f0/(r.vm*r.vm*(.45+.55*FV[r.fa])),k=1/(1+g*C*Math.max(.3,V)*h*(r.est<.3?1.5:1)),pe=r.fa===0||r.fa===6?-.05*Math.min(r.kg,90):0;r.vx=(r.vx+g*(P*r.dx-Te*dx)*h)*k;r.vy=(r.vy+g*(P*r.dy-Te*dy+pe)*h)*k;r.vz=(r.vz+g*(P*r.dz-Te*dz)*h)*k}
  r.x+=(r.vx+(r.ar?0:q.cx))*h;r.y+=r.vy*h;r.z+=(r.vz+(r.ar?0:q.cz))*h;
  if(r.fa===5&&!r.ar&&r.y>q.onda-.35){r.ar=1;const l=Math.min(6.2,3.4+r.vm*.3)*(.6+.4*r.est);r.vy=l;r.sai=1}
  else if(r.ar&&r.y<q.onda-.3&&r.vy<0){r.ar=0;r.sai=2;r.vy*=.4;r.fa=R()<.5?4:0;r.ft=1.2+R()*1.5}
  else if(!r.ar){if(r.y>q.onda-.28){r.y=q.onda-.28;if(r.vy>0)r.vy=0;r.raso=1}else r.raso=0}
  if(r.y<-fu+.45){r.y=-fu+.45;if(r.vy<0)r.vy=0}
  /* fôlego */
  const es=cl(Te/(.6*r.f0),0,1.3);r.est=cl(r.est-h/r.fo*(.3+.9*es)*(.3+.7*FK[r.fa])+(r.fa===0&&Te<.12*r.f0?h*.004:0),.03,1);
  /* linha no recife ou no casco */
  const lo=q.loc(r.x,r.z),re=r.y<-fu+1.7&&fu>3&&q.M.recife(r.x,r.z)>.12&&Te>.08*mx&&r.fa!==0&&r.fa!==6,ca=Math.abs(lo[0])<4.3&&lo[1]<8.6&&lo[1]>-12&&r.y>-8;r.onde=re?1:ca?2:0;r.raspa=re||ca?r.raspa+h*(ca?.7:.25+.75*Te/mx):Math.max(0,r.raspa-h*.5);
  r.folga=r.ten<.05*mx&&r.L>5?r.folga+h:0;
  if(r.lasca>.35)return"linha";if(r.raspa>4)return r.onde===2?"casco":"recife";if(r.corta&&r.bt>r.corta)return"dentes";
  if(r.folga>2.5&&(r.fa===4||r.fa===5)&&R()<h*1.1||r.folga>9)return"anzol";return""}
