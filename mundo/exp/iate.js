/* Iate de expedição: catamarã de 21,2 x 8,1 m com três conveses para andar, passadiço panorâmico fechado e plataforma de mergulho.
   Eixos do barco: x para boreste, y para cima (0 = linha d'água), z para a popa (a proa fica em -z). Sem marcas. */
import{Obra,mat,junta,tela}from"./base.js";
const DP=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,su=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const BR=[.95,.955,.95],CZ=[.20,.225,.25],TK=[.72,.55,.37],MD=[.42,.30,.20],CR=[.86,.82,.74],AZ=[.12,.24,.34],IN=[.74,.76,.78];
export const PISO={cab:-.42,sal:1.55,fly:4.15};
/* onde se pode andar em cada convés: retângulos [x0,z0,x1,z1]; rampas ligam os níveis */
const ANDA={sal:[[-3.0,-3.9,3.0,5.35],[-3.85,5.0,3.85,8.7],[-3.95,-4.8,-3.25,5.4],[3.25,-4.8,3.95,5.4],[-3.6,-9.0,3.6,-4.45],[-3.2,8.4,3.2,8.95]],
  fly:[[-2.55,-2.9,2.55,4.3]],cab:[[-3.75,-6.2,-1.95,1.4],[1.95,-6.2,3.75,1.4]],plat:[[-3.3,8.7,3.3,11.3]]};
const MOV={sal:[[-2.95,-1.2,-1.55,2.2],[1.75,-3.7,3.05,-.9],[-1.0,-3.9,1.0,-3.0],[-1.9,6.3,1.9,7.5],[-2.2,-7.9,2.2,-5.9]],
  fly:[[-.75,-2.9,.75,-1.62],[-2.55,1.2,-1.35,4.3]],cab:[[-3.75,-6.2,-2.6,-3.4],[2.6,-6.2,3.75,-3.4]],plat:[]};
/* escadas: [convés de baixo, de cima, x0, x1, z de baixo, z de cima] */
const ESC=[["sal","fly",1.55,2.55,1.0,3.6],["cab","sal",-2.95,-2.0,-1.0,-3.6],["cab","sal",2.0,2.95,-1.0,-3.6],["plat","sal",-3.3,-2.2,9.6,8.5],["plat","sal",2.2,3.3,9.6,8.5]];
function atlas(C){return tela(C,512,512,c=>{c.fillStyle="#000";c.fillRect(0,0,512,512);let s=5;const R=()=>(s=s*16807%2147483647)/2147483647;
  c.fillStyle="#fff";c.fillRect(256,128,64,128);/* branco: ponto padrão da cor lisa */
  for(let x=0;x<128;x+=10){const v=214+R()*26|0;c.fillStyle=`rgb(${v},${v-4},${v-10})`;c.fillRect(x,0,9,128);c.fillStyle="#3a3027";c.fillRect(x+9,0,1,128);for(let i=0;i<6;i++){c.fillStyle=`rgba(90,60,30,${R()*.14})`;c.fillRect(x+R()*8,R()*110,1,8+R()*30)}}
  c.fillStyle="#e9e5dc";c.fillRect(128,0,128,128);for(let i=0;i<700;i++){c.fillStyle=`rgba(${R()<.5?"255,255,255":"70,60,50"},${R()*.09})`;c.fillRect(128+R()*126,R()*126,2,2)}for(let y=31;y<128;y+=32){c.fillStyle="rgba(60,50,40,.35)";c.fillRect(128,y,128,1.5)}
  for(let i=0;i<128;i++){const v=150+Math.sin(i*.35+Math.sin(i*.11)*4)*22+R()*10|0;c.fillStyle=`rgb(${v},${v*.86|0},${v*.72|0})`;c.fillRect(256,i,128,1)}
  c.fillStyle="#d8dde0";c.fillRect(384,0,128,128);for(let y=0;y<128;y+=16){c.fillStyle="#aeb6bb";c.fillRect(384,y,128,1);c.fillRect(384+y,0,1,128)}
  c.fillStyle="#f6f1e6";c.fillRect(400,128,64,64);c.fillStyle="#ffe3b0";c.fillRect(400,384,64,64);
  /* relógios e botões do console */
  c.fillStyle="#15191d";c.fillRect(0,128,256,64);for(let i=0;i<22;i++){const x=10+i*11;c.fillStyle="#2b3238";c.fillRect(x,138,8,8);c.fillRect(x,152,8,8);c.fillStyle=i%5?"#7fd6a0":"#ffb04a";c.fillRect(x+2,394,4,3);c.fillRect(x+2,408,4,3);c.fillRect(x+2,140,4,2)}});}
