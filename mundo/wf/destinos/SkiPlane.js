/* Voo no avião de esquis: a viagem é o carregamento. O jogador embarca, senta, decola, vê o platô passar pela janela
   e, quando o destino está pronto, o avião desce. Não é pilotável: quem voa é a tripulação da base. */
import*as B from"./base.js";
const{Obra,malhas,mist,sorte,Q,ME,MA,FE,LA,CR,NE,SOL,suave}=B,VZ=.27,PW=i=>-3.35+i*1.25;
/* perfil da parede: [x, y] do piso ao teto */
const P=[[.98,0],[1.10,.34],[1.165,.88],[1.135,1.38],[1.03,1.62],[.78,1.83],[.40,1.96],[0,1.99]],ZA=-4.55,ZB=5.95;
export const LIM={x:.92,z0:ZA+.25,z1:5.55};
export const ENTRA={x:-.25,z:4.75,yaw:0};
const faixa=(o,m,s,a,b,z0,z1,c,g,e)=>{if(s>0)o.q(m,[a[0],a[1],z0],[a[0],a[1],z1],[b[0],b[1],z1],[b[0],b[1],z0],c,g,e);else o.q(m,[-a[0],a[1],z1],[-a[0],a[1],z0],[-b[0],b[1],z0],[-b[0],b[1],z1],c,g,e)};

