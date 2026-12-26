/* Veículos polares do Wolf's Fang: 4x4 e 6x6 de pneu balão, motos de neve e fat bikes. Um desenho por modelo, seja
   qual for a quantidade; quem anda, freia e bate é o gerente. Medidas em metros, frente para -z, chão em y = 0. */
import{Obra,pessoa,cor,mist,sorte}from"./kit.js";
import{SOL}from"./WolfsFangExterior.js";
const H=Math.hypot,PI=Math.PI,PR=[.075,.08,.088],PL=[.13,.135,.145],BO=[.055,.056,.06],ME=[.62,.64,.67],AL=[.80,.82,.84],LA=cor(0xd8702a),PT=[1,1,1],CZ=[.30,.31,.33],IN=[.17,.175,.185],TE=[.23,.235,.25],NE=[.95,.97,1],B=[.96,.98,1],VM=[.95,.10,.07],sm={sombra:0};
/* superfície por uma grade de pontos P[j][i]; lado de fora = di x dj */
function sup(o,m,P,c,inv){const S=o.k(m),nj=P.length,ni=P[0].length,b=S.p.length/3,sg=inv?-1:1;
  for(let j=0;j<nj;j++)for(let i=0;i<ni;i++){const a=P[j][Math.max(0,i-1)],d=P[j][Math.min(ni-1,i+1)],e=P[Math.max(0,j-1)][i],f=P[Math.min(nj-1,j+1)][i],u=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],v=[f[0]-e[0],f[1]-e[1],f[2]-e[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=(H(...n)||1)*sg;o.v(S,P[j][i],n.map(t=>t/l),0,0,typeof c==="function"?c(P[j][i],i,j):c)}
  for(let j=0;j<nj-1;j++)for(let i=0;i<ni-1;i++){const a=b+j*ni+i,d=a+ni;if(inv)S.i.push(a,d+1,a+1,a,d,d+1);else S.i.push(a,a+1,d+1,a,d+1,d)}}
const dois=f=>{for(const s of[1,-1])f(s,s<0)};
/* chapa plana de quatro cantos virada para o lado certo em cada lado do carro */
const chapa=(o,m,A,Q,C,D,c,inv)=>inv?o.q(m,D,C,Q,A,c):o.q(m,A,Q,C,D,c);
/* peça montada em volta de y e deitada em volta de x */
function deita(o,f){const q=new Obra;f(q);for(const m in q.s){const A=q.s[m],S=o.k(m),b=S.p.length/3;for(let i=0;i<A.p.length;i+=3){o.v(S,[A.p[i+1],A.p[i+2],A.p[i]],[A.n[i+1],A.n[i+2],A.n[i]],0,0,[A.c[i],A.c[i+1],A.c[i+2]])}for(const i of A.i)S.i.push(b+i)}}

/* ---------- caminhonete ---------- */
function carro(o,six){
  const ex=six?[-1.86,1.42,2.66]:[-1.86,1.62],fim=six?3.42:2.72,RA=.68,YA=.60,teto=2.19,cin=1.50,R=sorte(six?31:12);
  const wz=z=>.935-.085*Math.max(0,(-z-2.05)/.7)**2,xs=(z,y)=>wz(z)*(1-.05*((y-1.18)/.42)**2);
  const yb=z=>{let y=.80;for(const a of ex){const d=Math.abs(z-a);if(d<RA)y=Math.max(y,YA+Math.sqrt(RA*RA-d*d))}return y};
  const lado=(z0,z1,yt)=>{const Z=new Set([z0,z1]);for(let z=z0;z<z1;z+=.22)Z.add(z);for(const a of ex)for(const d of[-RA,-.62,-.5,-.34,-.17,0,.17,.34,.5,.62,RA])if(a+d>z0&&a+d<z1)Z.add(a+d);const L=[...Z].sort((a,b)=>b-a);
    dois((s,v)=>sup(o,"tin",[0,.12,.35,.62,.86,1].map(t=>L.map(z=>{const b=Math.min(yb(z),yt-.02),y=b+(yt-b)*t;return[s*xs(z,y),y,z]})),PT,v))};
  lado(-2.72,-1.30,1.33);lado(-1.29,1.15,cin);lado(1.19,fim,1.46);
  /* faixa laranja e linhas das portas */
  const faixa=(z0,z1,y0,y1,c,e=.004,m="tin2")=>dois((s,v)=>{const n=Math.max(1,Math.round((z1-z0)/.3)),L=[];for(let i=0;i<=n;i++)L.push(z1+(z0-z1)*i/n);sup(o,m,[y0,y1].map(y=>L.map(z=>[s*(xs(z,y)+e),y,z])),c,v)});
  faixa(-1.16,.92,1.03,1.13,LA);faixa(-1.16,.92,1.145,1.16,LA);for(const z of[-1.17,-.01,.98])faixa(z-.006,z+.006,.84,1.49,PR,.003,"pre");faixa(-1.17,.98,.835,.848,PR,.003,"pre");
  dois(s=>{for(const z of[-.16,.82])o.alm("pre",s*.955,1.33,z,.035,.035,.17,.014,PR,sm);
    /* estribo */o.alm("pre",s*1.03,.66,-.12,.20,.05,1.75,.02,PL,sm);for(const z of[-.8,.6])o.cx3("pre",s*.9,.68,z,.2,.05,.06,PR,sm)});
  /* capô e para-lamas de cima */
  {const P=[];for(let j=0;j<=7;j++){const t=j/7,z=-1.28-1.42*t,q=1.52-.10*t*t-.05*Math.max(0,(t-.8)/.2),w=wz(z);P.push([[-w,1.325,z],[-w+.02,q-.10,z],[-w*.88,q-.035,z],[-w*.62,q,z],[-w*.42,q+.022,z],[0,q+.03,z],[w*.42,q+.022,z],[w*.62,q,z],[w*.88,q-.035,z],[w-.02,q-.10,z],[w,1.325,z]])}sup(o,"tin",P,PT);
    dois(s=>o.alm("pre",s*.36,1.525,-1.75,.20,.03,.34,.012,PR,sm))}
  /* frente: grade, faróis, para-choque com guincho, quebra-mato */
  o.cx3("tin",0,.96,-2.70,1.66,.40,.06,PT,sm);o.cx3("pre",0,1.0,-2.735,1.0,.30,.04,PR,sm);for(let i=0;i<4;i++)o.cx3("met",0,1.035+i*.07,-2.76,.98,.016,.02,CZ,sm);o.cx3("tin",0,1.30,-2.745,1.08,.035,.04,PT,sm);
  dois(s=>{o.alm("pre",s*.66,1.06,-2.70,.36,.22,.12,.03,PR,sm);o.alm("luz",s*.66,1.09,-2.745,.30,.15,.05,.02,[.93,.96,1],sm);for(const d of[-.07,.07])o.alm("met",s*.66+d,1.115,-2.765,.09,.09,.03,.03,AL,sm);o.cx3("luz",s*.875,1.09,-2.66,.02,.14,.14,[1,.55,.12],sm)});
  o.alm("pre",0,.66,-2.88,1.98,.27,.30,.05,PL,{sombra:0,fino:1});o.alm("pre",0,.60,-2.80,1.2,.12,.26,.04,PR,sm);o.em(0,-3.02,PI/2,()=>o.tub("met",[[-.01,.79,-.17],[-.01,.79,.17]],.045,8,CZ));o.cx3("met",0,.75,-3.035,.24,.09,.02,ME,sm);dois(s=>{o.tub("tin2",[[s*.55,.72,-3.02],[s*.55,.72,-3.11],[s*.55,.80,-3.11],[s*.55,.80,-3.02]],.018,6,LA)});
  o.tub("pre",[[-.62,.92,-2.92],[-.60,1.22,-2.90],[-.5,1.30,-2.89],[.5,1.30,-2.89],[.60,1.22,-2.90],[.62,.92,-2.92]],.032,8,PL);dois(s=>o.tub("pre",[[s*.24,.92,-2.92],[s*.24,1.29,-2.89]],.024,7,PL));
  dois(s=>{for(const x of[.36,.12])deita2(o,s*x,1.40,-2.90,.085,[1,.93,.55])});
  /* alargadores e caixas de roda */
  for(const a of ex)dois((s,v)=>{const N=14,A=i=>-.12+(PI+.24)*i/N,pf=[[.90,.665],[1.10,.70],[1.235,.695],[1.262,.665],[1.262,.60]],G=pf.map(([x,r])=>Array.from({length:N+1},(_,i)=>[s*x,YA+Math.sin(A(i))*r,a+Math.cos(A(i))*r]));sup(o,"pre",G,PL,!v);const G2=[.36,1.25].map(x=>Array.from({length:N+1},(_,i)=>[s*x,YA+Math.sin(A(i))*.652,a+Math.cos(A(i))*.652]));sup(o,"pre",G2,PR,v);chapa(o,"pre",[s*.37,.62,a-.64],[s*.37,.62,a+.64],[s*.37,1.24,a+.5],[s*.37,1.24,a-.5],PR,!v);
    o.cx3("pre",s*1.06,.34,a+.70,.36,.36,.02,BO,sm)});
  /* chassi, eixos, molas, escapamento */
  o.cx3("pre",0,.60,(fim-2.6)/2,.86,.24,fim+2.5,PR,sm);o.cx3("pre",0,.78,.4,1.72,.06,fim+.6,PR,sm);for(const a of ex){o.tub("pre",[[-.86,.56,a],[.86,.56,a]],.062,8,PL);o.bola("pre",.12,.56,a,.17,10,PL);dois(s=>{o.tub("tin2",[[s*.52,.60,a+.1],[s*.46,1.05,a+.16]],.035,7,LA);o.tub("met",[[s*.58,.52,a],[s*.56,.62,a+.62]],.024,6,CZ)})}o.tub("met",[[-.6,.66,.6],[-.62,.62,fim-.5],[-.66,.60,fim+.02]],.035,8,ME);
  /* cabine: colunas, teto, vidros */
  const x0=.895,x1=.735,za=-1.30,zt=-.60,zc=1.14,zu=1.00;
  dois((s,v)=>{o.tub("tin",[[s*x0,cin-.02,za],[s*(x0+x1)/2*1.012,(cin+teto)/2,(za+zt)/2],[s*x1,teto-.02,zt]],.047,7,PT);o.tub("pre",[[s*(x0+.006),cin-.02,.02],[s*(x1+.012),teto-.02,.06]],.046,7,PR);
    chapa(o,"tin",[s*(x0+.02),cin-.02,zc+.01],[s*(x0+.02),cin-.02,zc-.22],[s*(x1+.03),teto,zu-.16],[s*(x1+.03),teto,zu+.02],PT,v);chapa(o,"pre",[s*(x0-.03),cin-.02,zc-.2],[s*(x0-.03),cin-.02,zc],[s*(x1-.02),teto,zu],[s*(x1-.02),teto,zu-.14],IN,v);
    /* vidros das portas e borracha */chapa(o,"vid",[s*x0,cin,-.02],[s*x0,cin,za+.05],[s*(x1+.005),teto-.03,zt+.04],[s*(x1+.005),teto-.03,.03],B,v);chapa(o,"vid",[s*x0,cin,zc-.2],[s*x0,cin,.06],[s*(x1+.005),teto-.03,.10],[s*(x1+.005),teto-.03,zu-.14],B,v);o.cx3("pre",s*(x0+.012),cin-.012,-.08,.03,.024,2.42,PR,sm);
    /* retrovisor */o.tub("pre",[[s*.90,1.56,-1.04],[s*1.08,1.60,-1.06]],.022,6,PR);o.alm("pre",s*1.17,1.52,-1.05,.20,.25,.09,.035,PL,sm);o.cx3("met",s*1.17,1.55,-1.0,.16,.19,.01,[.55,.66,.78],sm)});
  {const N=8,f=(t,e)=>{const r=[];for(let i=0;i<=N;i++){const u=i/N*2-1,b=x0*(1-t)+x1*t,z=za+(zt-za)*t-.10*(1-u*u)*(1-t*.5);r.push([u*(b-.03),cin+(teto-cin-.01)*t+.015*(1-u*u)+e,z])}return r};sup(o,"vid",[f(0,0),f(.5,0),f(1,0)],B,true);
    sup(o,"pre",[f(-.05,0),f(.03,0)],PR,true);const g=(z,h,e=0)=>{const r=[];for(let i=0;i<=N;i++){const u=i/N*2-1;r.push([u*(x1+.035-e),teto+h*(1-u**4)-.02*u*u,z])}return r};sup(o,"tin",[g(zt-.10,.015),g(zt-.02,.055),g(zt+.35,.085),g(.55,.085),g(zu-.05,.06),g(zu+.07,.0)],PT,true);sup(o,"pre",[g(zt-.05,-.02,.04),g(zu+.02,-.02,.04)],[.42,.43,.45]);
    dois(s=>o.cx3("tin",s*(x1+.03),teto-.045,(zt+zu)/2,.035,.05,zu-zt+.1,PT,sm));o.q("vid",[-x0+.2,cin+.02,zc+.005],[x0-.2,cin+.02,zc+.005],[x1-.14,teto-.03,zu+.02],[-x1+.14,teto-.03,zu+.02],B);o.cx3("tin",0,1.42,zc-.02,1.80,.10,.05,PT,sm)}
  /* dentro: piso, portas, painel, bancos, volante */
  o.cx3("pre",0,.86,-.08,1.74,.05,2.45,IN,sm);dois((s,v)=>chapa(o,"pre",[s*.86,.90,-1.25],[s*.86,.90,1.10],[s*.87,cin,1.10],[s*.87,cin,-1.25],TE,v));o.q("pre",[-.86,.9,1.10],[-.86,cin+.05,1.10],[.86,cin+.05,1.10],[.86,.9,1.10],IN);o.q("pre",[-.86,.9,-1.24],[.86,.9,-1.24],[.86,cin,-1.24],[-.86,cin,-1.24],PR);
  o.alm("pre",0,1.22,-1.05,1.72,.27,.42,.06,PL,{sombra:0,fino:1});o.alm("pre",0,1.44,-1.10,1.70,.06,.36,.025,PR,sm);o.alm("pre",-.42,1.47,-.92,.36,.10,.16,.03,PR,sm);o.q("luz",[-.55,1.485,-.835],[-.29,1.485,-.835],[-.29,1.56,-.86],[-.55,1.56,-.86],[.10,.22,.30]);for(const x of[-.485,-.355])o.tor("luz",x,0,0,[[.03,0],[.032,.0005]],10,[.7,.9,1]);
  o.cx3("pre",0,1.28,-.845,.30,.20,.02,PR,sm);o.q("luz",[-.13,1.30,-.83],[.13,1.30,-.83],[.13,1.46,-.83],[-.13,1.46,-.83],[.09,.26,.36]);o.tub("luz",[[-.10,1.34,-.826],[-.02,1.39,-.826],[.04,1.37,-.826],[.10,1.43,-.826]],.004,4,[1,.72,.25]);o.alm("pre",0,.90,-.45,.26,.30,.95,.05,PL,sm);o.tub("met",[[-.02,1.2,-.62],[-.03,1.36,-.66]],.014,6,ME);o.bola("pre",-.03,1.37,-.66,.03,8,PR);
  o.cx3("pre",.24,1.30,-.835,.05,.12,.05,PR,sm);const banco=(x,z,w)=>{o.alm("pre",x,.95,z-.02,w,.22,.50,.06,CZ,{sombra:0,fino:1});o.alm("pre",x,1.10,z+.25,w,.62,.15,.06,CZ,{sombra:0,fino:1});o.alm("tin2",x,1.18,z+.168,w*.6,.44,.02,.01,mist(LA,PR,.25),sm)};
  for(const x of[-.42,.42]){banco(x,-.08,.50);o.alm("pre",x,1.76,.18,.26,.17,.09,.04,CZ,sm)}banco(0,.76,1.60);for(const x of[-.5,0,.5])o.alm("pre",x,1.74,1.02,.24,.14,.08,.035,CZ,sm);
  o.tub("pre",[[-.42,1.484,-.453],[-.42,1.30,-.79]],.028,7,PL);o.tub("pre",[[-.42,1.45,-.50],[-.62,1.47,-.47]],.010,5,PR);o.tub("pre",[[-.42,1.45,-.50],[-.22,1.47,-.47]],.010,5,PR);
  /* tubo de respiro, bagageiro do teto, barra de luz, antenas */
  o.tub("pre",[[.93,1.30,-1.62],[1.0,1.42,-1.50],[.965,1.56,-1.28],[.815,2.22,-.60],[.80,2.32,-.55]],.042,8,PL);o.alm("pre",.80,2.32,-.60,.13,.15,.17,.035,PL,sm);
  const ry=2.33;dois(s=>{o.tub("pre",[[s*.62,ry,-.50],[s*.62,ry,.95]],.017,6,PR);for(const z of[-.4,.25,.85])o.tub("pre",[[s*.66,2.24,z],[s*.62,ry,z]],.014,5,PR)});for(const z of[-.50,-.1,.3,.62,.95])o.tub("pre",[[-.62,ry,z],[.62,ry,z]],.014,5,PR);
  o.alm("pre",0,2.31,-.60,1.12,.09,.08,.02,PR,sm);for(let i=0;i<8;i++)o.cx3("luz",-.455+i*.13,2.325,-.642,.105,.06,.01,[1,1,.94],sm);dois(s=>{o.cx3("luz",s*.60,2.29,-.55,.06,.03,.05,[1,.6,.15],sm)});
  o.alm("tin2",-.28,ry+.015,.28,.46,.20,.95,.08,LA,{sombra:0,fofo:.03,fino:1});o.alm("pre",.27,ry+.015,.05,.50,.17,.48,.05,PL,{sombra:0,fino:1});o.alm("tin2",.27,ry+.015,.66,.44,.15,.34,.05,[.20,.33,.50],sm);for(const z of[.05,.5])o.tub("pre",[[-.53,ry+.02,z],[-.5,ry+.23,z],[-.06,ry+.23,z],[-.03,ry+.02,z]],.009,4,BO);for(const y of[0,.045])o.cx3("tin2",.02,ry+.02+y,.35,.0,.0,.0,LA,sm);
  o.tub("pre",[[-.78,1.46,1.24],[-.80,2.6,1.30],[-.83,3.55,1.42]],.007,4,PR);o.q("tin2",[-.835,3.30,1.39],[-.835,3.32,1.75],[-.835,3.50,1.75],[-.835,3.52,1.42],LA);o.q("tin2",[-.832,3.52,1.42],[-.832,3.50,1.75],[-.832,3.32,1.75],[-.832,3.30,1.39],LA);o.cil("met",.52,2.24,.90,.03,.025,.16,8,AL);
  /* caçamba com a carga */
  const L=fim-1.19,zm=(fim+1.19)/2;o.cx3("pre",0,.98,zm,1.62,.05,L,PR,sm);dois((s,v)=>{chapa(o,"pre",[s*.81,1.0,1.21],[s*.81,1.0,fim-.03],[s*.83,1.46,fim-.03],[s*.83,1.46,1.21],PL,v);o.cx3("pre",s*.875,1.45,zm,.11,.035,L,PR,sm)});o.cx3("tin",0,.98,1.20,1.78,.48,.03,PT,sm);o.cx3("tin",0,.86,fim-.01,1.80,.60,.05,PT,sm);o.cx3("pre",0,1.33,fim+.02,.30,.05,.02,PR,sm);if(!six)o.tub("pre",[[-.80,1.47,1.36],[-.72,1.94,1.30],[.72,1.94,1.30],[.80,1.47,1.36]],.034,8,PL);
  dois(s=>{o.cx3("luz",s*.86,1.04,fim+.018,.12,.30,.03,VM,sm);o.cx3("luz",s*.86,.98,fim+.02,.10,.05,.03,[1,.95,.9],sm)});o.alm("pre",0,.58,fim+.14,1.84,.16,.22,.04,PL,sm);
  if(six)modulo(o,fim);else{
  const lata=(x,z)=>{o.alm("tin2",x,1.03,z,.17,.44,.34,.035,LA,{sombra:0});o.tub("tin2",[[x,1.47,z-.08],[x,1.51,z-.05],[x,1.51,z+.05],[x,1.47,z+.08]],.012,5,LA);o.cil("pre",x,1.46,z+.12,.026,.026,.04,7,PR)};for(let i=0;i<4;i++)lata(-.66+i*.19,1.46);
  const cx=(x,z,w,h,d)=>{o.alm("met",x,1.03,z,w,h,d,.02,AL,sm);for(const y of[.06,h-.09])o.cx3("met",x,1.03+y,z,w+.012,.022,d+.012,ME,sm);o.cx3("pre",x,1.03+h*.62,z+d/2,.08,.05,.02,PR,sm)};cx(.38,1.52,.62,.42,.46);
  if(0){cx(-.34,2.12,.72,.56,.72);cx(.42,2.10,.62,.46,.66);o.alm("tin2",.02,1.03,2.82,1.36,.30,.42,.12,LA,{sombra:0,fino:1,fofo:.03});o.alm("tin2",-.34,1.60,2.12,.62,.22,.60,.09,[.20,.33,.50],{sombra:0,fino:1});o.alm("pre",.42,1.50,2.10,.5,.18,.5,.08,CZ,{sombra:0,fino:1})}else{o.alm("tin2",-.05,1.03,2.05,1.3,.30,.40,.12,[.20,.33,.50],{sombra:0,fino:1,fofo:.03});o.alm("pre",.30,1.03,2.46,.6,.24,.3,.09,CZ,{sombra:0,fino:1})}
  o.tub("met",[[.76,1.50,1.35],[.76,1.50,2.45]],.016,6,ME);o.cx3("tin2",.76,1.44,2.40,.02,.20,.24,LA,sm);
  }
  /* neve presa nas partes de baixo */
  for(let i=0;i<(six?46:34);i++){const s=R()<.5?-1:1,a=ex[R()*ex.length|0],t=R()*PI,r=.60+R()*.03;o.alm("neve",s*(1.0+R()*.2),YA+Math.sin(t)*r-.03,a+Math.cos(t)*r,.10+R()*.12,.035,.09+R()*.1,.017,NE,sm)}for(let i=0;i<12;i++)o.alm("neve",(R()-.5)*1.8,.915,-2.86-R()*.1,.12+R()*.14,.025,.1,.012,NE,sm);
}
/* módulo de passageiros do 6x6: duas fileiras de três lugares, janelas grandes, porta traseira com escada, bagagem no teto */
function modulo(o,fim){const z0=1.23,z1=fim-.06,W=.90,X=.875,y0=1.44,ya=1.70,yb=2.34,yt=2.50,P=[z0,z0+.10,(z0+z1)/2-.05,(z0+z1)/2+.05,z1-.12,z1];
  dois((s,v)=>{const pl=(a,b,p,q,m,c)=>chapa(o,m,[s*(p>2.3?X-.035:X),p,b],[s*(p>2.3?X-.035:X),p,a],[s*(q>2.3?X-.035:X),q,a],[s*(q>2.3?X-.035:X),q,b],c,v),de=(a,b,p,q,c)=>chapa(o,"pre",[s*(X-.05),p,a],[s*(X-.05),p,b],[s*(X-.07),q,b],[s*(X-.07),q,a],c,v);
    pl(z0,z1,y0,ya,"tin",PT);pl(z0,z1,yb,yt,"tin",PT);for(const k of[0,2,4])pl(P[k],P[k+1],ya,yb,"tin",PT);
    de(z0,z1,1.0,ya,TE);de(z0,z1,yb,yt-.02,[.42,.43,.45]);for(const k of[0,2,4])de(P[k],P[k+1],ya,yb,TE);
    for(const k of[1,3]){const a=P[k],b=P[k+1];chapa(o,"vid",[s*(X-.004),ya,b],[s*(X-.004),ya,a],[s*(X-.036),yb,a],[s*(X-.036),yb,b],B,v);o.tub("pre",[[s*(X+.004),ya,a],[s*(X+.004),ya,b],[s*(X-.028),yb,b],[s*(X-.028),yb,a],[s*(X+.004),ya,a]],.016,5,PR)}
    sup(o,"tin2",[1.53,1.60].map(y=>[z1-.02,z1-.6,z1-1.2,z0+.02].map(z=>[s*(X+.004),y,z])),LA,v);
    o.tub("pre",[[s*.62,2.30,z0+.15],[s*.62,2.25,z0+.2],[s*.62,2.25,z1-.35],[s*.62,2.30,z1-.3]],.013,6,LA);
    o.tub("pre",[[s*(X-.02),y0,z0+.01],[s*(X-.05),yt-.02,z0+.01]],.028,6,PR);o.tub("pre",[[s*(X-.02),y0,z1],[s*(X-.05),yt-.02,z1]],.028,6,PR)});
  /* frente e traseira */
  for(const[z,s]of[[z0,1],[z1,-1]])for(const w of[1,-1]){const m=w>0?"tin":"pre",k=w>0?PT:TE,e=z+(w>0?0:.035*s),q=(a,b,p,t)=>{const A=[a,p,e],D=[b,p,e],E=[b,t,e],F=[a,t,e];(s*w>0)?o.q(m,D,A,F,E,k):o.q(m,A,D,E,F,k)};q(-X+.02,X-.02,s>0?1.46:1.0,1.74);q(-X+.02,-.52,1.74,2.28);q(.52,X-.02,1.74,2.28);q(-X+.04,X-.04,2.28,yt)}
  for(const z of[z0+.015,z1-.015]){o.q("vid",[-.52,1.74,z],[.52,1.74,z],[.52,2.28,z],[-.52,2.28,z],B);o.q("vid",[.52,1.74,z],[-.52,1.74,z],[-.52,2.28,z],[.52,2.28,z],B)}
  o.tub("pre",[[-.56,1.06,z1+.012],[-.56,2.36,z1+.012],[.56,2.36,z1+.012],[.56,1.06,z1+.012]],.012,5,PR);o.alm("pre",.42,1.50,z1+.03,.05,.16,.05,.014,PR,sm);for(const x of[-1,1])o.tub("met",[[x*.68,1.25,z1+.02],[x*.68,1.25,z1+.07],[x*.68,1.95,z1+.07],[x*.68,1.95,z1+.02]],.014,6,ME);
  for(let i=0;i<3;i++)o.cx3("met",0,.30+i*.22,z1+.30-i*.07,.62,.03,.17,ME,sm);dois(s=>o.tub("met",[[s*.31,.30,z1+.31],[s*.31,.98,z1+.09]],.016,5,CZ));
  /* teto curvo, escotilha, luz de dentro */
  {const N=8,g=(z,h)=>{const r=[];for(let i=0;i<=N;i++){const u=i/N*2-1;r.push([u*(X-.005),yt+h*(1-u**4)-.03*u*u,z])}return r};sup(o,"tin",[g(z0-.05,.0),g(z0+.05,.05),g((z0+z1)/2,.08),g(z1-.05,.05),g(z1+.05,.0)],PT,true);sup(o,"pre",[g(z0+.01,-.03),g(z1-.01,-.03)],[.42,.43,.45]);o.alm("pre",.42,yt+.06,(z0+z1)/2+.3,.52,.05,.52,.05,CZ,sm);for(const z of[z0+.55,z1-.55])o.q("luz",[-.22,yt-.042,z-.04],[-.22,yt-.042,z+.04],[.22,yt-.042,z+.04],[.22,yt-.042,z-.04],[.95,.88,.70])}
  /* piso emborrachado, tapete, aquecedor */
  o.cx3("pre",0,1.0,(z0+z1)/2,1.66,.035,z1-z0-.06,IN,sm);o.cx3("tin2",0,1.036,(z0+z1)/2,.36,.006,z1-z0-.2,mist(LA,PR,.55),sm);o.alm("met",0,1.05,z0+.13,.50,.20,.14,.03,CZ,sm);for(let i=0;i<5;i++)o.cx3("luz",-.16+i*.08,1.10,z0+.203,.05,.10,.004,[1,.42,.12],sm);
  /* bancos com encosto, apoio de cabeça e cintos */
  for(const z of[1.86,2.78]){o.cx3("pre",0,1.03,z,1.52,.13,.34,PR,sm);for(const x of[-.5,0,.5]){o.alm("pre",x,1.15,z-.02,.47,.20,.48,.06,CZ,{sombra:0,fino:1});o.alm("pre",x,1.31,z+.25,.46,.60,.13,.06,CZ,{sombra:0,fino:1});o.alm("tin2",x,1.38,z+.18,.28,.44,.02,.01,mist(LA,PR,.25),sm);o.alm("pre",x,1.95,z+.25,.25,.15,.09,.04,CZ,sm);dois(s=>o.cx3("tin2",x+s*.13,1.355,z-.06,.035,.006,.32,LA,sm))}}
  /* bagagem no teto */
  const yr=yt+.13;dois(s=>{o.tub("pre",[[s*.70,yr,z0+.05],[s*.70,yr,z1-.05]],.018,6,PR);for(const z of[z0+.1,(z0+z1)/2,z1-.1])o.tub("pre",[[s*.74,yt-.03,z],[s*.70,yr,z]],.014,5,PR)});for(let i=0;i<5;i++)o.tub("pre",[[-.70,yr,z0+.1+i*(z1-z0-.2)/4],[.70,yr,z0+.1+i*(z1-z0-.2)/4]],.013,5,PR);
  o.alm("tin2",-.34,yr+.01,z0+.55,.52,.24,.86,.10,LA,{sombra:0,fino:1,fofo:.03});o.alm("tin2",.30,yr+.01,z0+.40,.48,.20,.54,.08,[.20,.33,.50],{sombra:0,fino:1});o.alm("met",-.30,yr+.01,z1-.50,.60,.28,.62,.03,AL,sm);for(const x of[-.45,-.15])o.tub("pre",[[x,yr,z1-.82],[x,yr+.30,z1-.78],[x,yr+.30,z1-.22],[x,yr,z1-.18]],.009,4,BO);o.em(.34,z1-.42,0,()=>{for(const x of[-.10,.10])o.alm("tin2",x,yr+.02,0,.10,.05,1.0,.02,x<0?[.85,.15,.1]:[.9,.75,.15],sm)});
  o.cx3("luz",0,yt-.02,z1+.05,.36,.05,.03,VM,sm);dois(s=>{o.cx3("luz",s*.72,yt-.10,z1+.012,.10,.06,.02,[1,.6,.15],sm);o.cx3("luz",s*.80,1.12,fim+.02,.12,.24,.03,VM,sm)})}
function deita2(o,x,y,z,r,c){/* farol redondo virado para a frente */const q=new Obra;q.tor("pre",0,0,0,[[.001,0],[r*.7,.01],[r*1.08,.05],[r*1.08,.085]],14,PR);q.tor("luz",0,0,0,[[r*1.02,.08],[r*.6,.095],[.001,.10]],14,c);for(const m in q.s){const A=q.s[m],S=o.k(m),b=S.p.length/3;for(let i=0;i<A.p.length;i+=3)o.v(S,[x+A.p[i],y+A.p[i+2],z-A.p[i+1]],[A.n[i],A.n[i+2],-A.n[i+1]],0,0,[A.c[i],A.c[i+1],A.c[i+2]]);for(const i of A.i)S.i.push(b+i)}}
/* volante inclinado como o dos outros carros do jogo (-0,42 rad) */
function volante(o,x,y,z,r){const f=(X,Y,Z)=>[x+X,y+Y,z+Z],P=[];for(let i=0;i<=28;i++){const t=i/28*2*PI;P.push(f(Math.cos(t)*r,Math.sin(t)*r,0))}o.tub("pre",P,.017,8,(p,i)=>PR);o.tub("tin2",[f(-.012,r,0),f(.012,r,0)],.0185,8,LA);for(const a of[.12,PI-.12,-PI/2])o.tub("met",[f(0,0,-.01),f(Math.cos(a)*r,Math.sin(a)*r,0)],.012,5,CZ);o.tub("pre",[f(0,0,.014),f(0,0,-.05)],.055,12,PR);o.cx3("met",x,y-.012,z+.0155,.05,.024,.004,AL,sm)}
/* pneu balão de 44 polegadas com cravos, e a roda */
function pneu(o){const R=.56,W=.23,N=40,pf=[[-.62*W,.30],[-.95*W,.36],[-1.0*W,.44],[-.93*W,.515],[-.78*W,.55],[-.40*W,.56],[0,.562],[.40*W,.56],[.78*W,.55],[.93*W,.515],[1.0*W,.44],[.95*W,.36],[.62*W,.30]];
  sup(o,"bor",pf.map(([x,r],j)=>Array.from({length:N+1},(_,i)=>{const t=i/N*2*PI,k=(i%N+(j>3&&j<9?j%2:0))%2&&j>2&&j<10?.028:0,q=r-k;return[x,Math.sin(t)*q,-Math.cos(t)*q]})),(p,i,j)=>(i%2&&j>2&&j<10?[.035,.036,.04]:mist(BO,[.10,.10,.105],j>4&&j<8?.8:.2)));
  const roda=(s)=>{deita(o,q=>{const e=s;q.tor("met",0,0,0,[[.315,e*.13],[.305,e*.175],[.27,e*.17],[.255,e*.06],[.15,e*.03],[.09,e*.07],[.075,e*.13],[.001,e*.135]].map(p=>p),20,(CZ),{dentro:e<0?0:0})})};
  /* a face de fora (x positivo) e o fundo escuro do lado de dentro */
  const face=[[.315,.13],[.305,.175],[.268,.17],[.25,.055],[.155,.03],[.10,.065],[.08,.13],[.002,.135]],c=[AL,AL,AL,CZ,ME,ME,PR,PR];sup(o,"met",face.map(([r,x])=>Array.from({length:21},(_,i)=>{const t=i/20*2*PI;return[x,Math.sin(t)*r,-Math.cos(t)*r]})),(p,i,j)=>j===3||j===4?(i%4<2?mist(c[j],PR,.75):c[j]):c[j]);void roda;
  for(let i=0;i<12;i++){const t=i/12*2*PI;o.alm("met",.175,Math.sin(t)*.288-.01,Math.cos(t)*.288,.014,.02,.02,.006,PR,sm)}for(let i=0;i<6;i++){const t=(i+.5)/6*2*PI;o.alm("met",.055,Math.sin(t)*.118-.012,Math.cos(t)*.118,.03,.024,.024,.008,AL,sm)}
  sup(o,"pre",[[.31,-.13],[.24,-.05],[.002,-.05]].map(([r,x])=>Array.from({length:17},(_,i)=>{const t=i/16*2*PI;return[x,Math.sin(t)*r,-Math.cos(t)*r]})),PR,true)}

/* ---------- moto de neve ---------- */
function moto(o){
  /* esteira: laço com cravos */
  {const zf=-.18,zr=1.28,r=.155,y=.165,w=.25,Q=[];const n=8;for(let i=0;i<=9;i++)Q.push([zf+(zr-zf)*i/9,.012]);for(let i=1;i<=n;i++){const t=-PI/2+PI*i/n;Q.push([zr+Math.cos(t)*r,y+Math.sin(t)*r])}for(let i=1;i<=9;i++){const t=i/9;Q.push([zr+(zf-.30-zr)*t,y+r+.10*t])}for(let i=1;i<=n;i++){const t=PI/2+PI*i/n;Q.push([zf-.12+Math.cos(t)*r*1.15,y+.05+Math.sin(t)*(r+.04)])}
    sup(o,"bor",[-w,w].map(x=>Q.map(p=>[x,p[1],p[0]])),(p,i)=>i%2?[.10,.10,.105]:BO,true);sup(o,"bor",[-w+.02,w-.02].map(x=>Q.map(p=>[x,p[1]+(p[1]<.1?.03:-.02),p[0]])),PR);dois((s,v)=>{for(let i=0;i<Q.length-1;i+=1){if(i%2)continue;const a=Q[i],b=Q[i+1],nx=b[1]-a[1],nz=a[0]-b[0],l=H(nx,nz)||1;void nx;o.tub("bor",[[s*w*.98,a[1],a[0]],[s*w*.2,a[1],a[0]]],.014,4,BO);void nz;void l}
      for(const z of[.0,.45,.9,1.28])deitaRoda(o,s*.13,.155,z,z===1.28?.13:.085,.05,CZ);o.tub("met",[[s*.16,.10,-.25],[s*.16,.06,.1],[s*.16,.06,1.2]],.018,5,ME)})}
  /* túnel, estribos, para-lama traseiro */
  o.alm("met",0,.40,.62,.56,.14,1.55,.03,CZ,sm);dois((s,v)=>{chapa(o,"pre",[s*.285,.26,1.36],[s*.285,.26,-.15],[s*.285,.46,-.15],[s*.285,.46,1.36],PL,v);o.alm("pre",s*.37,.265,.40,.20,.035,1.35,.012,PL,sm);for(let i=0;i<7;i++)o.cx3("met",s*.37,.302,-.1+i*.16,.16,.006,.05,ME,sm);o.tub("pre",[[s*.45,.29,-.15],[s*.46,.42,-.36]],.018,6,PR)});
  o.q("bor",[-.24,.10,1.52],[.24,.10,1.52],[.25,.47,1.42],[-.25,.47,1.42],BO);o.q("bor",[.24,.10,1.515],[-.24,.10,1.515],[-.25,.47,1.415],[.25,.47,1.415],BO);
  /* carenagem */
  {const K=[[-1.42,.10,.40,.46],[-1.36,.20,.36,.56],[-1.20,.32,.32,.66],[-.98,.40,.30,.76],[-.74,.43,.30,.86],[-.50,.41,.32,.90],[-.28,.34,.34,.86],[-.10,.24,.36,.72]],n=12,P=K.map(([z,w,y0,y1])=>Array.from({length:n+1},(_,i)=>{const t=-.25*PI+1.5*PI*i/n,c=Math.cos(t),s=Math.sin(t),q=Math.abs(c)**.72*Math.sign(c),u=Math.abs(s)**.8*Math.sign(s),m=(y0+y1)/2;return[q*w,m+u*(y1-y0)/2*(u>0?1:.9),z]}));
    sup(o,"tin",P,(p,i,j)=>i<2||i>n-2?PR:PT);sup(o,"pre",[P[0],P[0].map(()=>[0,.43,-1.44])],PR);
    dois((s,v)=>{o.alm("luz",s*.15,.60,-1.255,.17,.055,.10,.02,[.95,.97,1],sm);o.alm("pre",s*.15,.55,-1.30,.19,.045,.08,.015,PR,sm);sup(o,"pre",[.40,.52].map((y,k)=>[-.95,-.8,-.65,-.5].map(z=>[s*(.425+.01*k),y+(z+.9)*.10,z])),PR,!v);sup(o,"tin2",[.60,.66].map(y=>[-1.0,-.8,-.6,-.4].map(z=>[s*(.40+.02*(1-Math.abs(z+.7))-.02),y+(z+1)*.12,z])),LA,!v)});o.alm("pre",0,.78,-.86,.34,.05,.30,.02,PR,sm)}
  /* para-brisa e guidão */
  sup(o,"vid",[0,.5,1].map(t=>Array.from({length:9},(_,i)=>{const u=i/8*2-1,w=.30-.06*t;return[u*w,.84+.42*t-.05*u*u,-.80+.30*t+.10*u*u]})),B,true);sup(o,"vid",[0,.5,1].map(t=>Array.from({length:9},(_,i)=>{const u=i/8*2-1,w=.30-.06*t;return[u*w,.84+.42*t-.05*u*u,-.798+.30*t+.10*u*u]})),B);
  o.tub("pre",[[0,.80,-.44],[0,1.02,-.30]],.045,8,PR);o.tub("pre",[[-.375,1.085,-.235],[-.27,1.07,-.255],[-.12,1.04,-.30],[.12,1.04,-.30],[.27,1.07,-.255],[.375,1.085,-.235]],.016,7,PR);dois(s=>{o.tub("bor",[[s*.25,1.066,-.26],[s*.375,1.085,-.235]],.026,8,BO);o.alm("pre",s*.33,1.05,-.33,.20,.15,.10,.05,PL,sm)});o.alm("pre",0,.99,-.36,.20,.10,.09,.03,PR,sm);o.q("luz",[-.075,1.03,-.312],[.075,1.03,-.312],[.075,1.09,-.345],[-.075,1.09,-.345],[.12,.45,.60]);
  /* banco de dois lugares, encosto, bagageiro */
  {const P=[[-.16,.13,.80],[-.02,.16,.83],[.25,.18,.815],[.52,.185,.825],[.62,.185,.86],[.86,.18,.87],[1.0,.17,.86],[1.05,.14,.80]].map(([z,w,h])=>[[-w-.02,.54,z],[-w-.01,h-.06,z],[-w*.8,h,z],[0,h+.012,z],[w*.8,h,z],[w+.01,h-.06,z],[w+.02,.54,z]]);sup(o,"pre",P,(p,i)=>i===2||i===3||i===4?CZ:PL,true);o.q("pre",[-.16,.54,1.05],[.16,.54,1.05],[.14,.80,1.05],[-.14,.80,1.05],PL)}
  dois(s=>o.tub("pre",[[s*.15,.60,1.03],[s*.16,1.0,1.12]],.015,6,PR));o.alm("pre",0,.98,1.10,.36,.24,.08,.035,CZ,{sombra:0,fino:1});dois(s=>o.tub("pre",[[s*.22,.80,.75],[s*.27,.86,.85],[s*.25,.82,1.0]],.014,6,PR));
  o.cx3("pre",0,.56,1.30,.50,.03,.36,PR,sm);o.alm("tin2",0,.59,1.30,.48,.22,.32,.08,LA,{sombra:0,fino:1,fofo:.02});for(const x of[-.12,.12])o.tub("pre",[[x,.59,1.13],[x,.82,1.16],[x,.82,1.44],[x,.59,1.47]],.008,4,BO);o.cx3("luz",0,.50,1.455,.30,.05,.02,VM,sm);
  /* braços da suspensão */
  dois(s=>{o.tub("met",[[s*.24,.40,-1.05],[s*.52,.24,-.98]],.018,6,CZ);o.tub("met",[[s*.24,.40,-.78],[s*.52,.24,-.96]],.018,6,CZ);o.tub("tin2",[[s*.26,.60,-.96],[s*.48,.27,-.97]],.030,7,LA);o.tub("met",[[s*.53,.14,-.97],[s*.53,.34,-.95]],.024,7,ME)});o.tub("met",[[-.17,.30,-1.36],[-.12,.36,-1.46],[.12,.36,-1.46],[.17,.30,-1.36]],.018,6,ME)}
function deitaRoda(o,x,y,z,r,w,c){sup(o,"pre",[[r*.2,-w/2],[r,-w/2],[r,w/2],[r*.2,w/2]].map(([R,X])=>Array.from({length:11},(_,i)=>{const t=i/10*2*PI;return[x+X,y+Math.sin(t)*R,z-Math.cos(t)*R]})),c)}
/* esqui: x = 0, eixo da direção em z = 0 */
function esqui(o){const Q=[[-.62,.17],[-.56,.10],[-.46,.045],[-.32,.015],[-.1,.008],[.2,.008],[.44,.012],[.52,.03]];sup(o,"tin2",[-.085,-.05,.05,.085].map((x,k)=>Q.map(p=>[x,p[1]+(k===1||k===2?.012:.03),p[0]])),LA);sup(o,"pre",[-.085,.085].map(x=>Q.map(p=>[x,p[1]-.004,p[0]])),PR,true);o.tub("pre",[[0,.05,-.10],[0,.16,-.02],[0,.16,.04],[0,.05,.12]],.022,6,PL);o.tub("pre",[[-.06,.17,-.61],[0,.20,-.55],[.06,.17,-.61]],.010,5,PR);o.tub("met",[[0,.0,-.35],[0,.0,.4]],.008,4,ME)}

/* ---------- fat bike ---------- */
const BK={zf:-.62,zr:.52,r:.375,px:.09,py:.335,pz:.10};
function bici(o){const M=[0,.335,.10],S=[0,.80,.265],T=[0,.92,-.375],U=[0,.79,-.41],t=(a,b,r,c=PT,m="tin")=>o.tub(m,[a,b],r,8,c);
  t(M,S,.021);t(U,M,.027);t(T,[0,.775,.258],.022);t([0,.955,-.366],[0,.775,-.415],.027);
  dois(s=>{o.tub("tin",[[s*.035,.76,.255],[s*.085,.62,.34],[s*.095,.375,.52]],.011,6,PT);o.tub("tin",[[s*.04,.335,.13],[s*.088,.335,.24],[s*.095,.375,.52]],.013,6,PT);o.tub("pre",[[s*.035,.80,-.412],[s*.085,.785,-.43],[s*.092,.60,-.52],[s*.095,.375,-.62]],.016,7,PL)});o.alm("pre",0,.775,-.42,.20,.04,.05,.015,PL,sm);
  /* selim, guidão com luvas térmicas, farol */
  t(S,[0,.93,.315],.014,ME,"met");o.alm("pre",0,.93,.325,.15,.05,.17,.024,PR,{sombra:0,fino:1});o.alm("pre",0,.935,.20,.055,.035,.16,.016,PR,sm);t([0,.95,-.367],[0,1.0,-.40],.016,PR,"pre");o.tub("pre",[[-.37,1.035,-.345],[-.12,1.01,-.40],[0,1.0,-.405],[.12,1.01,-.40],[.37,1.035,-.345]],.013,7,PR);dois(s=>{o.alm("tin2",s*.30,.955,-.40,.21,.17,.20,.075,LA,{sombra:0,fino:1,a:s*.15});o.alm("pre",s*.30,.975,-.29,.16,.13,.05,.024,PR,{sombra:0,a:s*.15})});o.alm("luz",0,.955,-.47,.06,.05,.05,.015,[1,1,.92],sm);o.alm("luz",0,.86,.37,.035,.05,.02,.008,VM,sm);
  /* bolsas de expedição */
  {const f=(x)=>[[x,.44,.03],[x,.74,.16],[x,.79,-.30],[x,.72,-.33]];const a=f(.032),b=f(-.032);o.q("pre",a[0],a[1],a[2],a[3],PL);o.q("pre",b[3],b[2],b[1],b[0],PL);o.q("pre",b[0],a[0],a[3],b[3],PR)}o.alm("tin2",0,.86,.55,.15,.14,.36,.06,LA,{sombra:0,fino:1});dois(s=>{o.tub("pre",[[s*.10,.375,.54],[s*.09,.80,.50]],.007,4,PR);o.alm("pre",s*.16,.43,.58,.12,.34,.28,.04,PL,{sombra:0,fino:1});o.cx3("tin2",s*.223,.60,.58,.004,.05,.20,LA,sm)});o.cx3("pre",0,.795,.56,.16,.012,.34,PR,sm);
  /* corrente e câmbio */
  sup(o,"met",[.076,.079].map(x=>Array.from({length:17},(_,i)=>{const t=i/16*2*PI;return[x,.335+Math.sin(t)*.075,.10-Math.cos(t)*.075]})),ME);o.tub("met",[[.075,.405,.11],[.075,.42,.50]],.006,4,ME);o.tub("met",[[.075,.265,.10],[.075,.33,.54]],.006,4,ME);deitaRoda(o,.072,.375,.52,.048,.03,ME);o.tub("pre",[[.09,.375,.52],[.10,.27,.56]],.012,5,PR)}
function rodaBici(o){const r=BK.r;deita(o,q=>{const P=[];void P;q.tor("bor",0,0,0,[[r-.105,-.042],[r-.05,-.060],[r-.012,-.044],[r,-.016],[r,.016],[r-.012,.044],[r-.05,.060],[r-.105,.042]],30,BO,{cor:(p,t,i)=>Math.round(i*30)%2&&t>.2&&t<.8?[.10,.10,.105]:BO});q.tor("met",0,0,0,[[r-.10,-.040],[r-.125,-.036],[r-.125,.036],[r-.10,.040]],30,LA,{dentro:1,cor:(p,t,i)=>Math.round(i*30)%3?LA:PR});q.cil("met",0,-.055,0,.026,.026,.11,8,PR)});
  for(let i=0;i<18;i++){const t=i/18*2*PI,s=i%2?1:-1,c=Math.cos(t),n=Math.sin(t);o.tub("met",[[s*.045,n*.025,c*.025],[0,Math.sin(t+s*.18)*(r-.12),Math.cos(t+s*.18)*(r-.12)]],.0022,3,AL)}deitaRoda(o,-.052,0,0,.08,.003,ME)}
function pedal(o){/* centro no movimento central; manivela direita para baixo */o.tub("met",[[-.075,0,0],[.085,0,0]],.016,6,ME);dois(s=>{o.tub("met",[[s*.09,0,0],[s*.10,-s*.17,0]],.012,6,CZ);o.alm("pre",s*.155,-s*.17-.012,0,.10,.022,.09,.008,PR,sm)})}
/* bandeirola da trilha */
function bandeirola(o){o.tub("pre",[[0,-.3,0],[.01,1.7,0]],.014,5,[.20,.20,.21]);const f=(z,k)=>[[0,1.36,z],[.40,1.40,z+.05],[.42,1.62,z+.05],[0,1.68,z]];const a=f(0);o.q("tin2",a[0],a[1],a[2],a[3],LA);o.q("tin2",a[1],a[0],a[3],a[2],LA)}

const BRI={tin:[0,.9,1],tin2:[0,.35,0],pre:[0,.25,0],met:[0,.8,0],bor:[0,.05,0],luz:[1,.3,0],neve:[0,0,0]};
const VS=`attribute vec3 color;attribute vec3 aM;uniform vec3 uA,uS,uD;uniform float uE;varying vec3 vC;
void main(){
#ifdef USE_INSTANCING
mat4 q=modelMatrix*instanceMatrix;
#else
mat4 q=modelMatrix;
#endif
vec4 p=q*vec4(position,1.);vec3 n=normalize(mat3(q)*normal),v=normalize(cameraPosition-p.xyz),c=color;
#ifdef USE_INSTANCING_COLOR
c=mix(c,c*instanceColor,aM.z);
#endif
float d=max(0.,dot(n,uD)),s=pow(max(0.,dot(reflect(-uD,n),v)),22.)*aM.y,f=pow(1.-max(0.,dot(n,v)),3.)*aM.y;
vec3 l=c*(uA*(.80+.20*n.y+.12*max(0.,-n.y))+uS*d)+uS*s*.75+uA*f*.42;
vC=mix(l,c*uE,aM.x);gl_Position=projectionMatrix*viewMatrix*p;}`,FS="varying vec3 vC;void main(){gl_FragColor=vec4(min(vC,vec3(1.)),1.);}",
VV=VS.replace("vC=mix(l,c*uE,aM.x);","vC=uA*(.10+.55*f)+uS*(s*1.6+.06);vA=.30+.55*f+min(.5,s);").replace("varying vec3 vC;","varying vec3 vC;varying float vA;"),FV="varying vec3 vC;varying float vA;void main(){gl_FragColor=vec4(min(vC,vec3(1.)),min(.92,vA));}";

/* fichas para a direção, os lugares e o som. som: pol = diesel, ski = moto de neve; mudo = sem motor */
const banco4=(npc)=>{const a=[{x:-.42,y:1.20,z:-.10,low:1},{x:.42,y:1.20,z:-.10,low:1}],b=[{x:-.5,y:1.22,z:.74,low:2},{x:.5,y:1.22,z:.74,low:2},{x:0,y:1.22,z:.74,low:2}],m=[1.84,2.76].flatMap(z=>[-.5,.5,0].map(x=>({x,y:1.40,z,low:2})));return npc?[a[1],b[0],b[1],...m]:[...a,...b]};
export const FICHA={
  ar4:{n:"ar4",lbl:"o 4x4 polar",nome:"4x4 polar",som:"pol",whl:[-.42,1.50,-.44,.19],hw:1.27,hl:2.98,wb:3.48,ex:[-1.86,1.62],tr:1.03,r:.56,vmax:23,acc:3.4,brk:5.2,rev:4.5,dmax:.55,ade:5.2,ch:2.2,cam:9.5,rolo:.045,seats:banco4(),pref:[1,2,3,4]},
  ar6:{n:"ar6",lbl:"o 6x6 da motorista",nome:"6x6 da motorista",som:"pol",npc:1,whl:null,hw:1.27,hl:3.35,wb:3.9,ex:[-1.86,1.42,2.66],tr:1.03,r:.56,vmax:22,acc:3.0,brk:4.6,rev:4,dmax:.55,ade:5.2,ch:2.3,cam:12,rolo:.04,seats:banco4(1),pref:[0,1,2,3,4,5,6,7,8]},
  ski:{n:"ski",lbl:"a moto de neve",nome:"Moto de neve",som:"ski",aberto:1,mon:"moto",whl:[0,1.035,-.225,.36],hw:.62,hl:1.52,wb:1.9,ex:[-.97,.75],tr:.53,r:.16,vmax:33,acc:6.2,brk:6.4,rev:2.5,dmax:.62,ade:6.4,ch:1.3,cam:6.4,rolo:-.16,seats:[{x:0,y:.90,z:.30},{x:0,y:.96,z:.80}],pref:[1]},
  fat:{n:"fat",lbl:"a fat bike",nome:"Fat bike",mudo:1,aberto:1,mon:"bici",whl:[0,.975,-.33,.345],hw:.42,hl:.92,wb:1.14,ex:[BK.zf,BK.zr],tr:0,r:BK.r,vmax:7.2,acc:1.5,brk:3.6,rev:.9,dmax:.7,ade:5.0,ch:1.3,cam:5.2,rolo:-1,seats:[{x:0,y:1.0,z:.31}],pref:[]}};
/* vagas: [modelo, x, z, rumo, cor] em metros do aeroporto */
export const VAGAS=[["ar4",92.5,-1330.5,.15,0xa8261c],["ar4",88.2,-1329.5,.15,0x274b78],["ar6",96,-1398,-2.2,0xf2f4f6],["ski",101.5,-1335.5,.6,0xd8702a],["ski",104.3,-1336.6,.6,0xf0f2f4],["ski",107.1,-1337.7,.6,0x274b78],["ski",109.9,-1338.8,.6,0xa8261c],["fat",112,-1331,-1.9,0xd9dde0],["fat",113.1,-1328.6,-1.9,0x2f3a46],["fat",114.2,-1326.2,-1.9,0xd9dde0],["fat",115.3,-1323.8,-1.9,0x2f3a46]];

export async function cria(C,P){
  const T=C.T,raiz=new T.Group;raiz.name="wfVeiculos125";let t0=performance.now();const pausa=async()=>{if(performance.now()-t0>C.fatia){await new Promise(r=>setTimeout(r,0));t0=performance.now();if(C.parou())throw new Error("parou")}};
  const D=new T.Vector3(...SOL).normalize(),U={uA:{value:new T.Vector3},uS:{value:new T.Vector3},uD:{value:D},uE:{value:1}},M=new T.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS}),M2=new T.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS}),MV=new T.ShaderMaterial({uniforms:U,vertexShader:VV,fragmentShader:FV,transparent:true,depthWrite:false});
  const solto=[M,M2,MV],L={raiz,tri:0,desenhos:0};let feito=0;
  const geo=(o,vid)=>{const p=[],n=[],c=[],m=[],ix=[];for(const k in o.s){if((k==="vid")!==!!vid)continue;const S=o.s[k],b=p.length/3,e=BRI[k]||[0,.5,0];for(const v of S.p)p.push(v);for(const v of S.n)n.push(v);for(const v of S.c)c.push(Math.max(0,Math.min(255,Math.round(v*255))));for(let i=0;i<S.p.length/3;i++)m.push(e[0]*255,e[1]*255,e[2]*255);for(const i of S.i)ix.push(b+i)}
    const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(new Float32Array(p),3));g.setAttribute("normal",new T.BufferAttribute(new Float32Array(n),3));g.setAttribute("color",new T.BufferAttribute(new Uint8Array(c),3,true));g.setAttribute("aM",new T.BufferAttribute(new Uint8Array(m),3,true));g.setIndex(new T.BufferAttribute(p.length/3>65535?new Uint32Array(ix):new Uint16Array(ix),1));return g};
  const inst=(g,mt,n,nome,cores)=>{const k=new T.InstancedMesh(g,mt,n);k.name=nome;k.frustumCulled=false;k.instanceMatrix.setUsage(T.DynamicDrawUsage);if(cores){const a=new Float32Array(n*3);cores.forEach((h,i)=>a.set(cor(h),i*3));k.instanceColor=new T.InstancedBufferAttribute(a,3)}raiz.add(k);L.tri+=g.index.count/3*n;return k};
  const faz=async(f)=>{const o=new Obra;f(o);await pausa();return o};
  try{
  const de=k=>VAGAS.filter(v=>v[0]===k),cores=k=>de(k).map(v=>v[4]);
  const o4=await faz(o=>carro(o,0)),o6=await faz(o=>carro(o,1)),om=await faz(moto),ob=await faz(bici),op=await faz(pneu),oe=await faz(esqui),or=await faz(rodaBici),od=await faz(pedal),of=await faz(bandeirola),ov=await faz(o=>volante(o,0,0,0,.19));
  const K={ar4:inst(geo(o4),M,2,"4x4",cores("ar4")),ar6:inst(geo(o6),M,1,"6x6",cores("ar6")),ski:inst(geo(om),M,4,"moto",cores("ski")),fat:inst(geo(ob),M,4,"fatbike",cores("fat"))};await pausa();
  const V={ar4:inst(geo(o4,1),MV,2,"vidro4"),ar6:inst(geo(o6,1),MV,1,"vidro6"),ski:inst(geo(om,1),MV,4,"vidroM")};for(const k in V)V[k].renderOrder=6;
  const RO=inst(geo(op),M2,14,"pneus"),RE=inst(geo(oe),M2,8,"esquis"),RB=inst(geo(or),M2,8,"rodasBici"),RP=inst(geo(od),M2,4,"pedais"),RV=inst(geo(ov),M2,3,"volantes");await pausa();
  /* bandeirolas da estrada até a parede e das trilhas */
  const BD=[];for(const c of P.estradas||[])for(let i=0;i<c.length-1;i++){const[a,b]=[c[i],c[i+1]],l=H(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/42)),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;for(let j=0;j<n;j++){const s=(j&1?1:-1)*4.2;BD.push([a[0]+(b[0]-a[0])*j/n-uz*s,a[1]+(b[1]-a[1])*j/n+ux*s])}}
  const m4=new T.Matrix4,m5=new T.Matrix4,q4=new T.Quaternion,eu=new T.Euler(0,0,0,"YXZ"),v1=new T.Vector3,v2=new T.Vector3,UM=new T.Vector3(1,1,1);
  const FL=inst(geo(of),M2,Math.max(1,BD.length),"bandeirolas");const planta=()=>{BD.forEach((b,i)=>{m4.compose(v1.set(b[0],P.chaoV?P.chaoV(b[0],b[1]):0,b[1]),q4.setFromEuler(eu.set(.04*Math.sin(i*3.1),.9+.3*Math.sin(i),.05*Math.cos(i*2.3))),UM);FL.setMatrixAt(i,m4)});FL.instanceMatrix.needsUpdate=true};planta();L.planta=planta;
  /* sombra de contato */
  const cv=document.createElement("canvas");cv.width=cv.height=64;{const x=cv.getContext("2d");x.shadowColor="#000";x.shadowBlur=12;x.shadowOffsetX=100;x.fillStyle="#000";x.fillRect(-84,16,32,32)}const ts=new T.CanvasTexture(cv);solto.push(ts);
  const mb=new T.MeshBasicMaterial({map:ts,transparent:true,opacity:.62,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});solto.push(mb);const gp=new T.PlaneGeometry(1,1);gp.rotateX(-PI/2);const SB=inst(gp,mb,VAGAS.length,"sombras");SB.renderOrder=-.2;
  /* luz dos faróis no chão, só à noite */
  const c2=document.createElement("canvas");c2.width=64;c2.height=128;{const x=c2.getContext("2d");const g=x.createRadialGradient(32,96,2,32,70,60);g.addColorStop(0,"rgba(255,250,232,.95)");g.addColorStop(.45,"rgba(255,246,220,.38)");g.addColorStop(1,"rgba(255,244,214,0)");x.fillStyle=g;x.fillRect(0,0,64,128);const h=x.createLinearGradient(0,0,64,0);h.addColorStop(0,"rgba(0,0,0,1)");h.addColorStop(.28,"rgba(0,0,0,0)");h.addColorStop(.72,"rgba(0,0,0,0)");h.addColorStop(1,"rgba(0,0,0,1)");x.globalCompositeOperation="destination-out";x.fillStyle=h;x.fillRect(0,0,64,128);x.fillStyle="rgba(0,0,0,1)";const z=x.createLinearGradient(0,112,0,128);z.addColorStop(0,"rgba(0,0,0,0)");z.addColorStop(1,"rgba(0,0,0,1)");x.fillStyle=z;x.fillRect(0,100,64,28)}
  const tf=new T.CanvasTexture(c2),mf=new T.MeshBasicMaterial({map:tf,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,opacity:.75});solto.push(tf,mf);const FA=inst(gp.clone(),mf,VAGAS.length,"farois");FA.renderOrder=-.1;FA.visible=false;
  /* marcas dos pneus: fita circular de placas */
  const NM=C.leve?700:1100,gm=new T.BufferGeometry,pm=new Float32Array(NM*12),im=new Uint16Array(NM*6);for(let i=0;i<NM;i++)im.set([i*4,i*4+1,i*4+3,i*4,i*4+3,i*4+2],i*6);gm.setAttribute("position",new T.BufferAttribute(pm,3).setUsage(T.DynamicDrawUsage));gm.setIndex(new T.BufferAttribute(im,1));const mm=new T.MeshBasicMaterial({color:0x5f7f9c,transparent:true,opacity:.34,depthWrite:false,fog:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});solto.push(mm);const MA=new T.Mesh(gm,mm);MA.name="marcas";MA.frustumCulled=false;MA.renderOrder=-.25;MA.visible=false;raiz.add(MA);let nm=0;
  /* neve levantada */
  const NN=C.leve?70:130,gn=new T.BufferGeometry,pn=new Float32Array(NN*3),an=new Float32Array(NN),vn=new Float32Array(NN*3),vd=new Float32Array(NN);pn.fill(-900);gn.setAttribute("position",new T.BufferAttribute(pn,3).setUsage(T.DynamicDrawUsage));gn.setAttribute("aA",new T.BufferAttribute(an,1).setUsage(T.DynamicDrawUsage));
  const mn=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uK:{value:1},uH:{value:500}},vertexShader:"attribute float aA;uniform float uH;varying float vA;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vA=aA;gl_Position=projectionMatrix*p;gl_PointSize=min(110.,uH*3.28*(.25+1.1*(1.-aA))/max(1.,-p.z));}",fragmentShader:"varying float vA;uniform float uK;void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d)*4.;if(r>1.)discard;gl_FragColor=vec4(vec3(.95,.97,1.)*uK,(1.-r)*(1.-r)*vA*.55);}"});solto.push(mn);const NV=new T.Points(gn,mn);NV.name="neveNoAr";NV.frustumCulled=false;NV.renderOrder=5;NV.visible=false;raiz.add(NV);let nn=0,vivos=0;
  /* motorista ao volante e guia no banco de trás */
  await pausa();const LZ={a:[.62,.68,.78],s:[.55,.50,.42],d:SOL},mo=pessoa(C,{papel:"mot",pf:{x:"f",k:3,h:4,hc:0,u:0},at:[0,0],ry:0},LZ);mo.g.visible=false;raiz.add(mo.g);await pausa();
  const gu=pessoa(C,{papel:"gui",pf:{x:"m",k:1,h:0,hc:0,u:0},at:[0,0],ry:0},LZ);gu.g.visible=false;raiz.add(gu.g);
  L.vagas=VAGAS;L.estado=new Map;
  const cont={ar4:0,ar6:0,ski:0,fat:0},off={ar4:0,ar6:8};let ib=0,ie=0,ip=0;
  const slot=VAGAS.map((v,i)=>{const s={i,t:v[0],k:cont[v[0]]++,sujo:1};if(v[0]==="ar4"){s.r=off.ar4+s.k*4}else if(v[0]==="ar6")s.r=off.ar6;else if(v[0]==="ski"){s.e=ie;ie+=2}else{s.b=ib;ib+=2;s.p=ip++}return s});
  /* carro -> matrizes: A tem m (Matrix4 local), wa (giro da roda), st, incl */
  L.poe=(i,A)=>{const s=slot[i],F=FICHA[s.t],B4=A.m;K[s.t].setMatrixAt(s.k,B4);K[s.t].instanceMatrix.needsUpdate=true;if(V[s.t]){V[s.t].setMatrixAt(s.k,B4);V[s.t].instanceMatrix.needsUpdate=true}
    if(s.r!==undefined){let n=s.r;F.ex.forEach((z,j)=>{for(const d of[-1,1]){eu.set(-A.wa*d,(j===0?-A.st:0)+(d<0?PI:0),0);q4.setFromEuler(eu);m4.compose(v1.set(d*F.tr,F.r+(A.sus?A.sus[j*2+(d>0?1:0)]:0),z),q4,UM);RO.setMatrixAt(n++,m5.multiplyMatrices(B4,m4))}});RO.instanceMatrix.needsUpdate=true;q4.setFromEuler(eu.set(-.42,0,0));m4.compose(v1.set(-.42,1.50,-.44),q4,UM);RV.setMatrixAt(s.t==="ar6"?2:s.k,m5.multiplyMatrices(B4,m4).multiply(m4.makeRotationZ(-(A.vol===undefined?A.st*2:A.vol))));RV.instanceMatrix.needsUpdate=true}
    else if(s.e!==undefined){[-1,1].forEach((d,j)=>{q4.setFromEuler(eu.set(0,-A.st,0));m4.compose(v1.set(d*F.tr,0,F.ex[0]),q4,UM);RE.setMatrixAt(s.e+j,m5.multiplyMatrices(B4,m4))});RE.instanceMatrix.needsUpdate=true}
    else{F.ex.forEach((z,j)=>{q4.setFromEuler(eu.set(-A.wa,j===0?-A.st:0,0));m4.compose(v1.set(0,F.r,z),q4,UM);RB.setMatrixAt(s.b+j,m5.multiplyMatrices(B4,m4))});q4.setFromEuler(eu.set(-(A.ped||0),0,0));m4.compose(v1.set(0,BK.py,BK.pz),q4,UM);RP.setMatrixAt(s.p,m5.multiplyMatrices(B4,m4));RB.instanceMatrix.needsUpdate=RP.instanceMatrix.needsUpdate=true}
    /* sombra e farol acompanham o chão, sem a inclinação da bicicleta */
    m4.makeScale(F.hw*2+1.1,1,F.hl*2+1.2);m4.elements[13]=.045;SB.setMatrixAt(i,m5.multiplyMatrices(A.mc||B4,m4));SB.instanceMatrix.needsUpdate=true;
    const f=A.luz?1:0,w=s.t==="fat"?3:s.t==="ski"?6:9,l=s.t==="fat"?9:s.t==="ski"?18:26;m4.makeScale(f*w,1,f*l);m4.elements[13]=.07;m4.elements[14]=-F.hl-l/2+.6;FA.setMatrixAt(i,m5.multiplyMatrices(A.mc||B4,m4));FA.instanceMatrix.needsUpdate=true};
  /* marca no chão de a até b (metros), largura w */
  L.marca=(a,b,w)=>{const dx=b[0]-a[0],dz=b[2]-a[2],l=H(dx,dz)||1,x=-dz/l*w/2,z=dx/l*w/2,o=(nm++%NM)*12;pm.set([a[0]-x,a[1]+.03,a[2]-z,a[0]+x,a[1]+.03,a[2]+z,b[0]-x,b[1]+.03,b[2]-z,b[0]+x,b[1]+.03,b[2]+z],o);const g=gm.attributes.position;g.needsUpdate=true;gm.setDrawRange(0,Math.min(nm,NM)*6);MA.visible=true};
  L.neve=(x,y,z,vx,vy,vz,k)=>{const i=nn++%NN;pn[i*3]=x;pn[i*3+1]=y;pn[i*3+2]=z;vn[i*3]=vx;vn[i*3+1]=vy;vn[i*3+2]=vz;an[i]=Math.min(1,k);vd[i]=.7+Math.random()*.8;vivos=1};
  /* braço de duas peças até um ponto (metros, no referencial do boneco) */
  const bp=new T.Vector3,br=new T.Vector3,by=new T.Vector3,bn=new T.Vector3,bi=new T.Vector3,bm=new T.Vector3,bd=new T.Vector3,bM=new T.Matrix4,mi=new T.Matrix4,mt2=new T.Matrix4;
  const braco=(b,P,inv)=>{const n=.29,w=.305,l=Math.sign(b.p.position.x)||1;br.copy(P).applyMatrix4(inv).sub(b.p.position);let D=br.length();if(D<1e-4)return;br.multiplyScalar(1/D);D=Math.max(.05,Math.min(n+w-.004,D));const c=Math.max(-1,Math.min(1,(n*n+D*D-w*w)/(2*n*D))),e=Math.sqrt(1-c*c);
    by.set(l*.6,-1,.3);by.addScaledVector(br,-by.dot(br)).normalize();bn.copy(br).multiplyScalar(n*c).addScaledVector(by,n*e);bi.copy(br).multiplyScalar(D).sub(bn).normalize();bn.normalize();const f=Math.max(-1,Math.min(1,bn.dot(bi)));bm.copy(bi).addScaledVector(bn,-f);if(bm.lengthSq()<1e-8)bm.copy(by);bm.normalize();bd.crossVectors(bn,bm);bM.makeBasis(bd,by.copy(bn).negate(),bi.copy(bm).negate());b.p.quaternion.setFromRotationMatrix(bM);b.e.rotation.set(Math.acos(f),0,0)};
  L.braco=braco;
  /* quem dirige: mãos acompanham o volante; a direita vai à alavanca nas trocas de marcha; o tronco cede nas curvas e na freada.
     av = boneco preso ao carro, F = ficha, vol = giro do volante, mar = 0..1 mão na alavanca, ac = aceleração (m/s²) */
  L.segura=(a,F,vol,mar,ac)=>{const v=a.userData.av;if(!v||!v.tor)return;const w=F.whl;if(!w)return;v.tor.rotation.x=-.02-Math.max(-.08,Math.min(.08,(ac||0)*.012));v.tor.rotation.z=Math.max(-.10,Math.min(.10,vol*.05));mi.identity();for(let q=v.tor;q&&q!==a;q=q.parent){q.updateMatrix();mi.premultiply(q.matrix)}mt2.compose(a.position,a.quaternion,UM);if(a.matrixAutoUpdate===false)mt2.makeTranslation(w[0],a.userData.sy||.30,a.userData.sz||-.10);mi.premultiply(mt2);mi.copy(mi).invert();
    const co=Math.cos(-.42),si=Math.sin(-.42);v.arms.forEach(b=>{const l=Math.sign(b.p.position.x)||1,t=(l>0?.55:PI-.55)-vol,X=Math.cos(t)*w[3],Y=Math.sin(t)*w[3];bp.set(w[0]+X,w[1]+Y*co,w[2]+Y*si+.02);if(l>0&&mar>0&&!F.aberto){const k=mar*mar*(3-2*mar);bp.x+=(-.03-bp.x)*k;bp.y+=(1.43+.10*Math.sin(k*PI)-bp.y)*k;bp.z+=(-.64-bp.z)*k}braco(b,bp,mi)})};
  const senta=(e,m,x,y,z)=>{const a=e.a,v=a.userData.av;a.matrixAutoUpdate=false;m4.makeTranslation(x,y-.9,z);a.matrix.multiplyMatrices(m,m4);for(const l of v.legs){l.p.rotation.set(1.22,0,l===v.legs[0]?.05:-.05);l.k.rotation.x=-.42}return v};
  L.npc={mo,gu};
  mo.a.userData.sy=.30;mo.a.userData.sz=-.10;
  /* D: {st, vol, mar, ac, v, t, olha (rad), fala} */
  L.motorista=(m,D)=>{mo.g.visible=!!m;if(!m)return;const v=senta(mo,m,-.42,1.20,-.10),t=D.t,f=D.fala?Math.sin(t*7)*.03+Math.sin(t*3.1)*.04:0;L.segura(mo.a,FICHA.ar4,D.vol,D.mar,D.ac);
    /* pé direito: acelerador ou freio */v.legs[1].k.rotation.x=-.42+(D.ac<-.6?.16:D.v>.3||D.ac>.3?.10:0);
    const es=t%11,r=D.v>1&&es<1.1?Math.sin(es/1.1*PI)*.75:0;v.head.rotation.set(-.05+f+Math.sin(t*9)*.006*Math.min(1,D.v/6),Math.max(-1.1,Math.min(1.1,-D.vol*.55+r+(D.olha||0))),0);mo.a.updateMatrixWorld(true);mo.grava()};
  L.guia=(m,D)=>{gu.g.visible=!!m;if(!m)return;const v=senta(gu,m,0,1.22,.74),t=D.t,p=D.aponta||0;v.tor.rotation.set(-.03+.01*Math.sin(t*1.4),p*-.25,0);v.arms[0].p.rotation.set(.62,0,-.10);v.arms[0].e.rotation.set(.85,0,0);const g=D.fala?.5+.5*Math.sin(t*2.6):0;v.arms[1].p.rotation.set(.62+.55*g*(1-p)+.95*p,p*.9,.10);v.arms[1].e.rotation.set(.85+.35*g*(1-p)-.75*p,0,0);v.head.rotation.set(-.03+(D.fala?Math.sin(t*6)*.03:0),p?-.9*p:.35*Math.sin(t*.37)+.2*Math.sin(t*.9),0);gu.a.updateMatrixWorld(true);gu.grava()};
  L.luz=(noite)=>{if(L.nt===noite)return;L.nt=noite;U.uA.value.set(...(noite?[.115,.145,.215]:[.56,.62,.72]));U.uS.value.set(...(noite?[.05,.065,.10]:[.62,.58,.50]));U.uE.value=noite?1:.92;MV.uniforms=U;FA.visible=noite;mm.opacity=noite?.22:.34;mn.uniforms.uK.value=noite?.24:1;mb.opacity=noite?.35:.62;for(const e of[mo,gu])e.luz(noite?[.13,.16,.23]:[.62,.68,.78],noite?[.05,.06,.09]:[.55,.50,.42])};
  L.anda=(dt,alt)=>{if(!vivos)return;let n=0;for(let i=0;i<NN;i++){if(an[i]<=0)continue;an[i]-=dt/vd[i];if(an[i]<=0){an[i]=0;pn[i*3+1]=-900;continue}n++;vn[i*3+1]-=3.2*dt;const k=Math.exp(-1.8*dt);vn[i*3]*=k;vn[i*3+2]*=k;for(let j=0;j<3;j++)pn[i*3+j]+=vn[i*3+j]*dt}gn.attributes.position.needsUpdate=gn.attributes.aA.needsUpdate=true;mn.uniforms.uH.value=alt;NV.visible=n>0;vivos=n>0};
  L.dispose=()=>{mo.fim();gu.fim();raiz.traverse(q=>{if(q.isMesh||q.isPoints){q.geometry.dispose();if(q.isInstancedMesh)q.dispose()}});for(const m of solto)m.dispose();if(raiz.parent)raiz.parent.remove(raiz);L.morto=1};
  L.luz(false);L.desenhos=raiz.children.length;return L}catch(e){raiz.traverse(q=>{if(q.geometry)q.geometry.dispose()});for(const m of solto)m.dispose();throw e}}
