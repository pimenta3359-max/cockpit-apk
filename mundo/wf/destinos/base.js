/* Destinos do Wolf's Fang (Etapa 3): peças comuns. Cada destino é um lugar fechado em si, com céu, chão e horizonte próprios;
   só ele é desenhado quando o jogador está lá. Nenhuma luz dinâmica: a luz já vem nas cores. */
import{Obra,assa,malhas,texturas,materiais,pessoa,solta,cor,mist,sorte}from"../kit.js";
import{banho,bandeira,SOL,soprada}from"../WolfsFangExterior.js";
export{Obra,assa,malhas,texturas,materiais,pessoa,solta,cor,mist,sorte,banho,bandeira,SOL};
export const Q=Math.PI/2,ME=[.50,.33,.21],MA=[.80,.60,.41],FE=[.17,.17,.18],LA=[.88,.45,.16],NE=[.97,.985,1],CR=[.95,.91,.84];
const H=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const suave=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const rug=(x,y,z)=>Math.sin(x*1.7+y*2.3)*Math.sin(z*1.9-x*.7)*.5+Math.sin(x*4.1-z*3.3+y)*.28+Math.sin(y*6.7+x*5.1+z*4.7)*.22;

/* cena: contas, materiais, grupo, pausa entre fatias */
export function cena(C,nome){const T=C.T,X=texturas(C),M=materiais(C,X),I=materiais(C,X),G=new T.Group;G.name=nome;let t0=performance.now();
  return{C,T,X,M,I,G,R:sorte(91),gente:[],pausa:async()=>{if(performance.now()-t0>C.fatia){await new Promise(r=>setTimeout(r,0));t0=performance.now();if(C.parou())throw new Error("parou")}},
    async pessoa(s,luz){const e=pessoa(C,s,luz||{a:[.62,.68,.78],s:[.62,.55,.44],d:SOL});G.add(e.g);this.gente.push(e);await this.pausa();return e},
    fim(){for(const e of this.gente)e.fim();this.gente.length=0;solta(G,X,M);for(const m in I)I[m].dispose();if(this.vd)this.vd.dispose()}}}
/* noite: a mesma conta das cabanas; lâmpadas continuam acesas */
export function noite(K,n){if(K.noi===n)return;K.noi=n;const k=n?[.17,.21,.31]:[1,1,1];for(const m in K.M)if(m!=="luz"&&m!=="bri")K.M[m].color.setRGB(...k);for(const m of K.extra||[])m.color.setRGB(...k);for(const m in K.I)if(m!=="luz"&&m!=="bri"&&m!=="vid")K.I[m].color.setRGB(...(n?[.86,.68,.50]:[1,1,1]));K.I.vid.color.setRGB(...k);if(K.vd)K.vd.color.setRGB(...(n?[1.5,.88,.44]:[1,1,1]));for(const e of K.gente)if(!e.dentro)e.luz(n?[.2,.22,.3]:[.62,.68,.78],n?[.16,.13,.1]:[.62,.55,.44])}

/* pele por anéis: lista de anéis com o mesmo número de pontos [x,y,z]; cor(p,j,i) */
export function pele(o,m,A,co,op={}){const S=o.k(m),b=S.p.length/3,n=A[0].length,F=op.fecha===false?0:1,K=n+F,sg=op.dentro?-1:1,e=op.e||1;
  for(let j=0;j<A.length;j++)for(let i=0;i<K;i++){const p=A[j][i%n],a=A[Math.max(0,j-1)][i%n],d=A[Math.min(A.length-1,j+1)][i%n],q=F?A[j][(i-1+n)%n]:A[j][Math.max(0,i-1)],r=F?A[j][(i+1)%n]:A[j][Math.min(n-1,i+1)],u=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],v=[r[0]-q[0],r[1]-q[1],r[2]-q[2]];
    let N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=H(...N)||1;N=N.map(t=>t/l*sg);o.v(S,p,N,op.uv?op.uv(p,j,i)[0]:i*.5/e,op.uv?op.uv(p,j,i)[1]:j*.5/e,typeof co==="function"?co(p,j,i%n,N):co)}
  for(let j=0;j<A.length-1;j++)for(let i=0;i<K-1;i++){if(op.pula&&op.pula(j,i))continue;const a=b+j*K+i,d=a+K;if(sg>0)S.i.push(a,d+1,a+1,a,d,d+1);else S.i.push(a,a+1,d+1,a,d+1,d)}}
/* despeja uma obra dentro de outra, na posição atual dela */
export function junta(o,p){for(const m in p.s){const S=p.s[m],D=o.k(m),b=D.p.length/3;for(let i=0;i<S.p.length/3;i++)o.v(D,[S.p[i*3],S.p[i*3+1],S.p[i*3+2]],[S.n[i*3],S.n[i*3+1],S.n[i*3+2]],S.u[i*2],S.u[i*2+1],[S.c[i*3],S.c[i*3+1],S.c[i*3+2]]);for(const i of S.i)D.i.push(b+i)}}
/* gira tudo em torno do eixo x que passa por (y0,z0) */
export function inclina(o,a,y0,z0){const c=Math.cos(a),s=Math.sin(a);for(const m in o.s){const S=o.s[m];for(let i=0;i<S.p.length;i+=3){const y=S.p[i+1]-y0,z=S.p[i+2]-z0;S.p[i+1]=y0+y*c-z*s;S.p[i+2]=z0+y*s+z*c;const v=S.n[i+1],w=S.n[i+2];S.n[i+1]=v*c-w*s;S.n[i+2]=v*s+w*c}}}