const U=(x,y,w,h)=>[x/512,1-(y+h)/512,(x+w)/512,1-y/512],DECK=U(1,1,126,126),TEC=U(129,1,126,126),MAD=U(257,1,126,126),ACO=U(385,1,126,126),LUZ=U(404,132,56,56),BOT=U(2,130,252,60);
/* cascos: seções ao longo do comprimento, lisas e com quina de planeio */
function cascos(o){const Z=[-10.6,-9.4,-7.6,-5,-1,4,9.0],W=[.03,.42,.80,1.06,1.16,1.18,1.18],K=[.55,-.12,-.62,-.88,-1.0,-1.0,-.94],Q=[1.15,.5,.12,-.12,-.25,-.28,-.28],T=[2.02,1.96,1.86,1.72,1.55,1.5,1.45];
  for(const l of[-1,1]){const X=l*2.87,p=(i,k)=>{const w=W[i];return k===0?[X,K[i],Z[i]]:k===1?[X+w*.93,Q[i],Z[i]]:k===2?[X+w,Q[i]+.16,Z[i]]:k===3?[X+w*1.02,T[i],Z[i]]:k===4?[X-w*1.02,T[i],Z[i]]:k===5?[X-w,Q[i]+.16,Z[i]]:[X-w*.93,Q[i],Z[i]]},cor=k=>k===0||k===6?[.13,.17,.22]:k===1||k===5?[.72,.74,.76]:BR;
    for(let i=0;i<6;i++)for(let k=0;k<7;k++){if(k===3)continue;const a=k,b=(k+1)%7;o.q("c",p(i,b),p(i,a),p(i+1,a),p(i+1,b),cor(k),6)}
    /* espelho de popa */
    o.q("c",p(6,6),p(6,1),p(6,3),p(6,4),BR);o.q("c",p(6,0),p(6,1),p(6,6),p(6,0),[.13,.17,.22]);
    /* faixa de vidro e filete no costado */
    for(const s of[-1,1]){const x=i=>X+s*W[i]*1.03;const f=(i,h)=>[x(i),h,Z[i]];for(let i=2;i<5;i++){const A=f(i,.86),B=f(i+1,.86),D=f(i+1,1.24),E=f(i,1.24);s>0?o.q("c",B,A,E,D,[.05,.07,.09]):o.q("c",A,B,D,E,[.05,.07,.09])}}
    for(let i=0;i<6;i++){const A=p(i,3),B=p(i,4),D=p(i+1,4),E=p(i+1,3);o.q("c",B,A,E,D,BR)}}
  /* ponte entre os cascos */
  o.q("c",[-1.9,.72,-7.4],[1.9,.72,-7.4],[1.9,.62,9],[-1.9,.62,9],[.62,.65,.68]);o.q("c",[1.9,.72,-7.4],[-1.9,.72,-7.4],[-1.9,1.8,-8.3],[1.9,1.8,-8.3],BR);o.q("c",[-1.9,.62,9],[1.9,.62,9],[1.9,1.45,9],[-1.9,1.45,9],BR);
  o.q("c",[-1.95,1.52,-8.3],[-1.95,1.5,9],[1.95,1.5,9],[1.95,1.52,-8.3],BR)}