function cabine(o){
  const cr=[.90,.87,.81],la=[.62,.40,.24],ci=[.50,.52,.55];
  o.q("mad",[-.98,0,ZB],[.98,0,ZB],[.98,0,ZA],[-.98,0,ZA],mist(ME,MA,.35),.5,1.6,{gira:1});o.q("pel",[-.17,.008,ZB-1],[.17,.008,ZB-1],[.17,.008,ZA+.05],[-.17,.008,ZA+.05],[.42,.28,.22],.6,.7);
  for(const s of[-1,1]){const W=[];for(let i=0;i<7;i++)if(!(s<0&&i===6))W.push([PW(i)-VZ,PW(i)+VZ]);const porta=s<0?[4.15,5.35]:null;
    const Z=[ZA,ZB];for(const w of W)Z.push(...w);if(porta)Z.push(...porta);for(let z=ZA+.6;z<ZB;z+=.9)Z.push(z);Z.sort((a,b)=>a-b);
    for(let k=0;k<P.length-1;k++)for(let i=0;i<Z.length-1;i++){const a=Z[i],b=Z[i+1],m=(a+b)/2;if(b-a<.004)continue;if(k===2&&W.some(w=>m>w[0]&&m<w[1]))continue;
      faixa(o,k<2?"tec":"liso",s,P[k],P[k+1],a,b,k<2?la:cr,.5,.8)}
    /* janelas: moldura funda, vidro e cortina recolhida */for(const[a,b]of W){const y0=P[2][1],y1=P[3][1],x0=P[2][0],x1=P[3][0],d=.07;for(const[u,v]of[[a,-1],[b,1]])o.q("liso",...(v*s>0?[[s*(x0+d),y0,u],[s*x0,y0,u],[s*x1,y1,u],[s*(x1+d),y1,u]]:[[s*x0,y0,u],[s*(x0+d),y0,u],[s*(x1+d),y1,u],[s*x1,y1,u]]),[.82,.80,.76]);
      for(const[x,y,c]of[[x0,y0,1],[x1,y1,-1]]){const p=[[s*x,y,a],[s*(x+d),y,a],[s*(x+d),y,b],[s*x,y,b]];if(c*s>0)p.reverse();o.q("liso",p[0],p[1],p[2],p[3],[.86,.84,.80])}
      o.tub("liso",[[s*x0,y0,a],[s*x0,y0,b],[s*x1,y1,b],[s*x1,y1,a],[s*x0,y0,a]].map(q=>[q[0]-s*.008,q[1],q[2]]),.016,5,ci);
      const g=[[s*(x0+d),y0,a],[s*(x0+d),y0,b],[s*(x1+d),y1,b],[s*(x1+d),y1,a]];o.q("vid",g[0],g[1],g[2],g[3],[.55,.66,.76]);
      o.cx3("tec",s*(x1-.03),y0-.02,a-.075,.05,y1-y0+.06,.1,LA,{sem:"",sombra:0,e:.4})}
    /* bagageiro de rede e luz de teto */o.cx3("liso",s*.80,1.60,-.3,.30,.03,7.6,ci,{sem:"",sombra:0});o.tub("liso",[[s*.64,1.68,-4.1],[s*.64,1.68,3.5]],.014,5,ci);for(let i=0;i<9;i++)o.tub("liso",[[s*.65,1.62,-4+i*.93],[s*.64,1.69,-4+i*.93],[s*.66,1.80,-4+i*.93]],.008,4,ci);
    const R=sorte(s>0?5:9);for(let i=0;i<9;i++){const c=[LA,[.16,.22,.34],[.45,.47,.42],[.72,.62,.44]][(R()*4)|0];o.alm("tec",s*.82,1.63,-3.9+i*.86+R()*.2,.24,.13+R()*.05,.34+R()*.3,.05,c,{e:.4,sombra:0})}
    o.cx3("luz",s*.30,1.955,-.3,.05,.012,7.4,[1,.90,.72],{sem:"t",sombra:0})}
  /* poltronas: uma de um lado, duas do outro */
  const sofa=(x,z,w)=>o.em(x,z,0,()=>{for(const s of[-1,1])o.cx3("liso",s*w*.36,0,.02,.04,.34,.5,ci,{sombra:0});o.alm("tec",0,.30,0,w,.16,.5,.05,[.24,.30,.38],{e:.5,bate:1});o.em(0,.25,0,()=>o.alm("tec",0,.40,.03,w,.72,.13,.055,[.24,.30,.38],{e:.5}));o.alm("pel",0,.44,-.01,w*.86,.05,.42,.02,[.92,.89,.83],{e:.5,sombra:0});o.alm("liso",0,.94,.18,w*.6,.17,.05,.025,LA,{sombra:0});for(const s of[-1,1])o.cx3("liso",s*(w/2-.02),.52,.02,.045,.04,.4,FE,{sem:"",sombra:0})});
  for(let i=0;i<6;i++){const z=PW(i)+.16;sofa(-.72,z,.46);o.senta(-.72,z-.02,0,.5);sofa(.68,z,.84);o.senta(.90,z-.02,0,.5);o.senta(.47,z-.02,0,.5)}
  /* traseira: parede, porta com escada recolhida, caixas, esquis e parkas penduradas */
  {const A=[...P.map(q=>[q[0],q[1]]),...P.slice(0,-1).reverse().map(q=>[-q[0],q[1]])],S=o.k("liso"),b=S.p.length/3;o.v(S,[0,1,ZB],[0,0,-1],0,0,cr);for(const q of A)o.v(S,[q[0],q[1],ZB],[0,0,-1],0,0,cr);for(let i=0;i<A.length;i++)S.i.push(b,b+1+(i+1)%A.length,b+1+i)}
  o.q("liso",[-P[1][0]-.02,.02,5.33],[-P[1][0]-.02,.02,4.17],[-1.03,1.72,4.17],[-1.03,1.72,5.33],[.80,.80,.78]);o.cx3("liso",-1.10,.95,4.75,.06,.05,.34,[.8,.16,.1],{sem:"",sombra:0});o.cx3("vid",-1.115,1.1,4.75,.02,.3,.34,[.6,.7,.8],{sem:"",sombra:0});
  for(const[x,y,z,w,h,d,c]of[[.72,0,5.55,.62,.5,.6,[.72,.16,.10]],[.72,.5,5.58,.56,.36,.52,[.16,.20,.28]],[.1,0,5.6,.55,.42,.55,[.82,.62,.18]]]){o.cx3("liso",x,y,z,w,h,d,c,{bate:1});o.cx3("liso",x,y+h-.06,z,w+.02,.04,d+.02,mist(c,[0,0,0],.35),{sem:"",sombra:0})}
  for(let i=0;i<4;i++)o.tub("liso",[[.28+i*.05,.05,5.28],[.30+i*.05,1.7,5.72],[.3+i*.05,1.84,5.6]],.022,5,[[.9,.3,.1],[.2,.4,.7],[.9,.8,.2],[.9,.9,.92]][i]);for(let i=0;i<3;i++)o.alm("tec",-.5+i*.22,.95,5.84,.2,.85,.16,.06,i&1?[.14,.20,.32]:LA,{e:.5,sombra:0});
  /* antepara e cockpit */
  for(const s of[-1,1]){for(let k=0;k<P.length-1;k++){const a=P[k],b=P[k+1];if(b[0]<.34&&a[0]<=.4)continue;const x0=.34;o.q("liso",...(s>0?[[x0,a[1],ZA],[a[0],a[1],ZA],[Math.max(x0,b[0]),b[1],ZA],[x0,b[1],ZA]]:[[-a[0],a[1],ZA],[-x0,a[1],ZA],[-x0,b[1],ZA],[-Math.max(x0,b[0]),b[1],ZA]]),cr,.5)}o.cx3("mad",s*.36,0,ZA+.03,.06,1.86,.07,ME,{sem:"",sombra:0})}
  o.cx3("liso",0,1.84,ZA+.02,.72,.14,.06,cr,{sem:"",sombra:0});
  const C=[[1.06,0],[1.14,.5],[1.12,1.0],[1.0,1.52],[.7,1.8],[0,1.86]];for(const s of[-1,1])for(let k=0;k<C.length-1;k++)for(const[a,b]of[[-6.2,-5.9],[-5.9,-5.0],[-5.0,ZA-.02]]){if(k===2&&a===-5.9)continue;faixa(o,"liso",s,C[k],C[k+1],a,b,[.34,.36,.38])}
  o.q("liso",[-1.06,0,ZA],[1.06,0,ZA],[1.06,0,-6.6],[-1.06,0,-6.6],[.22,.23,.24]);
  /* painel, para-brisa e manetes */o.cx3("liso",0,.35,-6.25,2.1,.66,.25,[.16,.17,.18],{sombra:0});o.cx3("liso",0,1.0,-6.16,2.1,.05,.4,[.10,.10,.11],{sem:"",sombra:0});for(let i=0;i<7;i++){o.cil("liso",-.84+i*.28,.60,-6.115,.001,.001,.001,6,FE);o.q("luz",[-.95+i*.28,.56,-6.118],[-.75+i*.28,.56,-6.118],[-.75+i*.28,.80,-6.118],[-.95+i*.28,.80,-6.118],[.10,.30,.36],9,1,{cor:(p,a,b)=>mist([.03,.07,.10],i%3===1?[.30,.55,.20]:[.10,.42,.62],b*.8)})}
  o.cx3("liso",0,.3,-5.55,.26,.5,.7,[.2,.21,.22],{sombra:0});for(let i=0;i<4;i++){o.tub("liso",[[-.08+i*.05,.8,-5.6],[-.08+i*.05,1.0,-5.72]],.01,5,[.7,.7,.7]);o.bola("liso",-.08+i*.05,1.0,-5.72,.022,6,i<2?[.1,.1,.1]:[.8,.15,.1])}
  for(const[a,b]of[[-1.02,-.53],[-.49,-.02],[.02,.49],[.53,1.02]]){o.q("vid",[a,1.05,-6.28],[b,1.05,-6.28],[b*.9,1.62,-5.98],[a*.9,1.62,-5.98],[.6,.72,.82]);o.tub("liso",[[a,1.05,-6.27],[a*.9,1.62,-5.97]],.022,5,[.3,.31,.33]);o.tub("liso",[[b,1.05,-6.27],[b*.9,1.62,-5.97]],.022,5,[.3,.31,.33])}
  o.q("liso",[-.92,1.62,-5.98],[.92,1.62,-5.98],[.7,1.84,-5.7],[-.7,1.84,-5.7],[.3,.31,.33]);for(const s of[-1,1]){o.q("vid",...(s>0?[[1.12,1,-5.9],[1.12,1,-5],[1,1.52,-5],[1,1.52,-5.9]]:[[-1.12,1,-5],[-1.12,1,-5.9],[-1,1.52,-5.9],[-1,1.52,-5]]),[.6,.72,.82]);
    o.em(s*.5,-5.2,0,()=>{o.alm("tec",0,.34,0,.46,.14,.46,.05,[.20,.19,.18],{e:.5});o.alm("tec",0,.42,.24,.46,.78,.12,.05,[.20,.19,.18],{e:.5});o.cx3("liso",0,0,0,.36,.34,.36,[.25,.26,.27],{sombra:0})});o.tub("liso",[[s*.5,.3,-5.95],[s*.5,.85,-5.78]],.018,6,[.2,.2,.2]);o.tub("liso",[[s*.5-.14,1.02,-5.76],[s*.5-.12,.87,-5.76],[s*.5+.12,.87,-5.76],[s*.5+.14,1.02,-5.76]],.014,6,[.12,.12,.12])}
}
/* trecho do platô que se repete: 3 km por 14 km, com nunataks e ondas de gelo azul; mar: à esquerda, água escura com placas e icebergs */
const PASSO=3000;
function trecho(K,mar){const o=new Obra,R=sorte(mar?77:33),S=o.k("nev"),X=[-7000,-4200,-2600,-1600,-1000,-600,-340,-180,-80,-25,25,80,180,340,600,1000,1600,2600,4200,7000],n=30,hz=[.87,.925,.965];
  for(let j=0;j<=n;j++)for(const x of X){const z=(j/n-.5)*PASSO,w=j/n*2*Math.PI,u=Math.sin(x*.0021+Math.sin(w)*1.4)+.6*Math.sin(w*3+x*.006)+.4*Math.sin(w*5-x*.011),az=suave(.5,1.5,u),s=mar&&x<-300-120*Math.sin(w*2),y=s?-26:Math.abs(x)>120?u*9:0,pl=s&&Math.sin(x*.013+w*7)+Math.sin(x*.005-w*4)>.5;
    let c=s?pl?[.90,.94,.97]:[.09,.20,.30]:mist([.95,.97,1],[.52,.80,.94],az*.8);c=mist(c,hz,suave(1200,6800,Math.abs(x))*.95);o.v(S,[x,y,z],[0,1,0],x/5,z/5,c)}
  const m=X.length;for(let j=0;j<n;j++)for(let i=0;i<m-1;i++){const a=j*m+i,d=a+m;S.i.push(a,d,d+1,a,d+1,a+1)}
  for(let i=0;i<9;i++){const s=i&1?1:-1,d=1250+R()*3900,h=150+R()*620*(d/4400+.25),x=s*d,z=(R()-.5)*(PASSO-800);if(mar&&x<-250){/* iceberg tabular */const w=90+R()*190,A=[];for(const[k,y]of[[1.04,-30],[1,8],[.97,30+R()*16]])A.push(Array.from({length:10},(_,q)=>{const t=q/10*6.283;return[x+Math.cos(t)*w*k*(.8+.2*Math.sin(q*3.1)),y-22,z+Math.sin(t)*w*k*1.3]}));B.pele(o,"nev",A,(p,j)=>mist(j===0?[.35,.72,.86]:j===1?[.70,.88,.95]:[.97,.98,1],hz,suave(1200,6800,d)*.9));const T=A[2],c0=S.p.length/3;for(const q of T)o.v(S,q,[0,1,0],q[0]/5,q[2]/5,mist([.97,.98,1],hz,suave(1200,6800,d)*.9));for(let q=1;q<9;q++)S.i.push(c0,c0+q+1,c0+q);continue}
    const A=new Obra;B.nunatak(A,0,0,h*(.75+R()*.5),h,-20,i+3+(mar?20:0),{n:11,m:6});const D=A.s.nev,k=suave(1200,6800,d)*.9;for(let q=0;q<D.p.length;q+=3){D.p[q]+=x;D.p[q+2]+=z;for(let w=0;w<3;w++)D.c[q+w]+=(hz[w]-D.c[q+w])*k}B.junta(o,A)}
  return o}