/* céu: cúpula com o degradê do sol baixo, cirros finos e o disco do sol */
export function ceu(K,op={}){const o=new Obra,S=o.k("liso"),r=op.r||2500,nA=64,E=[-.06,-.01,.01,.035,.07,.12,.19,.28,.4,.55,.75,1,1.25,1.5707],hz=op.hz||[.87,.925,.965],me=op.me||[.52,.72,.90],zn=op.zn||[.17,.38,.70];
  for(let j=0;j<E.length;j++)for(let i=0;i<=nA;i++){const t=i/nA*2*Math.PI,c=Math.cos(E[j]),d=[Math.cos(t)*c,Math.sin(E[j]),Math.sin(t)*c],k=Math.max(0,d[0]*SOL[0]+d[1]*SOL[1]+d[2]*SOL[2]);let q=E[j]<.28?mist(hz,me,suave(0,.28,E[j])):mist(me,zn,suave(.28,1.35,E[j]));
    const ci=Math.max(0,Math.sin(t*3+Math.sin(E[j]*9+t*2)*1.3)*.5+Math.sin(t*7.3-E[j]*13)*.35)*suave(.06,.25,E[j])*(1-suave(.6,1.1,E[j]));q=mist(q,[.95,.97,1],ci*.42);q=mist(q,[1,.97,.88],Math.min(1,Math.pow(k,14)*.55+Math.pow(k,120)*.5));o.v(S,d.map(v=>v*r),d.map(v=>-v),.5,.5,q)}
  for(let j=0;j<E.length-1;j++)for(let i=0;i<nA;i++){const a=j*(nA+1)+i,d=a+nA+1;S.i.push(a,a+1,d+1,a,d+1,d)}
  const g=new K.T.Group;g.name="ceu";const c=SOL,u=[-c[2],0,c[0]],l=H(...u),U=u.map(t=>t/l),V=[U[1]*c[2]-U[2]*c[1],U[2]*c[0]-U[0]*c[2],U[0]*c[1]-U[1]*c[0]],L=o.k("bri");
  for(const[R1,co]of[[30,[1,.98,.9]],[120,[.5,.42,.28]],[330,[.16,.13,.08]]]){const b=L.p.length/3,n=24;o.v(L,c.map(t=>t*r*.97),[0,1,0],.5,.5,co);for(let i=0;i<=n;i++){const a=i/n*2*Math.PI;o.v(L,[0,1,2].map(k=>c[k]*r*.97+(U[k]*Math.cos(a)+V[k]*Math.sin(a))*R1),[0,1,0],.5,.5,R1===30?co:[0,0,0])}for(let i=0;i<n;i++)L.i.push(b,b+1+i,b+2+i)}
  for(const q of malhas(K.C,o,K.M,g)){q.frustumCulled=false;q.renderOrder=q.name==="bri"?-8:-9}K.G.add(g);return g}

/* chão redondo: relevo em anéis; h() lê a mesma malha */
export function terreno(K,op){const Rr=op.raios||[0,7,14,22,31,42,55,70,88,110,138,172,215,275,360,480,660,920,1300,1800,2420],nA=op.n||80,n=Rr.length,Y=new Float32Array(n*nA),o=new Obra,m=op.mat||"nev",S=o.k(m),pt=(j,i)=>[Math.cos(i/nA*2*Math.PI)*Rr[j],Math.sin(i/nA*2*Math.PI)*Rr[j]];
  for(let j=0;j<n;j++)for(let i=0;i<nA;i++){const p=pt(j,i);Y[j*nA+i]=op.rel(p[0],p[1],Rr[j])}
  const at=(j,i)=>Y[j*nA+(i+nA)%nA];
  for(let j=0;j<n;j++)for(let i=0;i<=nA;i++){const p=pt(j,i),y=at(j,i),a=pt(Math.max(0,j-1),i),d=pt(Math.min(n-1,j+1),i),q=pt(j,i-1),r=pt(j,i+1),u=[d[0]-a[0],at(Math.min(n-1,j+1),i)-at(Math.max(0,j-1),i),d[1]-a[1]],v=[r[0]-q[0],at(j,i+1)-at(j,i-1),r[1]-q[1]];let N=j?[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]]:[0,1,0];const l=H(...N)||1;N=N.map(t=>t/l);if(N[1]<0)N=N.map(t=>-t);
    const s=Math.max(0,N[0]*SOL[0]+N[1]*SOL[1]+N[2]*SOL[2]),lu=[.60+.72*s,.68+.60*s,.82+.38*s],hz=suave(420,2200,Rr[j]);let c=op.cor(p[0],p[1],y,N,Rr[j]);c=c.map((t,k)=>Math.min(1,t*lu[k]));c=mist(c,op.hz||[.87,.925,.965],hz*(op.nev===undefined?.92:op.nev));o.v(S,[p[0],y,p[1]],N,p[0]/4.5,p[1]/4.5,c)}
  for(let j=0;j<n-1;j++)for(let i=0;i<nA;i++){const a=j*(nA+1)+i,d=a+nA+1;S.i.push(a,a+1,d+1,a,d+1,d)}
  for(const q of malhas(K.C,o,K.M,K.G)){q.name="chao";q.frustumCulled=false}
  return(x,z)=>{const r=H(x,z);let j=0;while(j<n-2&&Rr[j+1]<r)j++;const f=clamp((r-Rr[j])/(Rr[j+1]-Rr[j]),0,1);let t=Math.atan2(z,x)/2/Math.PI*nA;if(t<0)t+=nA;const i=t|0,g=t-i,a=at(j,i)*(1-g)+at(j,i+1)*g,b=at(j+1,i)*(1-g)+at(j+1,i+1)*g;return a+(b-a)*f}}