/* parede com chanfro: anel de pontos [x,z] entre duas alturas */
function anel(o,P,Q,y0,y1,c,uv,fora=1,m="c"){for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],A=Q[i],B=Q[(i+1)%Q.length];const v=[[a[0],y0,a[1]],[b[0],y0,b[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]];fora>0?o.q(m,v[1],v[0],v[3],v[2],c,9,1,{uv}):o.q(m,v[0],v[1],v[2],v[3],c,9,1,{uv})}}
function piso(o,x0,z0,x1,z1,y,uv,c=[1,1,1],e=2.4){const nx=Math.max(1,Math.round((x1-x0)/e)),nz=Math.max(1,Math.round((z1-z0)/e)),a=(x1-x0)/nx,b=(z1-z0)/nz;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=x0+i*a,z=z0+j*b;o.q("t",[x,y,z+b],[x+a,y,z+b],[x+a,y,z],[x,y,z],c,9,1,{uv})}}
/* teto com furos deixados de fora */
function banco(o,x,z,w,d,y,c,enc){o.alm("c",x,y+.24,z,w,.3,d,.06,c);if(enc)o.alm("c",x+(enc[0]||0)*(w/2-.09),y+.62,z+(enc[1]||0)*(d/2-.09),enc[0]?.18:w,.52,enc[1]?.18:d,.06,c)}
function degraus(o,[,,x0,x1,z0,z1],y0,y1){const n=Math.round((y1-y0)/.24);for(let i=0;i<n;i++){const t=(i+.5)/n,z=z0+(z1-z0)*t;o.cx3("t",(x0+x1)/2,y0+(y1-y0)*(i+1)/n-.05,z,x1-x0,.05,Math.abs(z1-z0)/n+.05,[1,1,1],{sombra:0,uv:MAD})}}
export function iate(C,L){
  const T=C.T,raiz=new T.Group,D=[];raiz.name="expIate";const tx=atlas(C),mt=mat(C,L,tx,{dois:1}),mk=(n,f,m)=>{const o=new Obra;f(o);const g=junta(C,o,[.55,.62]),k=new T.Mesh(g,m||mt);k.name=n;raiz.add(k);D.push(g);return k};D.push(tx,mt);
  const S0=[[-3.05,-4.1],[-2.1,-4.75],[2.1,-4.75],[3.05,-4.1],[3.05,5.3],[-3.05,5.3]],S1=[[-2.85,-3.1],[-1.95,-3.6],[1.95,-3.6],[2.85,-3.1],[2.95,5.3],[-2.95,5.3]],F0=[[-2.65,-3.0],[-1.7,-3.55],[1.7,-3.55],[2.65,-3.0],[2.65,4.45],[-2.65,4.45]],F1=[[-2.35,-1.95],[-1.5,-2.35],[1.5,-2.35],[2.35,-1.95],[2.45,4.3],[-2.45,4.3]],lerp=(A,B,t)=>A.map((p,i)=>[p[0]+(B[i][0]-p[0])*t,p[1]+(B[i][1]-p[1])*t]);
  const casco=mk("iateCasco",cascos);
  const fora=mk("iateFora",o=>{const y=1.55;
    /* convés aberto de teca */
    piso(o,-3.9,5.3,3.9,8.95,y,DECK);piso(o,-4.02,-5,-3.05,5.3,y,DECK);piso(o,3.05,-5,4.02,5.3,y,DECK);piso(o,-3.7,-9.1,3.7,-4.2,y+.005,TEC);
    anel(o,S0,lerp(S0,S1,.36),y,y+.86,BR);anel(o,lerp(S0,S1,.93),S1,3.78,4.02,BR);
    /* laje do passadiço, que cobre a popa */
    const G0=[[-3.0,-3.3],[-2.0,-3.9],[2.0,-3.9],[3.0,-3.3],[3.45,8.2],[-3.45,8.2]];anel(o,G0,G0,3.98,4.14,BR);for(const[h,s]of[[4.14,1],[3.98,-1]])for(let i=0;i<3;i++){const a=G0[i],b=G0[i+1],q=[[0,h,3],[a[0],h,a[1]],[b[0],h,b[1]]];void q}
    const lj=(h,c)=>{o.q("c",[-3.0,h,-3.3],[3.0,h,-3.3],[3.45,h,8.2],[-3.45,h,8.2],c);o.q("c",[-2.0,h,-3.9],[2.0,h,-3.9],[3.0,h,-3.3],[-3.0,h,-3.3],c)};
    /* a laje tem o vão da escada */
    for(const[x0,z0,x1,z1]of[[-3.1,-3.3,1.5,8.2],[2.6,-3.3,3.1,8.2],[1.5,-3.3,2.6,.7],[1.5,3.75,2.6,8.2]]){o.q("c",[x0,4.14,z1],[x1,4.14,z1],[x1,4.14,z0],[x0,4.14,z0],[.86,.87,.86]);o.q("c",[x0,3.98,z0],[x1,3.98,z0],[x1,3.98,z1],[x0,3.98,z1],[.9,.9,.88])}
    o.q("c",[-3.0,4.14,-3.3],[3.0,4.14,-3.3],[2.0,4.14,-3.9],[-2.0,4.14,-3.9],BR);for(const s of[-1,1])o.q("c",[s*3.1,4.13,8.2],[s*3.45,4.13,8.2],[s*3.0,4.13,-3.3],[s*3.0,4.13,-3.3],BR);void lj;
    anel(o,F0,lerp(F0,F1,.34),4.14,4.92,BR);anel(o,lerp(F0,F1,.94),F1,6.12,6.24,CZ);
    /* teto duro com painéis e mastro */
    const H=[[-2.75,-2.5],[-1.7,-3.0],[1.7,-3.0],[2.75,-2.5],[2.8,5.3],[-2.8,5.3]];anel(o,H,H.map(p=>[p[0]*.96,p[1]*.97]),6.22,6.4,BR);o.q("c",[-2.66,6.4,5.14],[2.66,6.4,5.14],[2.64,6.4,-2.42],[-2.64,6.4,-2.42],BR);o.q("c",[-2.64,6.4,-2.42],[2.64,6.4,-2.42],[1.63,6.4,-2.91],[-1.63,6.4,-2.91],BR);o.q("c",[-2.75,6.22,-2.5],[2.75,6.22,-2.5],[2.8,6.22,5.3],[-2.8,6.22,5.3],CR);
    for(const x of[-1.35,0,1.35])o.cx3("c",x,6.41,1.4,1.2,.02,2.6,[.06,.08,.13],{sombra:0});o.cx3("c",0,6.4,4.2,.5,.9,.5,BR,{sombra:0});o.cx3("c",0,7.25,4.2,1.9,.12,.24,BR,{sombra:0});o.bola("c",-.75,7.62,4.2,.3,8,BR);o.bola("c",.75,7.62,4.2,.3,8,BR);o.cil("c",0,7.3,4.2,.03,.02,1.7,5,CZ);o.cx3("c",0,8.98,4.2,.12,.12,.12,[1,1,.9],{sombra:0});
    /* solário de proa, guinchos, defensas */
    o.alm("c",-1.15,y+.24,-6.9,1.95,.34,1.9,.08,CR);o.alm("c",1.15,y+.24,-6.9,1.95,.34,1.9,.08,CR);o.cx3("c",0,y,-8.9,.5,.28,.7,ACO?[.7,.72,.75]:BR,{sombra:0});
    /* popa: mesa, sofá, rack de cilindros e armário de arbaletes */
    o.cx3("t",0,y+.68,6.9,1.7,.06,.95,[1,1,1],{sombra:0,uv:MAD});o.cil("c",0,y,6.9,.07,.07,.68,6,CZ);for(const x of[-1.55,1.55])banco(o,x,6.9,.6,1.2,y,CR,[Math.sign(x),0]);
    for(const s of[-1,1]){o.cx3("c",s*3.55,y,7.6,.42,.42,1.9,BR,{sombra:0});for(let i=0;i<5;i++){o.cil("c",s*3.55,y+.42,6.85+i*.37,.1,.1,.62,7,s>0?[.9,.75,.2]:[.8,.83,.86]);o.cil("c",s*3.55,y+1.04,6.85+i*.37,.035,.035,.12,5,CZ)}}
    o.cx3("c",3.35,y,5.62,.9,1.5,.3,CZ,{sombra:0});for(let i=0;i<3;i++)o.tub("c",[[3.0+i*.3,y+.15,5.8],[3.0+i*.3,y+1.42,5.8]],.022,4,[.75,.3,.12]);
    /* guarda-corpo */
    const gc=(P,h=.95)=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];for(const q of[h,h*.55])o.tub("c",[[a[0],y+q,a[1]],[b[0],y+q,b[1]]],.018,4,[.82,.84,.86])}for(const p of P)o.cil("c",p[0],y,p[1],.02,.02,h,4,[.82,.84,.86])};
    gc([[-1.4,-9.75],[-3.1,-9.3],[-3.95,-7],[-4.0,-4],[-4.02,-1],[-4.02,2],[-4.02,5]]);gc([[1.4,-9.75],[3.1,-9.3],[3.95,-7],[4.0,-4],[4.02,-1],[4.02,2],[4.02,5]]);gc([[-1.4,-9.75],[1.4,-9.75]]);
    /* degraus para a plataforma, colunas do teto da popa */
    for(const e of ESC.slice(3))degraus(o,e,.5,1.55);for(const s of[-1,1])o.cx3("c",s*3.2,y,8.0,.12,2.45,.3,BR,{sombra:0});
    for(const s of[-1,1])for(const z of[-6,-1,4])o.tor("c",s*4.2,.5,z,[[.02,0],[.13,.08],[.13,.55],[.02,.63]],7,[.12,.13,.15]);
    for(const x of[-2.6,2.6]){o.alm("c",x,3.78,7.7,.26,.24,.2,.05,CZ);o.cil("c",x,3.7,7.59,.085,.085,.012,9,[.45,.47,.5])}
    /* luzes embutidas */
    for(const[x,z]of[[-2,6],[2,6],[0,7.6]])o.q("t",[x-.12,3.97,z-.12],[x+.12,3.97,z-.12],[x+.12,3.97,z+.12],[x-.12,3.97,z+.12],[1,1,1],9,1,{uv:LUZ})});
  const plat=mk("iatePlataforma",o=>{piso(o,-3.3,9.05,3.3,11.3,.5,DECK);anel(o,[[-3.3,9.05],[3.3,9.05],[3.3,11.3],[-3.3,11.3]],[[-3.3,9.05],[3.3,9.05],[3.3,11.3],[-3.3,11.3]],.34,.5,CZ,undefined,-1);o.q("c",[-3.3,.34,9.05],[3.3,.34,9.05],[3.3,.34,11.3],[-3.3,.34,11.3],CZ);for(const x of[-1,1])o.tub("c",[[x*2.2,.3,9.4],[x*2.2,-.3,8.9]],.06,5,[.6,.62,.65]);for(const x of[-2.88,-2.32])o.tub("c",[[x,.55,11.25],[x,1.1,11.32],[x,-1.1,11.42]],.02,4,[.85,.87,.9]);for(let i=0;i<4;i++)o.cx3("c",-2.6,.05-i*.32,11.38,.56,.03,.09,[.85,.87,.9],{sombra:0})});
  /* interiores: cada um só aparece quando alguém está nele (ou perto da porta aberta) */
  const sal=mk("iateSalao",o=>{const y=1.555;for(const[x0,z0,x1,z1]of[[-1.95,-4.6,1.95,5.3],[-3.0,-.95,-1.95,5.3],[1.95,-.95,3.0,5.3],[-3.0,-4.0,-2.96,-.95],[2.96,-4.0,3.0,-.95]])piso(o,x0,z0,x1,z1,y,MAD);o.q("c",[-2.95,3.97,-3.5],[1.5,3.97,-3.5],[1.5,3.97,5.3],[-2.95,3.97,5.3],CR);o.q("c",[1.5,3.97,-3.5],[2.95,3.97,-3.5],[2.95,3.97,.7],[1.5,3.97,.7],CR);o.q("c",[1.5,3.97,3.75],[2.95,3.97,3.75],[2.95,3.97,5.3],[1.5,3.97,5.3],CR);
    anel(o,S0.map(p=>[p[0]*.985,p[1]*.99]),lerp(S0,S1,.36).map(p=>[p[0]*.985,p[1]*.99]),y,y+.86,[.82,.78,.70],undefined,-1);
    /* sofá em L, mesa, cozinha, TV */
    banco(o,-2.6,.5,.7,3.2,y,AZ,[-1,0]);banco(o,-2.1,-.95,1.1,.6,y,AZ,[0,-1]);o.cx3("t",-1.5,y+.42,.8,.8,.05,1.5,[1,1,1],{sombra:0,uv:MAD});o.cx3("c",-1.5,y,.8,.2,.42,.6,CZ,{sombra:0});
    o.cx3("c",2.45,y,-2.3,1.1,.9,2.7,[.93,.93,.91],{sombra:0});o.cx3("t",2.45,y+.9,-2.3,1.16,.04,2.76,[.4,.42,.45],{sombra:0,uv:ACO});o.cx3("t",0,y,-3.5,1.9,.86,.7,[1,1,1],{sombra:0,uv:MAD});o.cx3("c",0,y+.9,-3.55,1.4,.8,.05,[.03,.04,.05],{sombra:0});
    degraus(o,ESC[0],y,4.15);for(const x of[1.52,2.58])o.tub("c",[[x,y+.95,1.0],[x,5.05,3.6]],.02,4,[.8,.82,.85]);
    for(const e of[ESC[1],ESC[2]])for(const x of[e[2],e[3]])o.tub("c",[[x,y+.9,-1.0],[x,y+.9,-3.6]],.02,4,[.8,.82,.85]);
    for(const x of[-2.5,1.2])for(const z of[-.6,4.6])o.cil("c",x,3.945,z,.12,.12,.02,10,CZ);o.cx3("c",0,y+.86,-3.36,1.1,.07,.1,[.09,.1,.11],{sombra:0});
    for(const x of[-2,-.4,1])for(const z of[-2,1,4])o.q("t",[x-.1,3.96,z-.1],[x+.1,3.96,z-.1],[x+.1,3.96,z+.1],[x-.1,3.96,z+.1],[1,1,1],9,1,{uv:LUZ})});
  const fly=mk("iatePassadico",o=>{const y=4.155;piso(o,-2.6,-3.4,1.5,4.4,y,DECK,[.8,.78,.75]);piso(o,1.5,-3.4,2.6,.7,y,DECK,[.8,.78,.75]);piso(o,1.5,3.75,2.6,4.4,y,DECK,[.8,.78,.75]);piso(o,2.56,.7,2.62,3.75,y,DECK);
    /* console: painel inclinado com três telas, manetes, joystick e roda */
    o.q("c",[-1.55,y,-2.02],[1.55,y,-2.02],[1.55,y+.62,-2.1],[-1.55,y+.62,-2.1],[.13,.15,.17]);o.q("c",[-1.55,y+.62,-2.1],[1.55,y+.62,-2.1],[1.55,y+.76,-2.42],[-1.55,y+.76,-2.42],[.17,.19,.21]);o.q("t",[-1.5,y+.63,-2.11],[1.5,y+.63,-2.11],[1.5,y+.68,-2.235],[-1.5,y+.68,-2.235],[1,1,1],9,1,{uv:BOT});o.q("c",[-1.55,y+.76,-2.42],[1.55,y+.76,-2.42],[1.5,y+1.16,-2.62],[-1.5,y+1.16,-2.62],[.08,.09,.10]);for(const s of[-1,1])s<0?o.q("c",[-1.55,y,-3],[-1.55,y,-2.02],[-1.55,y+.62,-2.1],[-1.5,y+1.16,-2.62],[.13,.15,.17]):o.q("c",[1.55,y,-2.02],[1.55,y,-3],[1.5,y+1.16,-2.62],[1.55,y+.62,-2.1],[.13,.15,.17]);
    o.cx3("c",.78,y+.70,-2.24,.22,.05,.2,CZ,{sombra:0});for(const x of[.73,.83])o.tub("c",[[x,y+.74,-2.24],[x,y+.87,-2.18]],.016,5,[.82,.84,.86]);o.cil("c",1.12,y+.70,-2.22,.05,.04,.04,8,CZ);o.tub("c",[[1.12,y+.74,-2.22],[1.12,y+.84,-2.2]],.022,6,[.1,.1,.1]);
    /* poltronas do comando e sofá */
    for(const x of[-.62,.62]){o.cil("c",x,y,-1.1,.09,.07,.42,7,[.7,.72,.75]);o.alm("c",x,y+.52,-1.1,.62,.18,.6,.05,[.16,.17,.19]);o.alm("c",x,y+.98,-.82,.6,.86,.16,.06,[.16,.17,.19])}
    banco(o,-2.2,2.7,.7,2.9,y,CR,[-1,0]);o.cx3("t",-1.25,y+.45,2.7,.7,.05,1.4,[1,1,1],{sombra:0,uv:MAD});o.cx3("c",-1.25,y,2.7,.16,.45,.5,CZ,{sombra:0});
    for(const x of[1.47,2.62])o.tub("c",[[x,y+.95,.75],[x,y+.95,3.6]],.02,4,[.8,.82,.85]);o.tub("c",[[1.47,y+.95,.72],[2.62,y+.95,.72]],.02,4,[.8,.82,.85]);
    for(const z of[-1,1.5,3.6])o.q("t",[-.1,6.2,z-.1],[.1,6.2,z-.1],[.1,6.2,z+.1],[-.1,6.2,z+.1],[1,1,1],9,1,{uv:LUZ})});
  const roda=mk("iateRoda",o=>{const n=16,r=.21;const P=[];for(let i=0;i<=n;i++)P.push([Math.cos(i/n*DP)*r,Math.sin(i/n*DP)*r,0]);o.tub("c",P,.016,5,[.08,.08,.09]);for(let i=0;i<3;i++){const a=i/3*DP+Math.PI/2;o.tub("c",[[0,0,0],[Math.cos(a)*r,Math.sin(a)*r,0]],.012,4,[.75,.77,.8])}});roda.position.set(-.62,4.94,-1.98);roda.rotation.x=-.35;
  const cab=mk("iateCabines",o=>{const y=-.415;for(const s of[-1,1]){const x0=s<0?-3.8:1.9,x1=s<0?-1.9:3.8;piso(o,x0,-6.3,x1,1.5,y,MAD);const P=[[x0,-6.3],[x1,-6.3],[x1,1.5],[x0,1.5]];anel(o,P,P,y,1.5,[.88,.86,.80],undefined,-1);const i=s<0?x0:x1,e=s<0?1:-1;
      o.alm("c",i+e*.62,y+.32,-4.8,1.1,.5,2.6,.08,[.93,.93,.92]);o.alm("c",i+e*.62,y+.64,-5.85,.9,.16,.4,.06,s<0?AZ:[.5,.34,.24]);o.alm("c",i+e*.62,y+.6,-4.1,1.12,.08,1.1,.03,s<0?AZ:[.5,.34,.24]);o.cx3("t",i+e*.3,y,.9,.55,1.75,1.0,[1,1,1],{sombra:0,uv:MAD});degraus(o,ESC[s<0?1:2],y,1.55);
      o.q("c",[x0,1.5,-6.3],[x1,1.5,-6.3],[x1,1.5,-3.7],[x0,1.5,-3.7],CR);o.q("c",[x0,1.5,-.95],[x1,1.5,-.95],[x1,1.5,1.5],[x0,1.5,1.5],CR);for(const z of[-5,.4])o.q("t",[(x0+x1)/2-.09,1.49,z-.09],[(x0+x1)/2+.09,1.49,z-.09],[(x0+x1)/2+.09,1.49,z+.09],[(x0+x1)/2-.09,1.49,z+.09],[1,1,1],9,1,{uv:LUZ})}});
  /* rabetas com hélices duplas puxando para a frente */
  const pods=[];for(const s of[-1,1]){const k=mk("iateRabeta",o=>{o.tor("c",0,-.75,0,[[.1,-.15],[.12,.35],[.16,.7]],7,[.5,.52,.55],{sz:2.4});o.em(0,0,0,()=>{for(let i=0;i<8;i++){const t=i/8,u=(i+1)/8,r=q=>.15*Math.sin(Math.min(1,q*1.35+.12)*Math.PI*.82+.2),P=(q,a)=>[Math.cos(a)*r(q),-.85+Math.sin(a)*r(q),-.6+q*1.25];for(let j=0;j<7;j++){const a=j/7*DP,b=(j+1)/7*DP;o.q("c",P(t,b),P(t,a),P(u,a),P(u,b),[.55,.57,.6],7)}}})});k.position.set(s*2.87,0,6.9);const h=mk("iateHelice",o=>{for(const[z,d,n]of[[-.68,1,4],[-.52,-1,3]])for(let i=0;i<n;i++){const a=i/n*DP,c=Math.cos(a),q=Math.sin(a),r=(u,w,t)=>[c*u-q*w,q*u+c*w,z+t*d];o.q("c",r(.09,-.06,.05),r(.3,-.13,.07),r(.33,.08,-.06),r(.09,.05,-.05),[.78,.62,.32])}});raiz.remove(h);k.add(h);h.position.y=-.85;pods.push([k,h])}
  /* vidros */
  const mv=new T.ShaderMaterial({uniforms:Object.assign(T.UniformsUtils.clone(T.UniformsLib.fog),L,{uA:{value:.9}}),fog:true,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:"varying vec3 vN;varying vec3 vP;\n#include <fog_pars_vertex>\nvoid main(){vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}",
    fragmentShader:"uniform vec3 uAmb,uSol,uDir;uniform float uA,uN;varying vec3 vN;varying vec3 vP;\n#include <fog_pars_fragment>\nvoid main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);if(dot(n,v)<0.)n=-n;vec3 r=reflect(-v,n);float f=pow(1.-max(dot(n,v),0.),4.);vec3 c=mix(vec3(.02,.035,.05),uAmb*mix(vec3(.45,.6,.7),vec3(.9,1.05,1.2),clamp(r.y*.7+.4,0.,1.)),.22+.6*f);c+=uSol*pow(max(dot(r,uDir),0.),90.)*1.4;c+=vec3(1.,.72,.38)*uN*.34*step(.5,uA);gl_FragColor=vec4(min(c,vec3(1.)),mix(uA,min(1.,uA+.5),f));\n#include <fog_fragment>\n}"});D.push(mv);
  const vid=mk("iateVidros",o=>{anel(o,lerp(S0,S1,.36),lerp(S0,S1,.93),2.41,3.78,BR);anel(o,lerp(F0,F1,.34),lerp(F0,F1,.94),4.92,6.12,BR)},mv);vid.renderOrder=6;
  /* telas: um só desenho dividido em três */
  const N=C.leve?512:1024,cv=document.createElement("canvas");cv.width=cv.height=N;const tt=new T.CanvasTexture(cv);tt.generateMipmaps=false;tt.minFilter=T.LinearFilter;const mm=new T.MeshBasicMaterial({map:tt,fog:false}),gm=new T.BufferGeometry;{const P=[],V=[],I=[],y=4.155;[[-1.5,-.52,0],[-.49,.49,1],[.52,1.5,2]].forEach(([a,b,i])=>{const n=P.length/3,z=q=>-2.42-(q-.76)/.40*.2+.012;P.push(a,y+.775,z(.775),b,y+.775,z(.775),b,y+1.145,z(1.145),a,y+1.145,z(1.145));const u=i%2*.5,v=i<2?.5:0;V.push(u,v,u+.5,v,u+.5,v+.5,u,v+.5);I.push(n,n+1,n+2,n,n+2,n+3)});gm.setAttribute("position",new T.Float32BufferAttribute(P,3));gm.setAttribute("uv",new T.Float32BufferAttribute(V,2));gm.setIndex(I)}const telas=new T.Mesh(gm,mm);telas.name="iateTelas";raiz.add(telas);D.push(gm,mm,tt);
  const dentro=(R,x,z,m)=>R.some(r=>x>r[0]+m&&x<r[2]-m&&z>r[1]+m&&z<r[3]-m);
  const B={raiz,canvas:cv,tt,plat,bote(v){MOV.plat=v?[[-1.75,9.6,1.75,11.3]]:[]},platY:0,nivel:"sal",
    /* dado onde o pé está (x, z, convés), tenta ir para (a, b); devolve o novo ponto e altura do piso */
    passo(p,a,b){let n=p.n;const e=ESC.find(q=>(q[0]===n||q[1]===n)&&a>q[2]-.05&&a<q[3]+.05&&b>Math.min(q[4],q[5])-.12&&b<Math.max(q[4],q[5])+.12),ok=(x,z)=>dentro(ANDA[n],x,z,.06)&&!MOV[n].some(r=>x>r[0]-.16&&x<r[2]+.16&&z>r[1]-.16&&z<r[3]+.16);
      const dn=ESC.find(q=>(q[0]===n||q[1]===n)&&p.x>q[2]-.05&&p.x<q[3]+.05&&p.z>Math.min(q[4],q[5])-.12&&p.z<Math.max(q[4],q[5])+.12);
      if(e||dn){const q=e||dn,t=cl((b-q[4])/(q[5]-q[4]),0,1);if(e){p.x=cl(a,q[2]+.18,q[3]-.18);p.z=b}else if(ok(a,b)){p.x=a;p.z=b}p.n=t>.5?q[1]:q[0];p.y=this.py(q[0])+(this.py(q[1])-this.py(q[0]))*t;if(t<=0||t>=1)p.y=this.py(p.n);return p}
      if(n==="sal"){/* a divisa do salão só passa pela porta da popa */const pa=(x,z)=>Math.abs(x)<3.1&&z>-4.6&&z<5.3,i0=pa(p.x,p.z),i1=pa(a,b);if(i0!==i1&&!(Math.abs(a)<1.3&&b>4.5))return p}
      if(ok(a,b)){p.x=a;p.z=b}else if(ok(a,p.z))p.x=a;else if(ok(p.x,b))p.z=b;p.y=this.py(p.n);return p},
    py(n){return n==="plat"?.5+this.platY:PISO[n]},
    leme:{x:-.62,y:4.15+1.5,z:-1.12},
    /* o que se desenha: fora o casco; dentro só o convés onde se está; debaixo d'água só o fundo */
    ve(onde,sub,perto){casco.visible=true;fora.visible=!sub;plat.visible=!sub||perto;vid.visible=!sub;sal.visible=!sub&&(onde==="sal");fly.visible=roda.visible=telas.visible=!sub&&(onde==="fly"||onde==="leme");cab.visible=!sub&&onde==="cab";if(onde==="esc"){sal.visible=fly.visible=true}mv.uniforms.uA.value=onde==="leme"||onde==="fly"?.10:onde==="sal"?.2:.9;for(const p of pods)p[0].visible=sub||perto},
    gira(ang,rot){pods.forEach((p,i)=>{p[0].rotation.y=ang[i];p[1].rotation.z+=rot[i]});roda.rotation.z=ang[2]||0},
    moveP(){plat.position.y=this.platY},
    dispose(){for(const q of D)q.dispose();if(raiz.parent)raiz.parent.remove(raiz)}};B.ve("fora",false,true);return B}