export async function cria(C,op={}){const K=B.cena(C,"wfVoo152"),{T,M,G}=K;K.extra=[];
  try{
    B.ceu(K,{r:9000});await K.pausa();
    const o=new Obra;cabine(o);await K.pausa();
    const L=[];for(const s of[-1,1])for(let i=0;i<6;i++)L.push({p:[s*1.0,1.05,PW(i)],c:s>0?[.80,.88,1]:[1,.93,.80],r:.75,i:.55,n:[-s,-.25,0],s:0,m:3.2});for(let i=0;i<4;i++)L.push({p:[0,1.9,-3.4+i*2.2],c:[1,.84,.62],r:1.1,i:.5,s:0,m:4});
    await B.assa(o,L,{a:[.62,.60,.60],b:[.34,.33,.34]},null,K.pausa,{luz:1,vid:1});const cab=new T.Group;cab.name="cabine";malhas(C,o,K.I,cab);G.add(cab);
    /* asas e motores vistos da janela */{const w=new Obra;B.asaMotor(w,{helice:false,raiz:1.26});for(const m in w.s){const S=w.s[m];for(let i=1;i<S.p.length;i+=3)S.p[i]-=B.PISO}B.banho(w);const g=new T.Group;g.name="asas";malhas(C,w,M,g);G.add(g)}await K.pausa();
    /* hélices: disco borrado */const he=[];for(const s of[-1,1]){const g=new Obra,S=g.k("vid"),n=36;S.p.push();const b=0;g.v(S,[0,0,0],[0,0,1],.5,.5,[.12,.12,.13]);for(const r of[1.55,1.95])for(let i=0;i<=n;i++){const a=i/n*6.283;g.v(S,[Math.cos(a)*r,Math.sin(a)*r,0],[0,0,1],.5,.5,r>1.6?[.95,.80,.25]:[.10+.08*Math.sin(a*5),.10+.08*Math.sin(a*5),.12])}for(let i=0;i<n;i++){S.i.push(b,b+1+i,b+2+i);const a=b+1+i,d=a+n+1;S.i.push(a,d,d+1,a,d+1,a+1)}const h=malhas(C,g,M,G)[0];h.position.set(s*2.85,2.5-B.PISO,-5.66);h.name="helice";he.push(h)}
    /* o mundo lá fora */const fora=new T.Group;fora.name="fora";G.add(fora);const ob=trecho(K,op.mar);await K.pausa();const tp=new T.Group,g0=malhas(C,ob,M,tp)[0],TR=[g0];fora.add(g0);for(let i=1;i<5;i++){const m=new T.Mesh(g0.geometry,g0.material);fora.add(m);TR.push(m)}for(const m of TR){m.frustumCulled=false;m.name="plato"}
    /* bandeiras e tambores ao lado da pista de neve */const pi=new T.Group;{const p=new Obra;for(let i=0;i<26;i++)for(const s of[-1,1]){B.bandeira(p,s*22,-i*30+40,1.7,i&1?LA:[.12,.16,.22]);if(i%5===0)p.cil("liso",s*23,0,-i*30+36,.3,.3,.9,10,[.75,.15,.1])}B.banho(p);malhas(C,p,M,pi)}fora.add(pi);await K.pausa();
    /* tripulação */const luz={a:[.60,.62,.68],s:[.42,.40,.36],d:[.3,1,-.4]},L2=[];for(const s of[-1,1]){const e=await K.pessoa({papel:"mot",pf:{x:s<0?"m":"f",k:s<0?1:3,h:s<0?0:3,hc:0,u:0},at:[s*.5,-5.22],ry:0,y:-.40,mode:"seat",fixo:1},luz);const v=e.a.userData.av;for(const q of v.legs){q.p.rotation.set(1.45,0,q===v.legs[0]?.06:-.06);q.k.rotation.x=-1.35}for(const q of v.arms){q.p.rotation.set(.95,0,q===v.arms[0]?-.05:.05);q.e.rotation.set(.45,0,0)}e.dentro=1;e.grava();L2.push(e)}
    const V={raiz:G,K,as:o.as,ob:o.ob,t:-1,alt:0,v:0,s:0,mot:0,roda:0,giro:0,pronto:false,fase:"espera",resta:99};
    V.bancos=()=>o.as;V.chao=()=>0;V.dentro=()=>1;V.centro=()=>"voo";
    V.bate=(x,z,cam)=>{const m=cam?.05:.0;if(Math.abs(x)>LIM.x-m||z<LIM.z0||z>LIM.z1)return true;if(cam)return false;for(const q of o.ob)if(Math.abs(x-q[0])<q[2]+.05&&Math.abs(z-q[1])<q[3]+.02)return true;return false};
    V.parte=()=>{if(V.t<0)V.t=0};
    /* corrida, subida, cruzeiro até o destino ficar pronto, descida e toque */
    const t1=7,t2=17,t3=31;V.desce=null;
    V.anda=(t,dt,alvo,n)=>{B.noite(K,n);if(V.t>=0)V.t+=dt;const k=V.t,ti=Math.sin(t*1.7)*.5+Math.sin(t*2.9+1)*.3;let v=0,al=0,pi2=0,ro=0;V.mot+=((k<0?.34:k<t1?.45:V.desce===null?k<t3?1:.78:.5)-V.mot)*Math.min(1,dt*.8);
      if(k<0)V.fase="espera";else if(k<t1){V.fase="taxi";v=7*suave(0,4,k)}else if(k<t2){V.fase="corrida";v=7+(k-t1)*4.6}else{v=53+Math.min(1,(k-t2)/12)*22;const u=k-t2;al=820*suave(0,26,u);pi2=.11*suave(0,3,u)*(1-suave(14,24,u));ro=.20*Math.sin(Math.max(0,u-7)*.27)*suave(7,11,u);V.fase=u<t3-t2?"subida":"cruzeiro";
        if(V.desce===null&&V.pronto&&k>t3+9)V.desce=k;if(V.desce!==null){const d=k-V.desce;V.fase=d<15?"descida":"pouso";const a0=V.a0===undefined?V.a0=al:V.a0;al=d<15?a0*(1-suave(0,15,d)):0;ro*=1-suave(0,8,d);pi2=-.055*suave(0,3,d)*(1-suave(10,15,d))+.03*suave(11,15,d)*(1-suave(15,16,d));v=75-22*suave(4,15,d)-(d>15?Math.min(46,(d-15)*8):0);if(d>=15&&!V.toque){V.toque=1;V.bum=1}if(d>20.5)V.fase="chegou";V.resta=Math.max(0,20.5-d)}}
      V.v=v;V.alt=al;V.s+=v*dt;V.giro+=(ro-V.giro)*Math.min(1,dt*1.5);const so=al<1&&v>1?Math.min(1,v/40):0;V.so=so;
      fora.position.y=-B.PISO-al+(al>5?ti*.5:so*(Math.random()-.5)*.05);fora.rotation.set(-pi2*(V.desce===null?1:1)+(al>5?ti*.004:so*(Math.random()-.5)*.004),0,-V.giro);
      const f=V.s%PASSO;for(let i=0;i<5;i++)TR[i].position.z=f+(i-2)*PASSO-PASSO/2;pi.visible=al<160&&(k<t3||V.fase==="descida"||V.fase==="pouso"||V.fase==="chegou");pi.position.z=V.desce===null?V.s:(V.s%240)+120;
      for(const h of he)h.rotation.z+=dt*(5+V.mot*17);for(const e of L2){e.a.userData.av.head.rotation.y=.25*Math.sin(t*.4+e.ph0);e.grava()}if(V.passa)V.passa()};
    V.dispose=()=>K.fim();V.tri=o.tri();return V}catch(e){K.fim();throw e}}
