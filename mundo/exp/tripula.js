/* Tripulação do iate: dois marinheiros de convés e um imediato no passadiço. Põem e recolhem as defensas, passam e soltam as amarras no píer,
   cuidam do guincho da âncora, ajudam a içar o peixe e vigiam o mergulhador. Tudo sai do estado do barco; nada nasce dentro do passo. */
import{Obra,junta,inst}from"./base.js";
import{boca,bordaY}from"./iateobra.js";
import{pessoas}from"./pessoas.js";
const cl=(v,a,b)=>v<a?a:v>b?b:v,su=t=>{t=cl(t,0,1);return t*t*(3-2*t)},dif=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
/* caminho dos marinheiros: da proa de boreste, pelo corredor lateral, por trás do salão, até a proa de bombordo */
const N=[[.75,-8.35],[1.9,-8.4],[2.75,-7.6],[3.35,-6.2],[3.52,-5.2],[3.52,5.75],[2.6,6.1],[-2.6,6.1],[-3.52,5.75],[-3.52,-5.2],[-3.35,-6.2],[-2.75,-7.6],[-1.9,-8.4],[-.75,-8.35]],U=[0];
for(let i=1;i<N.length;i++)U.push(U[i-1]+Math.hypot(N[i][0]-N[i-1][0],N[i][1]-N[i-1][1]));
const em=(u,o)=>{let i=0;while(i<N.length-2&&u>U[i+1])i++;const t=cl((u-U[i])/(U[i+1]-U[i]),0,1);o.x=N[i][0]+(N[i+1][0]-N[i][0])*t;o.z=N[i][1]+(N[i+1][1]-N[i][1])*t;return o},O1={x:0,z:0};
const acha=(x,z)=>{let m=1e9,k=0;for(let u=0;u<=U[U.length-1];u+=.1){em(u,O1);const d=Math.hypot(O1.x-x,O1.z-z);if(d<m){m=d;k=u}}return k};
/* posto de trabalho: ponto no convés, para onde olha e o ponto do caminho mais perto */
const posto=(x,z,a)=>({x,z,a,u:acha(x,z)}),alt=(x,z)=>Math.abs(x)>1.95&&z<-5.4?Math.max(1.55,bordaY(z)):1.55;
const ZD=[-3.8,-1,6.2],CV=[[-8.4,3.3],[8.3,3.98]];
export function tripula(C,c,L,I,mt){
  const T=C.T,{J,F,mun,loc,AN}=c,E=c.E,[rx,rz,qz,LP]=J.pier,pa=qz*Math.PI/180,ux=Math.sin(pa),uz=-Math.cos(pa),D=[],raiz=new T.Group;raiz.name="expTripula";I.raiz.add(raiz);
  const gente=[{x:2.75,y:1.6,z:-7.4,a:1.57,h:.95,ros:0,rou:6,cab:4,fl:0,f:.3},{x:-2.95,y:1.55,z:8.3,a:0,h:.98,ros:4,rou:7,cab:1,fl:1|8,f:2.1},{x:2.2,y:4.15,z:7.72,a:0,h:1,ros:2,rou:6,cab:4,fl:4,f:4.4}],
    P=pessoas(C,L,gente,C.leve?2:3,"iateTripulacao",null,"mal");raiz.add(P.raiz);
  /* defensas: três de cada bordo. 0 = deitada no convés, 1 = pendurada por fora */
  const o=new Obra;o.tor("c",0,-.32,0,[[.02,0],[.10,.05],[.13,.14],[.13,.5],[.10,.59],[.02,.64]],9,[.13,.17,.24]);o.cil("c",0,-.23,0,.134,.134,.05,9,[.86,.88,.9],{tampa:0});o.cil("c",0,.32,0,.012,.012,.82,4,[.86,.86,.80],{tampa:0});
  const gd=junta(C,o,[.55,.62]),kd=inst(C,gd,mt,6,"iateDefensas");raiz.add(kd);D.push(gd,kd);const DF=[];for(const s of[1,-1])for(const z of ZD)DF.push({s,z,k:0,q:0,p:posto(s*3.5,z<6?z:6.15,s*Math.PI/2)});
  /* amarras: pedaços de cabo entre o cunho do barco e o cabeço do píer */
  const NS=10,e=new Obra;e.cil("c",0,-.5,0,1,1,1,5,[.86,.80,.64],{tampa:0});const gc=junta(C,e,[.55,.62]),kc=inst(C,gc,mt,NS*2,"iateAmarras");c.raiz.add(kc);D.push(gc,kc);
  const AM=[0,1].map(i=>({i,k:0,q:0,s:1,bx:0,bz:0,p:[posto(i?3.02:2.72,i?8.3:-7.95,Math.PI/2),posto(i?-3.02:-2.72,i?8.3:-7.95,-Math.PI/2)]}));
  const GU=[posto(.62,-8.38,Math.atan2(-.62,-.37)),posto(-.62,-8.38,Math.atan2(.62,-.37))],IC=posto(-.98,8.62,1.45),W={x:0,y:0,z:0},W2={x:0,y:0,z:0},BO=[-5,-2,2,5].map(x=>[rx+ux*(LP+2.5)+uz*x,rz+uz*(LP+2.5)-ux*x]);
  const casa=[[posto(2.72,-7.4,1.3),posto(2.45,6.55,0),posto(-2.72,-7.4,-1.3)],[posto(-2.95,8.3,-.6),posto(-2.45,6.55,0),posto(2.95,8.3,.6)]];
  const z={raiz,preso:0,pede:0,t:0,ac:0};c.trip=z;let ini=0,sd=1,tq=0,av=0;
  const mao=gente.slice(0,2).map((p,i)=>({p,i,u:acha(p.x,p.z),fora:1,at:casa[i][0],job:null,t:0}));
  /* pede para soltar o barco; quem chama espera z.preso virar 0 */
  z.solta=()=>{if(z.pede<=0&&z.preso){C.aviso("Tripulação","soltando as amarras…","#7fe3ff");z.t=0}z.pede=14};
  const anda=(m,dt,pr)=>{/* devolve 1 quando chega no posto */const p=m.p,at=m.at,v=(pr?2.5:1.25)*dt;let X,Z,ch=0;em(m.u,O1);const lon=Math.abs(at.u-m.u)>.05;if(m.fora&&lon||!m.fora&&!lon&&0){X=O1.x;Z=O1.z}else if(lon){m.u+=cl(at.u-m.u,-v,v);em(m.u,O1);X=O1.x;Z=O1.z;m.fora=0}else{X=at.x;Z=at.z;m.fora=1}
    const dx=X-p.x,dz=Z-p.z,d=Math.hypot(dx,dz);if(m.fora){if(lon&&d<.06)m.fora=0;const k=d>v?v/d:1;p.x+=dx*k;p.z+=dz*k;if(!lon&&d<.03)ch=1}else{p.x=X;p.z=Z}p.y=alt(p.x,p.z);const g=ch?at.a:d>1e-4?Math.atan2(dx,dz):p.a;p.a+=dif(g,p.a)*Math.min(1,dt*(ch?5:9));P.pose(p,ch?"parado":"anda",ch?0:dt,pr?2.1:1.15);return ch};
  const A=kd.instanceMatrix.array,B=kc.instanceMatrix.array;
  const fio=(n,x,y,Z,X,Y,Q,r)=>{let dx=X-x,dy=Y-y,dz=Q-Z;const l=Math.hypot(dx,dy,dz)||1e-3;dx/=l;dy/=l;dz/=l;let ax=dz,az=-dx,m=Math.hypot(ax,az);if(m<.02){ax=1;az=0;m=1}ax/=m;az/=m;const bx=dy*az,by=dz*ax-dx*az,bz=-dy*ax,i=n*16;B[i]=ax*r;B[i+1]=0;B[i+2]=az*r;B[i+3]=0;B[i+4]=dx*l;B[i+5]=dy*l;B[i+6]=dz*l;B[i+7]=0;B[i+8]=bx*r;B[i+9]=by*r;B[i+10]=bz*r;B[i+11]=0;B[i+12]=(x+X)/2;B[i+13]=(y+Y)/2;B[i+14]=(Z+Q)/2;B[i+15]=1};
  let rl=0;z.quadro=(q,dt,db,vis,sub)=>{const nw=performance.now();dt=Math.min(.3,Math.max(0,(nw-rl)/1e3));rl=nw;if(C.revela)dt=.02;
    const cais=c.noCais(),qd=loc(rx+ux*LP,rz+uz*LP),dp=Math.hypot(qd[0],qd[1]),seg=c.segue();if(Math.abs(qd[0])>3)sd=qd[0]>0?1:-1;
    z.pede=Math.max(0,z.pede-dt);if(z.preso&&!seg&&(F.alvo||F.ap||F.joy&&!F.dp||AN.st||F.trava))z.solta();
    const amar=cais&&F.kt<.7&&!AN.st&&z.pede<=0&&!(seg&&F.kt>.25),def=dp<(tq?62:46)&&F.kt<9;tq=def?1:0;
    /* longe da vista ou ao abrir: tudo já no lugar */
    const ja=!ini||db>260;if(!ini){ini=1;const m=mao[1],p=casa[1][sd>0?2:0],n=casa[0][sd>0?0:2];m.p.x=p.x;m.p.z=p.z;m.u=p.u;mao[0].p.x=n.x;mao[0].p.z=n.z;mao[0].u=n.u}
    for(const d of DF){d.q=def&&d.s===sd?1:0;if(ja)d.k=d.q}
    for(const a of AM){if(!a.k){a.s=sd;const w=mun(sd*CV[a.i][1],1.6,CV[a.i][0],W);let m=1e9;for(const b of BO){const l=Math.hypot(b[0]-w.x,b[1]-w.z);if(l<m&&!(a.i&&AM[0].k&&b[0]===AM[0].bx&&b[1]===AM[0].bz)){m=l;a.bx=b[0];a.bz=b[1]}}}a.q=amar?1:0;if(ja)a.k=a.q}
    const gui=AN.st===1||AN.st===3&&AN.L>.1,ic=c.cinto&&c.cinto.ica;
    if(!ja&&vis)for(const m of mao){
      if(m.job&&m.job.q!==undefined&&(m.job.k===m.job.q||m.job.k>0&&m.job.k<1&&0))m.job=null;if(m.job==="gui"&&!gui||m.job==="ica"&&!ic)m.job=null;
      if(!m.job||m.job==="ola"){let b=null,bd=1e9;const tenta=(j,at,peso)=>{if(mao[1-m.i].job===j)return;const d=Math.abs(at.u-m.u)+peso;if(d<bd){bd=d;b=j;m.a2=at}};
        if(gui&&!m.i)tenta("gui",GU[m.u<U[7]?0:1],-99);if(ic&&m.i)tenta("ica",IC,-99);
        const so=!amar;for(const a of AM)if(a.k!==a.q)tenta(a,a.p[a.s>0?0:1],(a.i===m.i?0:30)+(so?-40:0));for(const d of DF)if(d.k!==d.q)tenta(d,d.p,(d.z<0)===!m.i?0:12);
        if(b){m.job=b;m.at=m.a2;m.t=0}}
      const lv=E.m==="agua"&&m.i===1&&!m.job,rap=!!m.job;if(!m.job)m.at=casa[m.i][F.kt>6?1:(sd>0)===!m.i?0:2];
      if(anda(m,dt,rap)){m.t+=dt;const p=m.p,j=m.job;p.olha=0;
        if(j==="gui")P.pose(p,"agacha",dt);else if(j==="ica")P.pose(p,"puxa",dt);
        else if(j){P.pose(p,j.p.u===undefined?"puxa":j.q?"puxa":"agacha",dt);if(m.t>.35)j.k=cl(j.k+(j.q?1:-1)*dt/1.15,0,1)}
        else{/* sem serviço: olha para quem está perto, acena para quem chega */
          const X=E.m==="bordo"?E.p.x:null,g=X!==null&&E.p.n!=="cab"&&Math.abs(E.p.y-p.y)<1?Math.hypot(X-p.x,E.p.z-p.z):99;let al=null;if(g<6)al=Math.atan2(X-p.x,E.p.z-p.z);else if(lv&&c.D){const l=loc(c.D.x,c.D.z);al=Math.atan2(l[0]-p.x,l[1]-p.z)}else if(!E.m||E.m==="bote"){const l=loc(c.eu[0],c.eu[1]);if(Math.hypot(l[0]-p.x,l[1]-p.z)<26)al=Math.atan2(l[0]-p.x,l[1]-p.z)}
          if(al!==null){const d=dif(al,p.a);p.olha=cl(d,-1.1,1.1);if(g<3||lv)p.a+=dif(al,p.a)*Math.min(1,dt*3.5)}
          P.pose(p,z.ac>q.t?"acena":F.kt>6?"corrimao":m.i?"quadril":"corrimao",dt)}}}
    /* imediato no passadiço de popa: binóculo navegando, encosta na guarda parado */
    if(vis){const p=gente[2];p.olha=0;const n=q.t%34;P.pose(p,E.m==="agua"&&n<14||F.kt>6&&n<20?"binoculo":"corrimao",dt)}
    if(E.m!==av){if(E.m==="bordo"&&(av===null||av==="bote"))z.ac=q.t+3.4;av=E.m}
    const pr=AM[0].k>0||AM[1].k>0?1:0;if(z.preso&&!pr&&z.pede>0){C.aviso("Tripulação","amarras soltas. Barco livre para sair.","#39d98a");c.toca("chave")}if(!z.preso&&pr&&!seg&&!F.dp){F.dp=1;F.dx=F.x;F.dz=F.z;F.dpsi=F.psi}z.preso=pr;if(z.preso&&z.pede>0){z.t+=dt;if(z.t>8){AM[0].k=AM[1].k=0}}F.amar=z.preso&&!seg?1:0;
    raiz.visible=vis&&!sub||!!C.revela;kc.visible=(vis||db<120)&&!sub&&pr>0||!!C.revela;if(!raiz.visible)return;
    const lc=loc(q.cx,q.cz);P.desenha(lc[0],lc[1],C.leve?85:170);kd.visible=db<260||!!C.revela;
    for(let i=0;i<6;i++){const d=DF[i],k=su(d.k),x1=d.s*(2.87+boca(d.z)+.14),x0=d.s*3.8,h=Math.sin(Math.PI*k)*1.05,t=(1-k)*Math.PI/2,s=Math.sin(t),q9=Math.cos(t),y=1.70+(.77-1.70)*k+h,n=i*16;A[n]=1;A[n+1]=0;A[n+2]=0;A[n+3]=0;A[n+4]=0;A[n+5]=q9;A[n+6]=s;A[n+7]=0;A[n+8]=0;A[n+9]=-s;A[n+10]=q9;A[n+11]=0;A[n+12]=x0+(x1-x0)*k;A[n+13]=y;A[n+14]=d.z;A[n+15]=1}kd.instanceMatrix.needsUpdate=true;
    if(kc.visible){let n=0;for(const a of AM){if(a.k<=0)continue;const w=mun(a.s*CV[a.i][1],bordaY(CV[a.i][0])+.08,CV[a.i][0],W2),k=su(a.k),X=w.x+(a.bx-w.x)*k,Y=w.y+(1.72-w.y)*k,Z=w.z+(a.bz-w.z)*k,l=Math.hypot(X-w.x,Z-w.z),g=Math.min(1.1,.25+l*.045)*(1+(1-k)*.8);let px=w.x,py=w.y,pz=w.z;for(let i=1;i<=NS;i++){const t=i/NS,x=w.x+(X-w.x)*t,y=w.y+(Y-w.y)*t-4*t*(1-t)*g,v=w.z+(Z-w.z)*t;fio(n++,px,py,pz,x,y,v,.021);px=x;py=y;pz=v}}kc.count=C.revela?NS*2:n;kc.instanceMatrix.needsUpdate=true}};
  z.estado=()=>({preso:z.preso,pede:z.pede,def:DF.map(d=>+d.k.toFixed(2)),am:AM.map(a=>+a.k.toFixed(2)),mao:mao.map(m=>[+m.p.x.toFixed(2),+m.p.z.toFixed(2),typeof m.job==="string"?m.job:m.job?m.job.p.u===undefined?"amarra":"defensa":""])});
  z.dispose=()=>{for(const q of D)q.dispose();P.dispose();for(const q of[raiz,kc])if(q.parent)q.parent.remove(q);c.trip=null};
  return z}