/* nunatak: pico de granito com neve nas partes deitadas; névoa da distância já na cor */
export function nunatak(o,x,z,r,h,y0=-4,se=1,op={}){const R=sorte(se*7919+13),n=(op.n||14)*2,m=(op.m||7)*2,qx=(R()-.5)*r*.3,qz=(R()-.5)*r*.3,f0=R()*9,f1=R()*9,d0=H(x,z),hz=suave(300,2100,d0)*.78,k5=3+(R()*3|0),P=[],rg=v=>1-Math.abs(Math.sin(v));
  for(let j=0;j<=m;j++)for(let i=0;i<n;i++){const t=j/m,a=i/n*2*Math.PI,ca=Math.cos(a),sa=Math.sin(a),cr=.55*rg(a*k5/2+f0+t*.9)+.28*rg(a*k5+f1-t*2.1)+.17*rg(a*k5*2.2+f0*2+t*5),b=Math.pow(1-t,1.18),w=j===m?.01:r*b*(.62+.52*cr+.10*(R()-.5)),de=Math.sin(t*19+Math.sin(a*2+f0)*2)*.022*(j>0&&j<m);P.push([x+qx*t+ca*w,y0+(h-y0)*Math.min(1,t+de+(j&&j<m?(cr-.5)*.10*(1-t)+(R()-.5)*.035:0)),z+qz*t+sa*w])}
  const at=(j,i)=>P[Math.max(0,Math.min(m,j))*n+(i+n)%n],S=o.k("nev"),b0=S.p.length/3;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const p=at(j,i),a=at(j-1,i),d=at(j+1,i),q=at(j,i-1),e=at(j,i+1),u=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],v=[e[0]-q[0],e[1]-q[1],e[2]-q[2]];let N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=H(...N)||1;N=N.map(t=>t/l);if(N[1]<0)N=N.map(t=>-t);
    const s=Math.max(0,N[0]*SOL[0]+N[1]*SOL[1]+N[2]*SOL[2]),f=p[1]/h,ne=suave(.50,.68,N[1]+.13*Math.sin(p[0]*.19/Math.max(1,r/90)+p[1]*.11)+.07*(R()-.5)+(1-f)*.06),fa=.5+.5*Math.sin(p[1]*.16+Math.sin(p[0]*.03+f0)*2.2),ro=mist(op.ro||[.43,.35,.31],op.rc||[.63,.52,.45],fa*.6+R()*.4),c0=mist(ro,[.96,.975,1],ne),lu=[.58+.70*s,.64+.60*s,.78+.42*s],c=mist(c0.map((t,k)=>Math.min(1,t*lu[k])),[.80,.875,.945],Math.min(1,hz+(1-f)*.10));o.v(S,p,N,(p[0]*.8+p[1]*.55)/7,(p[2]*.8+p[1]*.62)/7,c)}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=b0+j*(n+1)+i,d=a+n+1;S.i.push(a,d+1,a+1,a,d,d+1)}}
/* pedra solta */
export function pedra(o,x,z,r,y=0,se=1,co=[.46,.38,.34]){const R=sorte(se*31+7),n=7,A=[];for(const[k,t]of[[1.02,-.1],[.96,.34],[.6,.72]]){const L=[];for(let i=0;i<n;i++){const a=i/n*6.283;L.push([x+Math.cos(a)*r*k*(.78+R()*.42),y+r*t*(.8+R()*.3),z+Math.sin(a)*r*k*(.78+R()*.42)])}A.push(L)}A.push(Array.from({length:n},()=>[x+r*.1,y+r*.9,z]));pele(o,"nev",A,(p,j)=>mist(co,NE,j===3?.75:j===2?.3:0),{dentro:0})}

/* ---------- avião de esquis: bimotor clássico de asa baixa, turbinas, sem marca. Nariz em -z, piso da cabine em y = 2,35 ---------- */
export const PISO=2.35;
const circ=(z,y,rx,ry,n=18)=>Array.from({length:n},(_,i)=>{const a=-i/n*2*Math.PI;return[Math.cos(a)*rx,y+Math.sin(a)*ry,z]});
const aero=(x,y,z,c,e)=>{const P=[[0,0],[.03,.5],[.12,.9],[.3,1],[.55,.78],[.8,.38],[1,.03],[.8,-.14],[.45,-.38],[.15,-.5],[.03,-.34]];return P.map(([t,h])=>[x,y+h*e*c,z+t*c])};
export function asaMotor(o,op={}){const L=op.cor||LA,B=[.94,.95,.96];
  for(const s of[1,-1]){const A=[aero(op.raiz||0,2.25,-2.95,4.5,.085),aero(4.3,2.28,-2.9,4.35,.08),aero(8.5,2.66,-2.05,3.1,.075),aero(11.6,2.94,-1.42,2.2,.071),aero(11.64,2.945,-1.41,2.19,.071),aero(14.3,3.19,-.72,1.05,.05),aero(14.5,3.2,-.35,.3,.02)].map(r=>r.map(p=>[p[0]*s,p[1],p[2]]));pele(o,"liso",A,(p,j)=>j>=4?L:B,{dentro:s>0});
    const x=2.85*s,N=[[-5.55,2.5,.30,.30],[-5.3,2.5,.46,.44],[-4.7,2.5,.60,.62],[-3.6,2.46,.68,.72],[-2.2,2.4,.66,.68],[-.6,2.34,.5,.5],[.9,2.28,.22,.28],[1.4,2.26,.02,.03]].map(q=>circ(q[0],q[1],q[2],q[3],14).map(p=>[p[0]+x,p[1],p[2]]));pele(o,"liso",N,(p,j)=>j<2?[.30,.31,.33]:j===2?L:B);
    for(const q of[-1,1])o.tub("liso",[[x+q*.5,2.62,-4.1],[x+q*.72,2.66,-3.8],[x+q*.76,2.68,-3.3]],.10,7,[.26,.24,.23]);
    /* cone da hélice */{const P=[[.01,-6.02],[.14,-5.92],[.22,-5.72],[.24,-5.5]].map(q=>circ(q[1],2.5,q[0],q[0],10).map(p=>[p[0]+x,p[1],p[2]]));pele(o,"liso",P,[.75,.77,.79])}
    if(op.helice!==false)for(let i=0;i<5;i++){const a=i/5*6.283+.3*s,c=Math.cos(a),d=Math.sin(a),K=[];for(const[r,w,t]of[[.18,.07,.05],[.7,.15,.04],[1.4,.16,.025],[1.95,.10,.012]])K.push([[-w,-t],[w,-t*.4],[w,t*.4],[-w,t]].map(([u,v])=>[x+c*r-d*u,2.5+d*r+c*u,-5.66+v]));pele(o,"liso",K,(p,j)=>j===3?[.95,.78,.16]:[.12,.12,.13]);o.q("liso",K[3][0],K[3][1],K[3][2],K[3][3],[.95,.78,.16])}}}
