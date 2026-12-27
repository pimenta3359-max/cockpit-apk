/* Bote inflável de casco rígido, 3,3 x 1,6 m, para três pessoas, com motor de popa de 30 hp (22 kW) comandado pela cana. Sem marcas. */
import{Obra,liso,junta}from"./base.js";
const FX=1/60,cl=(v,a,b)=>v<a?a:v>b?b:v,MS=395,PT=22e3*.55,PI=Math.PI;/* casco 100 + motor 55 + combustível 15 + três pessoas 225 */
export function bote(C,L,M){
  const T=C.T,raiz=new T.Group,D=[];raiz.name="expBote";const mt=liso(C,L,{dois:1}),CZ=[.80,.82,.83],ES=[.17,.20,.23],LA=[.90,.36,.12],mk=(n,f,p)=>{const o=new Obra;f(o);const g=junta(C,o,[.5,.75]),k=new T.Mesh(g,mt);k.name=n;(p||raiz).add(k);D.push(g);return k};D.push(mt);
  mk("boteCasco",o=>{
    /* flutuador em U com a proa erguida */
    const P=[];for(const z of[1.62,1.2,.4,-.4])P.push([-.6,.32,z]);for(let i=0;i<=8;i++){const a=PI+i/8*PI;P.push([Math.cos(a)*.6,.32+.2*Math.sin(i/8*PI),-.72+Math.sin(a)*.92])}for(const z of[-.4,.4,1.2,1.62])P.push([.6,.32,z]);o.tub("c",P,.205,10,CZ);
    for(const s of[-1,1]){o.tor("c",s*.6,.32,1.6,[[.205,0],[.001,.001]],10,ES);o.em(s*.6,.32,1.62,()=>{for(let i=0;i<10;i++){const a=i/10*PI*2,b=(i+1)/10*PI*2;o.q("c",[Math.cos(a)*.205,Math.sin(a)*.205,0],[Math.cos(b)*.205,Math.sin(b)*.205,0],[0,0,.2],[0,0,.2],ES)}});
      o.tub("c",P.filter(p=>s<0?p[0]<=0:p[0]>=0).map(p=>[p[0]*1.33,p[1]+.02,p[2]<-.7?p[2]-.19*Math.sin(Math.acos(cl(Math.abs(p[0])/.6,0,1))):p[2]]),.028,4,LA);
      for(const z of[-.35,.75])o.tub("c",[[s*.6,.52,z-.14],[s*.6,.58,z-.07],[s*.6,.58,z+.07],[s*.6,.52,z+.14]],.014,4,ES)}
    /* casco em V e piso */
    const S=[[-1.55,.34,.30],[-1.0,.08,.22],[-.2,-.06,.12],[1.5,-.08,.1]];for(let i=0;i<3;i++){const[a,k,h]=S[i],[b,q,j]=S[i+1],w=i?.55:.12,v=.55;o.q("c",[0,k,a],[-w,h,a],[-v,j,b],[0,q,b],[.92,.93,.93]);o.q("c",[w,h,a],[0,k,a],[0,q,b],[v,j,b],[.92,.93,.93])}
    o.cx3("c",0,.16,.15,.86,.03,2.6,ES,{sombra:0});o.cx3("c",0,.05,1.5,.86,.52,.06,[.88,.89,.9],{sombra:0});
    /* bancos: dois na frente e o do piloto atrás */
    o.alm("c",0,.44,-.45,.86,.1,.3,.04,LA);o.cx3("c",0,.18,-.45,.5,.22,.2,[.88,.89,.9],{sombra:0});o.alm("c",-.1,.44,.82,.66,.1,.3,.04,LA);o.cx3("c",-.1,.18,.82,.4,.22,.2,[.88,.89,.9],{sombra:0});
    o.cx3("c",.28,.18,1.22,.3,.22,.24,[.72,.12,.1],{sombra:0});o.cil("c",.28,.4,1.22,.04,.04,.05,6,ES);for(const s of[-1,1])o.tub("c",[[s*.44,.36,-.9],[s*.44,.36,.5]],.02,5,[.72,.55,.37]);o.tub("c",[[0,.56,-1.55],[-.1,.5,-1.3],[.12,.24,-1.0],[-.1,.2,-.85]],.012,4,[.95,.95,.9])});
  /* motor de popa: gira com a cana */
  const mo=new T.Group;mo.position.set(0,.56,1.6);raiz.add(mo);
  mk("boteMotor",o=>{o.alm("c",0,.3,.16,.3,.42,.46,.1,[.10,.11,.13]);o.cx3("c",0,.06,.16,.24,.05,.38,[.75,.77,.8],{sombra:0});o.cx3("c",0,-.62,.17,.1,.7,.2,[.13,.14,.16],{sombra:0});o.cx3("c",0,-.46,.23,.24,.02,.42,[.13,.14,.16],{sombra:0});o.tor("c",0,-.72,.17,[[.05,0],[.07,.05],[.05,.12]],7,[.13,.14,.16],{sz:3});o.cx3("c",0,-.9,.17,.02,.2,.18,[.13,.14,.16],{sombra:0});o.cx3("c",0,-.08,0,.2,.24,.08,[.5,.52,.55],{sombra:0});
    o.tub("c",[[-.02,.1,-.04],[-.08,.16,-.32],[-.1,.2,-.62]],.022,5,[.12,.13,.15]);o.tub("c",[[-.1,.2,-.62],[-.11,.21,-.78]],.03,6,[.05,.05,.06]);for(const x of[-1,1])o.cx3("c",x*.152,.2,.16,.004,.05,.3,LA,{sombra:0})},mo);
  const he=mk("boteHelice",o=>{for(let i=0;i<3;i++){const a=i/3*PI*2,c=Math.cos(a),q=Math.sin(a),r=(u,w,t)=>[c*u-q*w,q*u+c*w,t];o.q("c",r(.03,-.03,.03),r(.13,-.06,.03),r(.14,.04,-.03),r(.03,.03,-.03),[.75,.77,.8])}},mo);he.position.set(0,-.66,.42);
  const s={raiz,x:0,z:0,y:0,psi:0,u:0,v:0,r:0,pit:0,rol:0,vy:0,ma:0,le:0,k:0,lanca:0,solto:0,am:0,ac:0,lug:3,
    mun(x,y,z,o){const c=Math.cos(s.psi),e=Math.sin(s.psi);o.x=s.x+x*c-z*e;o.z=s.z+x*e+z*c;o.y=s.y+y-z*Math.sin(s.pit)-x*Math.sin(s.rol);return o},
    passo(vivo,h){const Q=h/FX,c=Math.cos(s.psi),e=Math.sin(s.psi),w=M.estado(s.x,s.z,.3,M.t||0),cu=vivo||!s.am?w.cx*e-w.cz*c:0,cv=vivo||!s.am?w.cx*c+w.cz*e:0,u=s.u-(vivo?cu:0),v=s.v-(vivo?cv:0),a=Math.abs(u),ma=vivo?s.ma:0,le=vivo?s.le:0,an=le*(.62-.34*cl(a/11,0,1));
      const E=ma>=0?Math.min(1450,PT/Math.max(3,a))*Math.pow(ma,1.2):-520*Math.pow(-ma,1.1),pl=cl((a-3.2)/3.2,0,1),R=Math.sign(u)*(a*62*(1-pl*.62)+a*a*(9*(1-pl)+4.6*pl)+260*Math.exp(-Math.pow((a-3.6)/1.2,2)));
      s.u+=((E*Math.cos(an)-R)/MS+s.v*s.r)*h;s.v+=(-v*(3.2+a*.55)-s.u*s.r*.7)*h;s.r+=(E*Math.sin(an)*1.6/520+u*a*an*.052*(1+3/(1+a))-s.r*(1.5+a*.18))*h;s.psi+=s.r*h;
      let x=s.x+(e*s.u+c*s.v)*h,z=s.z+(-c*s.u+e*s.v)*h;
      /* praia: raspa e para */
      if(M.costa(x,z)>-1.2){if(M.costa(x,z)>M.costa(s.x,s.z)){const k=Math.pow(.8,Q);s.u*=k;s.v*=k;x=s.x;z=s.z}}if(s.bate){const q=s.bate(x,z,s);if(q){x=q[0];z=q[1];s.u*=.86;s.v*=.86}}s.x=x;s.z=z;
      const F=M.forca(s.x,s.z),A=M.onda(s.x+e*1.3,s.z-c*1.3,F),B=M.onda(s.x-e*1.3,s.z+c*1.3,F),G=M.onda(s.x+c*.6,s.z+e*.6,F),H=M.onda(s.x-c*.6,s.z-e*.6,F),alv=(A+B)/2-.12+pl*.13,tr=(pl*.055+.13*Math.exp(-Math.pow((a-3.8)/1.3,2)))*(ma>.05||a>5?1:0);
      s.vy+=((alv-s.y)*42-s.vy*9)*h;s.y+=s.vy*h;s.pit+=((A-B)/2.6*.8+tr-s.pit)*.12*Q;s.rol+=((H-G)/1.2*.6+cl(s.r*s.u*.035,-.3,.3)-s.rol)*.12*Q;s.an=an},
    anda(dt,vivo){dt=Math.min(dt,.12);if(dt>1e-4){const n=Math.ceil(dt/FX-.01);for(let i=0;i<n;i++)s.passo(vivo,dt/n)}he.rotation.z+=(vivo?Math.abs(s.ma)*60+4:0)*dt;mo.rotation.y+=((s.an||0)-mo.rotation.y)*.3;const lev=vivo?0:-.0;mo.rotation.x=lev},
    poe(){raiz.position.set(s.x,s.y,s.z);raiz.rotation.set(s.pit,-s.psi,-s.rol,"YXZ");if(!s.solto)mo.rotation.x=.75*(1-s.k)},
    dispose(){for(const q of D)q.dispose();if(raiz.parent)raiz.parent.remove(raiz)}};return s}
