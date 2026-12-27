/* Casas do vilarejo, uma a uma na medida real do terreno: alicerce ou palafita, varanda com pilares, telhado com beiral e espessura,
   janelas com veneziana, porta, toldo, varal, vasos, caixotes. Tudo vira uma malha só com o atlas da vila. */
const U=(x,y,w,h)=>[(x+.6)/512,1-(y+h-.6)/512,(x+w-.6)/512,1-(y+.6)/512];
export const R={PAR:U(0,0,64,64),PAR2:U(64,0,64,64),JAN:U(0,64,40,48),JAN2:U(84,64,44,40),POR:U(42,64,40,64),VEN:U(84,106,22,22),PB:U(128,0,128,128),TE:U(256,0,128,128),MA:U(384,0,128,128),LO:U(392,128,64,62),LB:U(392,192,60,62),PANO:U(456,192,56,62),LZ:U(470,134,36,50)};
const W=[1,1,1],esc=(c,k)=>c.map(v=>Math.min(1,v*k)),mi=(a,b,t)=>a+(b-a)*t;
/* parede de A até B (no chão), altura y0..y1, repetindo o desenho a cada ~3 m */
function parede(o,A,B,y0,y1,uv,c,passo=3.2){const n=Math.max(1,Math.round(Math.hypot(B[0]-A[0],B[1]-A[1])/passo));for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,p=[mi(A[0],B[0],a),mi(A[1],B[1],a)],q=[mi(A[0],B[0],b),mi(A[1],B[1],b)];o.q("t",[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],c,99,1,{uv})}}
/* água de telhado: dois pontos do beiral, dois da cumeeira; com testeira e forro */
function agua(o,a,b,c,d,uv,cor,n=1){for(let i=0;i<n;i++){const s=i/n,t=(i+1)/n,L=(p,q,k)=>[mi(p[0],q[0],k),mi(p[1],q[1],k),mi(p[2],q[2],k)];o.q("t",L(a,b,s),L(a,b,t),L(d,c,t),L(d,c,s),cor,99,1,{uv})}}
const testeira=(o,a,b,h,c)=>o.q("c",[a[0],a[1]-h,a[2]],[b[0],b[1]-h,b[2]],b,a,c,99);
/* telhado: quatro águas (hip) ou duas (empena) sobre a planta x±w, z0..z1 */
function telhado(o,w,z0,z1,y,alt,b,tipo,uv,cor,md){const X=w+b,A=z0-b,B=z1+b,zc=(A+B)/2,D=(B-A)/2,cum=y+alt,yb=y-b*alt/D*.55,n=Math.max(1,Math.round(X*2/5)),es=esc(cor,.86);
  if(tipo==="hip"||tipo==="joglo"){const lon=X>=D,r=lon?X-D*.92:0,rz=lon?0:D-X*.92;
    if(tipo==="joglo"){const k=.52,ym=yb+alt*.36,Xm=X-(D)*k*.98,Am=A+D*k,Bm=B-D*k;agua(o,[-X,yb,B],[X,yb,B],[Xm,ym,Bm],[-Xm,ym,Bm],uv,cor,n);agua(o,[X,yb,A],[-X,yb,A],[-Xm,ym,Am],[Xm,ym,Am],uv,es,n);agua(o,[X,yb,B],[X,yb,A],[Xm,ym,Am],[Xm,ym,Bm],uv,esc(cor,.94));agua(o,[-X,yb,A],[-X,yb,B],[-Xm,ym,Bm],[-Xm,ym,Am],uv,esc(cor,.94));const rr=Math.max(.3,Xm-(Bm-Am)*.4);agua(o,[-Xm,ym,Bm],[Xm,ym,Bm],[rr,cum+alt*.25,zc],[-rr,cum+alt*.25,zc],uv,cor);agua(o,[Xm,ym,Am],[-Xm,ym,Am],[-rr,cum+alt*.25,zc],[rr,cum+alt*.25,zc],uv,es);agua(o,[Xm,ym,Bm],[Xm,ym,Am],[rr,cum+alt*.25,zc],[rr,cum+alt*.25,zc+.01],uv,cor);agua(o,[-Xm,ym,Am],[-Xm,ym,Bm],[-rr,cum+alt*.25,zc+.01],[-rr,cum+alt*.25,zc],uv,cor);o.cx3("c",0,cum+alt*.25-.06,zc,rr*2+.25,.16,.2,esc(md,.8),{sem:"b",sombra:0})}
    else{agua(o,[-X,yb,B],[X,yb,B],[r,cum,zc+rz],[-r,cum,zc+rz],uv,cor,n);agua(o,[X,yb,A],[-X,yb,A],[-r,cum,zc-rz],[r,cum,zc-rz],uv,es,n);agua(o,[X,yb,B],[X,yb,A],[r,cum,zc-rz],[r,cum,zc+rz],uv,esc(cor,.94));agua(o,[-X,yb,A],[-X,yb,B],[-r,cum,zc+rz],[-r,cum,zc-rz],uv,esc(cor,.94));o.cx3("c",0,cum-.07,zc,Math.max(.3,r*2+.2),.15,Math.max(.22,rz*2+.2),esc(cor,.7),{sem:"b",sombra:0})}}
  else{agua(o,[-X,yb,B],[X,yb,B],[X,cum,zc],[-X,cum,zc],uv,cor,n);agua(o,[X,yb,A],[-X,yb,A],[-X,cum,zc],[X,cum,zc],uv,es,n);for(const s of[-1,1]){const x=s*w;o.q("t",[x,y-.02,z0],[x,y-.02,z1],[x,cum-.12,zc],[x,cum-.12,zc],esc(W,.95),99,1,{uv:R.PAR2});testeira(o,[s*X,yb,A],[s*X,cum,zc],.16,md);testeira(o,[s*X,cum,zc],[s*X,yb,B],.16,md)}o.cx3("c",0,cum-.06,zc,X*2+.04,.13,.24,esc(cor,.72),{sem:"b",sombra:0})}
  testeira(o,[-X,yb,B],[X,yb,B],.14,md);testeira(o,[X,yb,A],[-X,yb,A],.14,md);testeira(o,[X,yb,B],[X,yb,A],.14,md);testeira(o,[-X,yb,A],[-X,yb,B],.14,md);
  o.q("t",[-X,yb-.03,A],[X,yb-.03,A],[X,yb-.03,B],[-X,yb-.03,B],[.42,.38,.33],99,1,{uv:R.MA})}