export function aviao(o0,op={}){const o=new Obra,L=op.cor||LA,B=[.94,.95,.96],VD=[.10,.15,.20];
  const F=[[-7.72,3.06,.03,.03],[-7.5,3.06,.36,.34],[-7,3.07,.66,.64],[-6.35,3.1,.90,.88],[-5.95,3.2,1.0,1.0],[-5.35,3.3,1.12,1.18],[-4.6,3.32,1.2,1.28],[-3.4,3.32,1.24,1.3],[0,3.32,1.25,1.3],[3.4,3.33,1.25,1.29],[5.4,3.36,1.19,1.24],[7.6,3.55,.95,1.02],[10,3.8,.60,.7],[12,4.0,.27,.38],[12.9,4.08,.03,.05]];
  pele(o,"liso",F.map(q=>circ(...q,28)),(p,j,i,N)=>{const y=p[1]-F[j][1];if(j>=4&&j<=5&&N[1]>.28&&N[1]<.86)return VD;return y<-.18*F[j][3]/1.3?L:y<.02?[.16,.20,.28]:B});
  for(const s of[-1,1])for(let i=0;i<7;i++){const z=-3.35+i*1.25;if(s<0&&i===6)continue;const w=.27,A=(y,Z)=>{const t=Math.sqrt(Math.max(0,1-((y-3.32)/1.3)**2))*1.25+.012;return[s*t,y,Z]},P=[A(3.23,z-s*-w),A(3.23,z+s*-w),A(3.73,z+s*-w),A(3.73,z-s*-w)];o.q("liso",P[1],P[0],P[3],P[2],VD,9,1,{cor:(p,a,b)=>mist(VD,[.45,.62,.74],b*.7)})}
  asaMotor(o,op);
  /* cauda */for(const s of[1,-1]){const A=[aero(0,4.15,9.3,3,.06),aero(2.3,4.15,9.9,2.1,.06),aero(3.9,4.15,10.55,1.05,.05),aero(4.05,4.15,10.9,.3,.02)].map(r=>r.map(p=>[p[0]*s,p[1],p[2]]));pele(o,"liso",A,(p,j)=>j>1?L:B,{dentro:s>0})}
  {const f=(y,z,c,e)=>aero(0,0,z,c,e).map(p=>[p[1],y,p[2]]),A=[f(3.9,8.3,4.4,.035),f(4.9,9.35,3.4,.045),f(6.1,10.25,2.4,.045),f(6.9,11,1.45,.04),f(7.15,11.5,.5,.02)];pele(o,"liso",A,(p,j)=>j>1?L:B)}
  /* esquis e pernas */for(const s of[-1,1]){const x=2.85*s;o.alm("liso",x,0,-2.1,.78,.1,2.9,.05,[.80,.82,.84],{sombra:0});o.tub("liso",[[x-.36,.06,-3.4],[x-.3,.14,-3.8],[x-.2,.34,-4.1]],.05,6,[.8,.82,.84]);o.tub("liso",[[x+.36,.06,-3.4],[x+.3,.14,-3.8],[x+.2,.34,-4.1]],.05,6,[.8,.82,.84]);for(const q of[-.28,.28])o.tub("liso",[[x+q,.1,-2],[x+q,1.9,-2.5]],.055,7,[.62,.64,.67]);o.tub("liso",[[x,.1,-1.2],[x,1.9,-.9]],.045,6,[.5,.52,.55])}
  o.tub("liso",[[0,2.72,11],[0,3.7,10.5]],.07,7,[.6,.62,.65]);o.alm("liso",0,2.62,11.1,.34,.08,1.1,.04,[.8,.82,.84],{sombra:0});
  /* porta traseira esquerda, aberta, com a luz quente da cabine */{const A=(y,z)=>{const t=Math.sqrt(Math.max(0,1-((y-3.34)/1.28)**2))*1.225+.03;return[-t,y,z]};const P=[A(2.38,4.15),A(2.38,5.35),A(3.3,5.35),A(3.3,4.15)],U=[A(3.3,4.15),A(3.3,5.35),A(4.1,5.35),A(4.1,4.15)];o.q("luz",P[0],P[1],P[2],P[3],[.62,.44,.26],9,1,{cor:(p,a,b)=>mist([.30,.20,.13],[.72,.52,.32],b)});o.q("luz",U[0],U[1],U[2],U[3],[.8,.6,.38],9,1,{cor:(p,a,b)=>mist([.72,.52,.32],[.95,.78,.52],b)});
    o.tub("liso",[P[0],P[1],U[1],U[2],U[3],U[0],P[0]],.03,5,[.5,.52,.55]);o.cx3("liso",-1.34,2.38,6.02,.05,1.72,1.22,B,{sem:"",a:-.04});o.cx3("liso",-1.345,2.38,6.02,.05,.42,1.2,L,{sem:"",a:-.04})}
  inclina(o,Math.asin(2.62/13.2),0,-2.1);
  /* escada: do chão à soleira */const so=soleira();for(let i=0;i<4;i++){const t=(i+.5)/4;o.cx3("mad",-1.5-.9*(1-t),so.y*t-.03,so.z,.3,.05,.95,MA,{sem:"",sombra:0})}for(const q of[-.5,.5])o.tub("liso",[[-2.5,0,so.z+q],[-1.35,so.y,so.z+q]],.03,6,[.55,.57,.6]);
  junta(o0,o)}