/* física: planeio de Savitsky (equilíbrio de sustentação e trim), onda de proa, rabetas direcionais e posicionamento dinâmico. Passo fixo de 1/60 s. */
export const FIX=1/60;
const MS=36e3,RO=1025,BE=3.8,LCG=7.2,PEF=2*735e3*.80,G=9.81;
export function planeio(u,r){const Cv=Math.max(.3,u/Math.sqrt(G*BE));let a=.4,b=4.6;for(let i=0;i<18;i++){const l=(a+b)/2,p=BE*l*(.75-1/(5.21*Cv*Cv/(l*l)+2.39));p<LCG?a=l:b=l}const l=(a+b)/2,q=.5*RO*u*u*BE*BE,cL=MS*G/Math.max(1,q),t=Math.pow(cL/(.012*Math.sqrt(l)+.0055*Math.pow(l,2.5)/(Cv*Cv)),1/1.1),tr=Math.min(8,t),Cf=.0019+.0003;r.l=l;r.t=tr;r.R=MS*G*Math.tan(tr*Math.PI/180)+q*l*Cf/Math.cos(tr*Math.PI/180)+.5*1.2*u*u*28*.7;return r}
export function fisica(M,x,z,psi){
  const s={x,z,psi,u:0,v:0,r:0,y:0,vy:0,pit:0,rol:0,ma:0,leme:0,joy:0,dp:0,dx:x,dz:z,dpsi:psi,ap:0,apsi:psi,alvo:null,pa:[0,0,0],rpm:[0,0],kt:0,prof:9,enc:0,ligado:0,comb:3600,t:0,ac:0,jx:0,jz:0,jr:0,trim:0,fuga:0},q={l:0,t:0,R:0};
  const dif=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  function passo(){const h=FIX;s.t+=h;const c=Math.cos(s.psi),e=Math.sin(s.psi),fx=e,fz=-c,rx=c,rz=e;/* frente e boreste */
    const w=M.estado(s.x,s.z,.6,s.t),cu=w.cx*fx+w.cz*fz,cv=w.cx*rx+w.cz*rz;let ma=s.ma,le=s.leme,X=0,Y=0,N=0;const u=s.u-cu,v=s.v-cv,ab=Math.abs(u);
    if(s.dp){const dx=s.dx-s.x,dz=s.dz-s.z,a=cl((dx*fx+dz*fz)*.22-s.u*.9,-1,1),b=cl((dx*rx+dz*rz)*.22-s.v*.9,-1,1);X=a*46e3-cu*900;Y=b*34e3-cl(cv*(2.2e4+5.5e3*ab)+Math.sign(cv)*cv*cv*9e3,-15e4,15e4);N=cl(dif(s.dpsi,s.psi)*2.2-s.r*4,-1,1)*2.4e5;s.pa[0]+=(cl(b*.6,-.5,.5)-s.pa[0])*.05;s.pa[1]=-s.pa[0];ma=Math.max(Math.abs(a),Math.abs(b))*.3}
    else if(s.joy&&ab<4.5){X=s.jz*40e3;Y=s.jx*30e3;N=s.jr*2.2e5;s.pa[0]+=(s.jx*.5-s.pa[0])*.08;s.pa[1]=-s.pa[0];ma=Math.max(Math.abs(s.jx),Math.abs(s.jz))*.35}
    else{if(s.alvo){const dx=s.alvo[0]-s.x,dz=s.alvo[1]-s.z,d=Math.hypot(dx,dz);s.apsi=Math.atan2(dx,-dz);s.falta=d;const m=cl((d-25)/260,0,1);ma=Math.min(ma||.8,.12+.8*m);if(d<22){s.alvo=null;s.ap=0;s.ma=0;s.dp=1;s.dx=s.x;s.dz=s.z;s.dpsi=s.psi;s.chegou=1}}
      if(s.ap||s.alvo)le=cl(dif(s.apsi,s.psi)*2.4-s.r*2.6,-1,1);const lim=.5-.36*su(5,20,ab),an=le*lim;s.pa[0]+=(an-s.pa[0])*.08;s.pa[1]=s.pa[0];
      const T=ma>=0?Math.min(92e3,PEF/Math.max(4,ab))*Math.pow(ma,1.25):-34e3*Math.pow(-ma,1.2);X=T*Math.cos(s.pa[0]);Y=T*Math.sin(s.pa[0])*-.35+u*ab*s.pa[0]*-160;N=T*Math.sin(s.pa[0])*6.2+u*ab*s.pa[0]*1250}
    s.pa[2]=-le*4;
    /* resistência: deslocamento, corcova e planeio */
    const Cv=ab/Math.sqrt(G*BE),p=su(1.15,1.95,Cv);let R=170*ab*ab+15e3*Math.exp(-Math.pow((ab-8)/2.4,2));if(ab>5){planeio(ab,q);R=R*(1-p)+q.R*p}else q.t=0;X-=Math.sign(u)*R;
    const tr=(ab>5?q.t*p+(1-p)*su(3,7.5,ab)*5.2:0);s.trim+=(tr-s.trim)*.02;
    Y-=v*(2.2e4+5.5e3*ab)+Math.sign(v)*v*v*9e3;N-=s.r*(5.6e5+7.5e4*ab);
    const pr=M.fundo(s.x+fx*8,s.z+fz*8),pp=M.fundo(s.x-fx*8,s.z-fz*8),pm=Math.min(pr,pp,M.fundo(s.x,s.z));s.prof=pm;s.enc=pm<1.35;if(s.enc){const k=cl((1.35-pm)*1.5,0,3);X-=s.u*2.4e4*k;Y-=s.v*3e4*k;N-=s.r*6e5*k;const g=6;const gx=M.fundo(s.x+g,s.z)-M.fundo(s.x-g,s.z),gz=M.fundo(s.x,s.z+g)-M.fundo(s.x,s.z-g),m=Math.hypot(gx,gz)||1;s.x+=gx/m*k*h*.5;s.z+=gz/m*k*h*.5}
    s.u+=(X/(MS*1.06)+s.v*s.r)*h;s.v+=(Y/(MS*1.5)-s.u*s.r*.65)*h;s.r+=N/(MS*30)*h;s.psi+=s.r*h;
    const ax=s.x,az=s.z;s.x+=(fx*s.u+rx*s.v)*h;s.z+=(fz*s.u+rz*s.v)*h;if(s.bate&&s.bate()){s.x=ax;s.z=az;s.psi-=s.r*h;if(s.bate())s.preso2=1;s.u*=-.15;s.v*=-.15;s.r*=-.1}
    /* balanço: média das ondas sob os cascos, mais o trim e a inclinação na curva */
    const F=M.forca(s.x,s.z),a=M.onda(s.x+fx*7,s.z+fz*7,F),b=M.onda(s.x-fx*7,s.z-fz*7,F),d=M.onda(s.x+rx*2.9,s.z+rz*2.9,F),i=M.onda(s.x-rx*2.9,s.z-rz*2.9,F),sv=.48*p*cl(s.trim/3,0,1),al=(a+b+d+i)/4+sv,ma1=1-.45*p;
    s.vy+=((al-s.y)*16-s.vy*6.2)*h;s.y+=s.vy*h;s.pit+=((a-b)/14*ma1+s.trim*Math.PI/180-s.pit)*.05;s.rol+=((i-d)/5.8*ma1+cl(s.r*s.u*.028,-.14,.14)-s.rol)*.06;/* positivo = boreste para baixo */
    s.kt=Math.hypot(s.u,s.v)*1.94384;for(let j=0;j<2;j++)s.rpm[j]+=(600+Math.abs(ma)*1850-s.rpm[j])*.03;s.comb=Math.max(0,s.comb-(4+Math.pow(Math.abs(ma),2.2)*380)/3600*h);s.manete=ma}
  s.anda=dt=>{s.ac=Math.min(s.ac+Math.min(dt,.05),4*FIX);let n=0;while(s.ac>=FIX&&n++<4){passo();s.ac-=FIX}};
  return s}