/* janela numa parede: ponto (x,z) no eixo, direção t (ao longo) e normal n */
function janela(o,x,y,z,t,n,w,h,c,rica,uv){const P=(a,b,e)=>[x+t[0]*a+n[0]*e,y+b,z+t[1]*a+n[1]*e];o.q("t",P(-w/2,0,.03),P(w/2,0,.03),P(w/2,h,.03),P(-w/2,h,.03),W,99,1,{uv});if(!rica)return;
  o.q("c",P(-w/2-.08,-.04,.16),P(w/2+.08,-.04,.16),P(w/2+.08,-.04,0),P(-w/2-.08,-.04,0),[.93,.91,.85],99);o.q("c",P(-w/2-.08,-.13,.16),P(w/2+.08,-.13,.16),P(w/2+.08,-.04,.16),P(-w/2-.08,-.04,.16),[.80,.78,.72],99);
  if(rica>1){for(const s of[-1,1]){const a=s*w/2,b=s*(w/2+w*.44);o.q("t",P(Math.min(a,b),0,s<0?.20:.05),P(Math.max(a,b),0,s<0?.05:.20),P(Math.max(a,b),h,s<0?.05:.20),P(Math.min(a,b),h,s<0?.20:.05),c,99,1,{uv:R.VEN})}}}