/* soleira da porta já com o avião sentado na bequilha */
export function soleira(){const a=Math.asin(2.62/13.2),c=Math.cos(a),s=Math.sin(a),y=2.38,z=4.75+2.1;return{y:y*c-z*s,z:-2.1+y*s+z*c}}
/* ao pé da escada, em coordenadas do lugar; rumo de quem desce */
export function pePorta(A){const z=soleira().z,c=Math.cos(A.a),s=Math.sin(A.a),x=-3.3;return{x:A.x+x*c+z*s,z:A.z-x*s+z*c,yaw:A.a+Q}}
/* o jogador não atravessa o avião */
export function bateAviao(A,x,z,m){const d=x-A.x,e=z-A.z,c=Math.cos(A.a),s=Math.sin(A.a),a=d*c-e*s,b=d*s+e*c;if(Math.abs(a)<1.35+m&&b>-7.8-m&&b<9.5+m)return true;if(b>2&&b<9)return false;if(Math.abs(Math.abs(a)-2.85)<.75+m&&b>-6.2-m&&b<1.2+m)return true;return false}

/* ---------- cúpulas habitáveis: casca por fora, sala por dentro, porta que abre sozinha ---------- */
/* F: perfil [raio, altura] de baixo para cima; piso; jan: meia abertura da janela em rad; js: faixa do perfil envidraçada [de, até]; esp: vidro espelhado */
export function casca(o,F,N=44){const t0=.62/F.r,A=[];for(let i=0;i<=N;i++)A.push(Math.PI+t0+(2*Math.PI-2*t0)*i/N);return A.map(t=>t-2*Math.PI)}
const pf=(F,j,t,d=0)=>{const r=Math.max(.01,F.p[j][0]-d);return[Math.sin(t)*r,F.p[j][1]-(j>F.p.length-4?d*.8:0),-Math.cos(t)*r]};
const naJan=(F,j,t)=>Math.abs(t)<F.jan&&j>=F.js[0]&&j<F.js[1];
const fecho=(F,o,d,dentro,co)=>{/* topo da porta: a casca continua acima do vão */const t0=.62/F.r,S=[];for(let j=F.pv;j<F.p.length;j++){const L=[];for(let i=0;i<=4;i++)L.push(pf(F,j,Math.PI-t0+2*t0*i/4,d));S.push(L)}pele(o,"liso",S,co,{fecha:false,dentro})};
export function podFora(o,F,co){const A=casca(o,F),n=F.p.length,R=F.p.map((_,j)=>A.map(t=>pf(F,j,t)));
  pele(o,"liso",R,(p,j,i)=>{const c=typeof co==="function"?co(p,j,A[i]):co;return c},{fecha:false,pula:(j,i)=>naJan(F,j,(A[i]+A[i+1])/2)});fecho(F,o,0,0,co);
  /* vestíbulo */const w=.62,h=F.piso+2.16,z0=F.r-.55,z1=F.zv,c=F.cv||[.86,.88,.90];o.q("liso",[w,0,z1],[w,0,z0],[w,h,z0],[w,h,z1],c);o.q("liso",[-w,0,z0],[-w,0,z1],[-w,h,z1],[-w,h,z0],c);o.q("liso",[-w,h,z1],[w,h,z1],[w,h,z0],[-w,h,z0],mist(c,NE,.6));o.q("liso",[-w,h-.16,z1],[w,h-.16,z1],[w,h,z1],[-w,h,z1],c);for(const s of[-1,1])o.cx3("liso",s*(w-.06),0,z1-.03,.13,h,.08,mist(c,FE,.5),{sombra:0,sem:""});
  /* degraus */const q=Math.max(1,Math.round(F.piso/.17));for(let i=0;i<q;i++)o.cx3("mad",0,F.piso*(q-i)/(q+1)-.05,z1+.18+i*1.2/q,1.3,.06,1.1/q+.06,MA,{sem:"",sombra:0});
  /* lampiões */for(const s of[-1,1]){o.cx3("liso",s*.84,F.piso+1.5,z1-.02,.1,.03,.1,FE,{sombra:0});o.cx3("luz",s*.84,F.piso+1.53,z1-.02,.08,.16,.08,[1,.85,.55],{sem:"",sombra:0})}
  /* pés */if(F.pes)for(let i=0;i<F.pes;i++){const t=(i+.5)/F.pes*6.283,a=[Math.sin(t)*F.p[1][0]*.86,F.p[1][1]+.1,-Math.cos(t)*F.p[1][0]*.86],b=[Math.sin(t)*F.p[1][0]*1.02,0,-Math.cos(t)*F.p[1][0]*1.02];o.tub("liso",[a,b],.07,7,[.55,.57,.60]);o.cil("liso",b[0],-.03,b[2],.24,.2,.08,10,[.5,.52,.55])}}