function porta(o,x,y,z,w,h,c){o.q("t",[x-w/2,y,z+.03],[x+w/2,y,z+.03],[x+w/2,y+h,z+.03],[x-w/2,y+h,z+.03],c,99,1,{uv:R.POR});for(const s of[-1,1])o.cx3("c",x+s*(w/2+.05),y,z+.04,.1,h+.08,.1,[.93,.91,.85],{sem:"b",sombra:0});o.cx3("c",x,y+h,z+.04,w+.3,.12,.12,[.93,.91,.85],{sombra:0})}
const pil=(o,x,y,z,h,g,c)=>o.cx3("c",x,y,z,g,h,g,c,{sem:"bt",sombra:0});
/* toldo de lona: dois panos com babado */
function toldo(o,x0,x1,y,z,p,uv,c=W){const n=Math.max(1,Math.round((x1-x0)/2.4));for(let i=0;i<n;i++){const a=mi(x0,x1,i/n),b=mi(x0,x1,(i+1)/n);o.q("t",[a,y-.62,z+p],[b,y-.62,z+p],[b,y,z],[a,y,z],c,99,1,{uv});o.q("t",[a,y-.88,z+p+.02],[b,y-.88,z+p+.02],[b,y-.62,z+p],[a,y-.62,z+p],esc(c,.86),99,1,{uv:[uv[0],uv[1],uv[2],uv[1]+(uv[3]-uv[1])*.3]})}for(const x of[x0+.1,x1-.1])o.tub("c",[[x,y-.65,z+p-.05],[x,y-1.15,z+.02]],.025,3,[.5,.5,.5])}
/* ---------- tralha ---------- */
export const TR={
  caixote(o,x,z,y,a,r){o.em(x,z,a,()=>{o.cx3("t",0,0,0,.72,.46,.5,[.95,.88,.74],{uv:R.MA,sombra:0});if(r>.5)o.cx3("t",.06,.46,.02,.64,.4,.46,[.86,.8,.68],{uv:R.MA,sombra:0});if(r>.75)o.cx3("c",.8,0,.1,.55,.36,.4,[.16,.42,.62],{sombra:0})},y)},
  tambor(o,x,z,y,a,r){o.cil("c",x,y,z,.29,.29,.88,9,r>.5?[.12,.33,.55]:[.62,.24,.14],{ct:[.3,.3,.3]});if(r>.4)o.cil("c",x+.62,y,z+.1,.24,.24,.6,8,[.86,.84,.8],{ct:[.2,.3,.34]})},
  covo(o,x,z,y,a,r){o.em(x,z,a,()=>{for(let i=0;i<(r>.5?3:2);i++){const h=i<2?0:.52,d=i<2?i*1.05:.5;for(const f of[[d-.45,d+.45]])for(const k of[0,.25,.5])for(const s of[-1,1])o.tub("c",[[f[0],h+k,s*.3],[f[1],h+k,s*.3]],.016,3,[.72,.60,.36]);for(const e of[-.45,0,.45])o.tub("c",[[d+e,h,-.3],[d+e,h+.5,-.3],[d+e,h+.5,.3],[d+e,h,.3]],.02,3,[.55,.44,.26])}},y)},
  rede(o,x,z,y,a,r){o.em(x,z,a,()=>{for(const s of[-1.3,1.3])o.cx3("c",s,0,0,.08,1.7,.08,[.42,.32,.22],{sem:"b",sombra:0});o.cx3("c",0,1.62,0,2.9,.06,.06,[.42,.32,.22],{sombra:0});const c=r>.5?[.30,.62,.58]:[.44,.52,.78],Y=(u,k)=>1.62-Math.abs(Math.sin(u*9))*.07-k*(1.15+Math.sin(u*7+r*5)*.16),Z9=k=>.05+k*k*.34,p=(u,k)=>[-1.25+2.5*u,Y(u,k),Z9(k)],L=(A,B,e)=>o.q("c",[A[0]-e[0],A[1]-e[1],A[2]],[B[0]-e[0],B[1]-e[1],B[2]],[B[0]+e[0],B[1]+e[1],B[2]],[A[0]+e[0],A[1]+e[1],A[2]],c,99);for(let i=0;i<=13;i++){const u=i/13;L(p(u,0),p(u,.5),[.007,0]);L(p(u,.5),p(u,1),[.007,0])}for(let k=1;k<=6;k++)for(let i=0;i<6;i++)L(p(i/6,k/6),p((i+1)/6,k/6),[0,.007]);for(let i=0;i<5;i++)o.bola("c",-1.1+i*.55,Y((i*.55+.15)/2.5,1),.40,.055,4,[.92,.5,.14])},y)},
  varal(o,x,z,y,a,r){o.em(x,z,a,()=>{for(const s of[-1.9,1.9])o.cil("c",s,0,0,.04,.035,1.95,4,[.45,.35,.24]);o.tub("c",[[-1.9,1.9,0],[0,1.76,0],[1.9,1.9,0]],.012,3,[.85,.85,.8]);const L=[[.84,.32,.26],[.95,.94,.9],[.24,.5,.68],[.94,.74,.3],[.5,.66,.44]];let q=-1.6;for(let i=0;i<5;i++){const w=.42+((i*7+r*9|0)%3)*.13,h=.5+((i*5)%3)*.2,Y=1.80-.03*(2-Math.abs(i-2));if(q+w>1.7)break;o.q("t",[q,Y-h,.10],[q+w,Y-h,.06],[q+w,Y,0],[q,Y,0],L[(i+(r*5|0))%5],99,1,{uv:i&1?R.PANO:U(256,130,36,60)});q+=w+.12}},y)},
  vaso(o,x,z,y,a,r){for(let i=0;i<2+(r>.6);i++){const X=x+i*.5*Math.cos(a),Z=z+i*.5*Math.sin(a);o.tor("c",X,y,Z,[[.13,0],[.19,.2],[.17,.3]],7,[.66,.34,.2]);for(let k=0;k<5;k++){const b=k*1.257+i,h=.5+((k*3+i)%3)*.14;o.q("c",[X-.03,y+.28,Z],[X+.03,y+.28,Z],[X+Math.cos(b)*.26+.05,y+h,Z+Math.sin(b)*.26],[X+Math.cos(b)*.26-.05,y+h+.06,Z+Math.sin(b)*.26],k&1?[.24,.45,.17]:[.32,.55,.2],99)}if(r>.4)o.bola("c",X,y+.6,Z,.07,5,i&1?[.9,.3,.42]:[.95,.72,.2])}},
  banco(o,x,z,y,a){o.em(x,z,a,()=>{o.cx3("t",0,.40,0,1.7,.07,.42,W,{uv:R.MA,sombra:0});for(const s of[-.65,.65])o.cx3("c",s,0,0,.1,.4,.36,[.42,.31,.2],{sem:"bt",sombra:0})},y)},
  moto(o,x,z,y,a,r){o.em(x,z,a,()=>{const c=r>.5?[.72,.12,.1]:[.1,.24,.5],p=[.07,.07,.08];for(const k of[-.62,.62]){for(let i=0;i<10;i++){const s=i*.628,t=s+.628;o.tub("c",[[0,.29+Math.sin(s)*.27,k+Math.cos(s)*.27],[0,.29+Math.sin(t)*.27,k+Math.cos(t)*.27]],.045,3,p)}o.cil("c",0,.27,k,.05,.05,.05,5,[.7,.7,.72])}o.alm("c",0,.34,.0,.26,.34,.62,.08,c,{sombra:0});o.alm("c",0,.66,-.24,.24,.12,.72,.05,p,{sombra:0});o.alm("c",0,.52,.50,.30,.42,.12,.05,c,{sombra:0});o.tub("c",[[-.3,1.0,.42],[0,.98,.52],[.3,1.0,.42]],.02,4,p);o.tub("c",[[0,.95,.5],[0,.3,.62]],.03,4,[.6,.6,.62])},y)}};