/* vidro visto de fora: espelho do céu, da serra e da neve */
export function vidroFora(o,F){const A=casca(o,F),S=[];for(let j=F.js[0];j<=F.js[1];j++)S.push(A.filter(t=>Math.abs(t)<F.jan+.08).map(t=>pf(F,j,t,-.015)));const L=A.filter(t=>Math.abs(t)<F.jan+.08);
  pele(o,"liso",S,(p,j,i,N)=>{const y=-N[1]*1.5+.18+.10*Math.sin(p[0]*3+p[2]*2.1),c=y<-.06?[.80,.86,.92]:y<.07?[.38,.36,.38]:mist([.74,.85,.94],[.22,.42,.68],Math.min(1,y*1.3));return mist(c,[.10,.16,.22],.24)},{fecha:false,pula:(j,i)=>!naJan(F,F.js[0]+j,(L[i]+L[i+1])/2)})}
/* sala: casca por dentro, piso, vidro claro e caixilhos */
export function podDentro(o,F,co,pi){const A=casca(o,F),d=.13,R=F.p.map((_,j)=>A.map(t=>pf(F,j,t,d)));pele(o,F.forro||"liso",R,(p,j,i)=>typeof co==="function"?co(p,j,A[i]):co,{fecha:false,dentro:1,uv:(p,j,i)=>[A[i]*F.r/1.6,p[1]/1.6],pula:(j,i)=>F.p[j+1][1]<F.piso||naJan(F,j,(A[i]+A[i+1])/2)});fecho(F,o,d,1,co);
  const V=[];for(let j=F.js[0];j<=F.js[1];j++)V.push(A.filter(t=>Math.abs(t)<F.jan+.08).map(t=>pf(F,j,t,d*.5)));const L=A.filter(t=>Math.abs(t)<F.jan+.08);pele(o,"vid",V,[.66,.80,.90],{fecha:false,pula:(j,i)=>!naJan(F,F.js[0]+j,(L[i]+L[i+1])/2)});
  const k=L.map((t,i)=>i).filter(i=>i<L.length-1&&naJan(F,F.js[0],(L[i]+L[i+1])/2)),i0=k[0],i1=k[k.length-1]+1,cx=F.cx||[.90,.91,.92];for(let i=i0;i<=i1;i++){if(i!==i0&&i!==i1&&(i-i0)%F.cada)continue;const P=[];for(let j=F.js[0];j<=F.js[1];j++)P.push(pf(F,j,L[i],d*.6));o.tub("liso",P,.028,5,cx)}for(let j=F.js[0];j<=F.js[1];j++)if(j===F.js[0]||j===F.js[1]||F.hor&&F.hor.includes(j)){const P=[];for(let i=i0;i<=i1;i++)P.push(pf(F,j,L[i],d*.6));o.tub("liso",P,j===F.js[0]||j===F.js[1]?.045:.024,5,cx)}
  /* piso em gomos e corredor da porta */{const S=o.k("mad"),n=40,r=F.ri+.1,b=S.p.length/3,y=F.piso;for(const q of[0,.33,.66,1])for(let i=0;i<=n;i++){const t=i/n*6.283;o.v(S,[Math.sin(t)*r*q,y,Math.cos(t)*r*q],[0,1,0],Math.cos(t)*r*q/2,Math.sin(t)*r*q/2,pi||mist(ME,MA,.55))}for(let j=0;j<3;j++)for(let i=0;i<n;i++){const a=b+j*(n+1)+i,e=a+n+1;S.i.push(a,e,e+1,a,e+1,a+1)}}
  const w=.56,y=F.piso,z0=F.r-.75,z1=F.zv-.02,h=y+2.08,cv=F.cf||[.84,.80,.74];o.q("mad",[-w,y,z1],[w,y,z1],[w,y,z0-.4],[-w,y,z0-.4],mist(ME,MA,.4),.6,1.4);o.q("liso",[w,y,z0],[w,y,z1],[w,h,z1],[w,h,z0],cv,.6);o.q("liso",[-w,y,z1],[-w,y,z0],[-w,h,z0],[-w,h,z1],cv,.6);o.q("liso",[-w,h,z0],[w,h,z0],[w,h,z1],[-w,h,z1],cv,.6);
  for(const s of[-1,1])o.cx3("liso",s*(w+.04),y,z0-.02,.1,2.16,.12,cx,{sombra:0,sem:""});o.cx3("liso",0,y+2.08,z0-.02,w*2+.18,.1,.12,cx,{sombra:0,sem:""})}