/* ---------- uma casa: planta w×d, frente para +z ---------- */
export function casa(o,E,w,d,{y,rico,r,arq,mar}){
  const X=w/2,md=E.md,cor=E.tint[r()*E.tint.length|0],k=.92+r()*.1,cp=cor.map(v=>v*k),cj=E.cj[r()*E.cj.length|0],var_=d>4.6?Math.min(2.1,d*.27):0,z1=d/2-var_,z0=-d/2,doisA=arq===4||arq===3&&w*d>90,h1=2.75+r()*.25,
    e=mar?mar:E.pal?E.pal*(.8+r()*.35):.32,pw=E.pal?R.PAR:arq===1&&E.pal2?R.PAR2:R.PAR,H=doisA?h1*2+.25:h1,ct=E.ct[r()*E.ct.length|0];
  const n=Math.max(1,Math.floor(w/2.5)),pd=n>1?(r()*n|0):0,cel=w/n;
  o.em(0,0,0,()=>{
    /* base */
    if(E.pal||mar){const nx=Math.max(1,Math.round(w/(rico?3:4.6))),nz=Math.max(1,Math.round(d/(rico?3:5))),b=mar?-3.2-e:-e-.8;for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)if(rico||i===0||i===nx||j===nz)o.cx3("c",mi(-X+.12,X-.12,i/nx),b,mi(z0+.12,d/2-.12,j/nz),.17,-b,.17,md,{sem:"bt",sombra:0});o.cx3("t",0,-.18,0,w+.1,.18,d+.1,[.9,.86,.8],{uv:R.MA,sombra:0})}
    else{o.cx3("c",0,-e-.9,0,w+.16,e+.9,d+.16,[.64,.61,.55],{sem:"b",sombra:0});if(var_)o.q("t",[-X,.01,d/2],[X,.01,d/2],[X,.01,z1],[-X,.01,z1],E.piso,99,1,{uv:R.MA})}
    /* paredes */
    const P=(a,b,t)=>parede(o,a,b,0,H,pw,t?esc(cp,t):cp);P([-X,z1],[X,z1]);P([X,z0],[-X,z0],.92);P([X,z1],[X,z0],.95);P([-X,z0],[-X,z1],.95);
    if(!E.pal)o.cx3("c",0,0,(z0+z1)/2,w+.05,.34,z1-z0+.05,E.rod,{sem:"bt",sombra:0});
    if(doisA)o.cx3("c",0,h1,(z0+z1)/2,w+.12,.2,z1-z0+.12,[.88,.85,.78],{sombra:0});
    /* porta e janelas */
    const loja=arq===3,jl=R.JAN,jr=rico?(E.ven?2:1):0;
    for(let i=0;i<n;i++){const x=-X+cel*(i+.5);if(loja&&n>1&&i!==pd)o.q("t",[x-cel*.42,.05,z1+.03],[x+cel*.42,.05,z1+.03],[x+cel*.42,2.3,z1+.03],[x-cel*.42,2.3,z1+.03],W,99,1,{uv:[R.PB[0],R.PB[1],R.PB[2],mi(R.PB[1],R.PB[3],.52)]});else if(i===pd)porta(o,x,0,z1,.98,2.12,cj);else janela(o,x,.92,z1,[1,0],[0,1],1.05,1.28,cj,jr,jl);if(doisA)janela(o,x,h1+1.05,z1,[1,0],[0,1],1.05,1.28,cj,jr,jl)}
    const nl=Math.max(1,Math.floor((z1-z0)/3.2)),cl=(z1-z0)/nl;for(const s of[1,-1])for(let i=0;i<nl;i++){const z=z0+cl*(i+.5);for(let a=0;a<(doisA?2:1);a++)janela(o,s*X,(a?h1+1.05:.95),z,[0,-s],[s,0],1,1.2,cj,rico?1:0,R.JAN2)}
    for(let i=0;i<n;i+=2)janela(o,X-cel*(i+.5),1.1,z0,[-1,0],[0,-1],.95,1.05,cj,0,R.JAN2);
    /* telhado */
    const alt=Math.min(3.6,Math.max(1.15,Math.min(w,z1-z0)*E.incl)),tt=E.tipo[Math.min(arq,E.tipo.length-1)],be=E.beiral;telhado(o,X,z0,z1,H,alt,be,tt,R.TE,ct,md);
    /* varanda */
    if(var_){const hv=doisA?h1-.12:h1-.28,zf=d/2,np=Math.max(1,Math.round(w/2.7)),g=E.pilar;for(let i=0;i<=np;i++){const x=mi(-X+.12,X-.12,i/np);pil(o,x,0,zf-.14,hv-.12,g,E.cpil);if(rico&&E.pilar>.15)o.cx3("c",x,0,zf-.14,g+.12,.3,g+.12,esc(E.cpil,.9),{sem:"b",sombra:0})}o.cx3("c",0,hv-.14,zf-.14,w,.14,.12,md,{sombra:0});
      if(doisA&&!loja){o.cx3("t",0,h1-.02,(z1+zf)/2,w,.12,var_,W,{uv:R.MA,sombra:0});for(let i=0;i<=np;i++)pil(o,mi(-X+.12,X-.12,i/np),h1,zf-.14,1.0,.09,E.cpil);for(const q of[.55,.98])o.cx3("c",0,h1+q,zf-.14,w-.2,.06,.06,E.cpil,{sombra:0});const m=rico?Math.min(18,w/.45|0):0;for(let i=1;i<m;i++)pil(o,mi(-X+.12,X-.12,i/m),h1+.1,zf-.14,.88,.035,E.cpil)}
      else if(loja)toldo(o,-X+.05,X-.05,h1-.05,z1+.04,var_+.35,r()<.5?R.LO:R.LB);
      else{const by=.45;agua(o,[-X-by,hv-.42,zf+.5],[X+by,hv-.42,zf+.5],[X+by*.3,h1+.12,z1-.05],[-X-by*.3,h1+.12,z1-.05],R.TE,esc(ct,1.04),Math.max(1,Math.round(w/5)));o.q("t",[-X-by,hv-.45,zf+.5],[X+by,hv-.45,zf+.5],[X+by*.3,h1+.06,z1-.02],[-X-by*.3,h1+.06,z1-.02],[.45,.41,.36],99,1,{uv:R.MA});testeira(o,[-X-by,hv-.42,zf+.5],[X+by,hv-.42,zf+.5],.12,md);
        if(rico&&(E.pal||r()<.6)){const px=-X+cel*(pd+.5);for(const q of[.45,.85])for(const[a,b]of[[-X+.1,px-.75],[px+.75,X-.1]])if(b-a>.4)o.cx3("c",(a+b)/2,q,zf-.14,b-a,.06,.05,E.cpil,{sombra:0});if(rico)for(const s of[-1,1])for(const q of[.45,.85])o.cx3("c",s*(X-.1),q,(z1+zf)/2,.05,.06,var_-.2,E.cpil,{sombra:0})}}}
    /* escada da frente */
    const px=-X+cel*(pd+.5),ne=mar?0:Math.max(1,Math.round(e/.24));for(let i=0;i<ne;i+=1)if(rico||i<2)o.cx3("t",px,-e+(ne-i-1)*e/ne-.05,d/2+.16+i*.27,1.35,e/ne+.05,.3,E.pal?[.9,.85,.76]:[1,.98,.94],{uv:E.pal?R.MA:U(300,130,80,60),sem:"b",sombra:0});
    /* luz da porta */
    o.q("t",[px+.68,1.95,z1+.06],[px+.84,1.95,z1+.06],[px+.84,2.2,z1+.06],[px+.68,2.2,z1+.06],W,99,1,{uv:R.LZ});
    if(rico){const yv=.02;if(var_>1.2){if(r()<.6)TR.banco(o,X-1.1,z1+.35,yv,0);if(r()<.7)TR.vaso(o,-X+.35,d/2-.45,yv,0,r())}else TR.vaso(o,px-1,d/2+.35,-e,0,r());
      if(arq===3)for(let i=0;i<2;i++)TR.caixote(o,-X+.7+i*1.1,d/2+.5,-e,.1*i,r());
      if(doisA&&r()<.7){/* ar-condicionado e antena */o.cx3("c",X+.18,h1+.6,z0+1,.32,.55,.8,[.88,.88,.86],{sombra:0})}if(r()<.45){o.cil("c",X-.8,H+alt*.45,z0+1,.02,.02,1.1,4,[.6,.6,.6]);o.tor("c",X-.8,H+alt*.45+1.1,z0+1,[[.02,0],[.3,.06],[.34,.12]],8,[.85,.85,.85])}}},e);
  return{e,pd:-X+cel*(pd+.5)}}