/* vila: várias cúpulas de um ou mais tipos. Uma sala só por tipo, que aparece na cúpula mais próxima */
export class Vila{
  constructor(K){this.K=K;this.t={};this.c=[];this.porta=null}
  /* tipo pronto: F (perfil), G (grupo da sala), as (assentos), ob (móveis) */
  async tipo(n,F,sala,luz){const K=this.K,o=new Obra,G=new K.T.Group;G.name="sala_"+n;sala(o);await assa(o,luz.L,luz.A,null,K.pausa,{luz:1,vid:1,bri:1});malhas(K.C,o,K.I,G);G.visible=false;K.G.add(G);this.t[n]={F,G,as:o.as,ob:o.ob,de:null}}
  add(n,x,z,a){const F=this.t[n].F,T=this.K.T;if(!this.pg){const o=new Obra;o.cx3("mad",.5,0,0,1,2.0,.055,ME,{sem:"",sombra:0});for(const y of[.25,1.1])o.cx3("mad",.5,y,0,.74,.62,.075,MA,{sem:"",sombra:0});o.bola("liso",.9,1,.07,.035,8,[.85,.68,.36]);o.bola("liso",.9,1,-.07,.035,8,[.85,.68,.36]);banho(o);const g=new T.Group;malhas(this.K.C,o,this.K.M,g);this.pg=g.children.slice()}
    const p=new T.Group,c={n,x,z,a,F,k:0,p};for(const q of this.pg){const m=new T.Mesh(q.geometry,q.material);p.add(m)}p.position.set(...this.de(c,-.5,F.zv-.06,F.piso+.02));p.rotation.y=a;this.K.G.add(p);this.c.push(c);return c}
  de(c,a,b,y=0){const C=Math.cos(c.a),s=Math.sin(c.a);return[c.x+a*C+b*s,y,c.z-a*s+b*C]}
  la(c,x,z){const d=x-c.x,e=z-c.z,C=Math.cos(c.a),s=Math.sin(c.a);return[d*C-e*s,d*s+e*C]}
  /* 1 dentro da sala, 2 no corredor, 3 na escada, 0 fora */
  onde(c,a,b){const F=c.F;if(H(a,b)<F.ri)return 1;if(b>0&&Math.abs(a)<.62&&b<F.zv&&b>F.ri-.4)return 2;if(Math.abs(a)<.75&&b>=F.zv&&b<F.zv+1.35)return 3;return 0}
  chao(x,z,h){for(const c of this.c){const[a,b]=this.la(c,x,z),q=this.onde(c,a,b);if(q===1||q===2)return c.F.piso;if(q===3)return h+(c.F.piso-h)*(1-(b-c.F.zv)/1.35)}return h}
  dentro(x,z){for(const c of this.c){const[a,b]=this.la(c,x,z);if(this.onde(c,a,b)%3)return c}return null}
  bate(x,z,cam){const m=cam?.16:.3;for(const c of this.c){const[a,b]=this.la(c,x,z),F=c.F,r=H(a,b);if(r>F.zv+1.6)continue;if(b>F.ri-.5&&b<F.zv+.12&&Math.abs(a)<.56){if(Math.abs(a)>.56-(cam?.08:.2))return true;if(!cam&&Math.abs(b-F.zv)<.28&&c.k<.55)return true;if(cam&&b>F.zv-.1&&c.k<.3)return true;continue}
      if(r<F.ri-m){if(!cam)for(const q of this.t[c.n].ob)if(Math.abs(a-q[0])<q[2]+.22&&Math.abs(b-q[1])<q[3]+.22)return true;continue}if(r<F.r+m)return true;if(Math.abs(a)<.62+m&&b>0&&b<F.zv+(cam?0:.02))return true}return false}
  bancos(){const L=[];for(const n in this.t){const t=this.t[n];if(!t.G.visible||!t.de)continue;for(const q of t.as){const p=this.de(t.de,q[0],q[2]);L.push([p[0],q[1],p[2],q[3]+t.de.a])}}return L}
  anda(dt,x,z){for(const n in this.t){const t=this.t[n];let m=1e9,b=null;for(const c of this.c)if(c.n===n){const d=H(x-c.x,z-c.z);if(d<m){m=d;b=c}}const v=m<(t.F.ver||16);if(t.G.visible!==v)t.G.visible=v;if(v&&t.de!==b){t.de=b;t.G.position.set(b.x,0,b.z);t.G.rotation.y=b.a}}
    for(const c of this.c){const[a,b]=this.la(c,x,z),perto=H(a,b-c.F.zv)<2.1,k=c.k;c.k=clamp(k+(perto?dt*1.9:-dt*1.2),0,1);if(c.k!==k){const q=suave(0,1,c.k);c.p.rotation.y=c.a+q*1.65;if(!k&&this.som)this.som(1)}const v=H(x-c.x,z-c.z)<130;if(c.p.visible!==v)c.p.visible=v}}}

/* montinhos de neve soprada */
export function montes(o,R,n,r0,r1,livre,co=NE){for(let i=0,t=0;i<n&&t<n*5;t++){const a=R()*6.283,r=r0+R()*(r1-r0),x=Math.cos(a)*r,z=Math.sin(a)*r;if(livre&&!livre(x,z))continue;i++;const l=1+R()*2.4,h=.10+R()*.3;o.tor("nev",x,-.04,z,[[l,0],[l*.7,h*.6],[l*.32,h*.95],[.001,h]],9,co,{e:1.5,sx:1.7,sz:.7,a:.7+R()*.5})}}
/* trilha de tábuas entre dois pontos */
export function tabuas(o,x0,z0,x1,z1,w=1.3){const l=H(x1-x0,z1-z0),n=Math.round(l/.36),a=Math.atan2(x1-x0,z1-z0);for(let i=0;i<n;i++){const t=(i+.5)/n;o.cx3("mad",x0+(x1-x0)*t,-.01,z0+(z1-z0)*t,w,.05,.3,mist(MA,ME,.25+.3*(i&1)),{a,sombra:0,e:1.3})}}
/* taça, mesa e garrafa */
export function mesa(o,x,y,z,r=.42,c=ME){o.cil("mad",x,y,z,.16,.05,.05,12,c);o.cil("mad",x,y+.05,z,.045,.045,.36,8,c);o.cil("mad",x,y+.41,z,r,r,.05,20,c,{sombra:1});for(let i=0;i<3;i++){const t=i*2.1;o.cil("liso",x+Math.cos(t)*r*.55,y+.46,z+Math.sin(t)*r*.55,.03,.03,.005,8,[.9,.94,.97]);o.tor("liso",x+Math.cos(t)*r*.55,y+.465,z+Math.sin(t)*r*.55,[[.004,0],[.004,.06],[.026,.09],[.024,.16]],8,[.96,.88,.62])}}
/* poltrona com pele */
export function poltrona(o,x,z,a,y,c){o.em(x,z,a,()=>{o.alm("tec",0,y+.12,0,.74,.3,.72,.1,c,{e:.6,bate:1});o.alm("tec",0,y+.3,.32,.74,.62,.2,.09,c,{e:.6});for(const s of[-1,1])o.alm("tec",s*.36,y+.28,.02,.14,.32,.66,.06,c,{e:.6});o.alm("pel",0,y+.4,-.04,.52,.1,.56,.05,[.93,.9,.84],{e:.5,sombra:0});for(const s of[-1,1])for(const q of[-.26,.26])o.cil("mad",s*.28,y,q,.025,.03,.13,6,ME);o.senta(0,.0,0,y+.5)})}

/* fecha o lugar: assa o sol, sobe as malhas e devolve o que o jogo usa. D: o (obra), V (vila), h (chão), AV (avião), vidro(o) (peças que já têm cor final),
   lim (raio do passeio), bate(x,z,m,cam), chao(x,z,y), bancos [[x,y,z,rumo]], gente [pessoa], acoes(x,z,A), serve [[x,z,raio]], falas [[x,z,raio,[códigos]]], anda(t,dt,alvo,noite), fim() */
export async function fecha(K,D){const{C,T,M,G,V}=K.vila?{...K,V:K.vila}:{...K,V:null},o=D.o,AV=D.AV;
  o.em(AV.x,AV.z,AV.a,()=>aviao(o));await K.pausa();banho(o,{luz:1,vid:1,bri:1});if(D.cor)D.cor(o);if(D.vidro){const q=new Obra;D.vidro(q);K.vd=K.M.liso.clone();malhas(C,q,{liso:K.vd},G)}const f=new T.Group;f.name="fora";malhas(C,o,M,f);G.add(f);await K.pausa();
  const nv=soprada(T,C.leve);G.add(nv);
  for(const s of D.gente||[]){const y=s.y===undefined?(V?V.chao(s.at[0],s.at[1],D.h(s.at[0],s.at[1])):D.h(s.at[0],s.at[1])):s.y,d=V&&V.dentro(s.at[0],s.at[1]);const e=await K.pessoa({...s,y},d?{a:[.66,.60,.56],s:[.40,.35,.30],d:[.2,1,.4]}:null);e.dentro=!!d;e.g.visible=true}
  const pe=pePorta(AV),lim=D.lim||112;
  const R={raiz:G,K,AV,porta:pe,tri:o.tri(),som:D.som||null,
    chao:(x,z)=>{let y=D.h(x,z);if(D.chao)y=D.chao(x,z,y);return V?V.chao(x,z,y):y},
    bate:(x,z,cam)=>{const m=cam?.12:.32;if(Math.hypot(x,z)>lim)return!cam;if(bateAviao(AV,x,z,m))return true;if(V&&V.bate(x,z,cam))return true;if(D.bate&&D.bate(x,z,m,cam))return true;if(!cam)for(const e of K.gente)if(e.mode!=="walk"&&Math.hypot(x-e.a.position.x,z-e.a.position.z)<.55)return true;return false},
    bancos:()=>(V?V.bancos():[]).concat(D.bancos||[]),
    dentro:(x,z)=>V&&V.dentro(x,z)||D.dentro&&D.dentro(x,z)?1:0,
    acoes:(x,z,A)=>{if(D.acoes)D.acoes(x,z,A)},
    serve:(x,z)=>(D.serve||[]).some(q=>Math.hypot(x-q[0],z-q[1])<q[2]),
    falas:(x,z)=>{for(const q of D.falas||[])if(Math.hypot(x-q[0],z-q[1])<q[2])return q[3];return null},
    anda:(t,dt,a,n)=>{noite(K,n);const d=R.dentro(a[0],a[1]);nv.visible=!d;nv.userData.U.uT.value=t%3600;nv.userData.U.uC.value.set(a[0],0,a[1]);nv.userData.U.uK.value.setRGB(...(n?[.3,.36,.48]:[1,1,1]));if(V)V.anda(dt,a[0],a[1]);for(const e of K.gente){const q=Math.hypot(e.a.position.x-a[0],e.a.position.z-a[1]),v=q<(e.dentro?20:90);if(e.g.visible!==v)e.g.visible=v;if(v&&q<50||!e.ok){e.ok=1;if(e.mode==="seat")e.grava();else e.anda(t,dt,a)}}if(D.anda)D.anda(t,dt,a,n,d)},
    dispose:()=>{if(D.fim)D.fim();K.fim()}};
  return R}
