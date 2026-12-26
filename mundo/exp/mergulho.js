/* Mergulhador, para qualquer região: cilindro ou apneia, flutuação, corrente, ar, bolhas e câmera. Nada nasce dentro do passo. */
import{Obra,junta}from"./base.js";
import{matSub,mundoSub,cargueiro,CAM}from"./fundo.js";
import{fauna}from"./fauna.js";
import{arpao}from"./arpao.js";
const cl=(v,a,b)=>v<a?a:v>b?b:v,dif=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),DP=Math.PI*2;
/* corpo: cabeça para -z, barriga para baixo */
function corpo(C,H,b){const T=C.T,m=matSub(C,H),pr=[.09,.10,.12],az=[.10,.30,.46],am=[.95,.72,.12],pe=[.80,.58,.45],D=[m],raiz=new T.Group;raiz.name="expMergulhador";
  const mk=f=>{const o=new Obra;f(o);const g=junta(C,o),k=new T.Mesh(g,m);k.frustumCulled=false;k.layers.enable(CAM);D.push(g);return k};
  const t=mk(o=>{o.tub("c",[[0,0,-.34],[0,0,-.1],[0,-.01,.22]],.155,10,pr);o.tub("c",[[0,.0,-.30],[0,0,-.12]],.162,10,az);o.bola("c",0,.03,-.56,.115,10,pr);o.cx3("c",0,-.03,-.655,.15,.085,.05,[.2,.55,.66],{sombra:0});o.cx3("c",0,-.115,-.63,.07,.05,.07,[.15,.15,.16],{sombra:0});
    for(const l of[-1,1]){o.tub("c",[[l*.19,0,-.33],[l*.27,-.08,-.12],[l*.16,-.17,-.18]],.05,6,pr);o.bola("c",l*.13,-.17,-.2,.045,6,pe)}});raiz.add(t);
  const q=mk(o=>{o.tub("c",[[0,.235,-.36],[0,.235,.2]],.085,10,am);o.bola("c",0,.235,-.37,.084,8,am);o.cx3("c",0,.2,-.48,.05,.05,.1,[.6,.62,.65],{sombra:0});o.cx3("c",0,.05,-.3,.34,.2,.42,[.13,.14,.17],{sombra:0});o.tub("c",[[.03,.24,-.48],[.2,.12,-.56],[.06,-.08,-.66]],.014,4,[.05,.05,.05]);o.tub("c",[[-.03,.24,-.48],[-.24,.05,-.4],[-.2,-.1,-.1]],.012,4,[.05,.05,.05])});raiz.add(q);
  const P=[-1,1].map(l=>{const g=new T.Group;g.position.set(l*.09,-.01,.24);const k=mk(o=>{o.tub("c",[[0,0,0],[0,-.01,.42],[0,0,.78]],.062,7,pr);o.cx3("c",0,-.045,.80,.10,.07,.16,am,{sombra:0});o.q("c",[-.07,.0,.86],[-.12,0,1.42],[.12,0,1.42],[.07,0,.86],am,3);o.q("c",[.07,-.004,.86],[.12,-.004,1.42],[-.12,-.004,1.42],[-.07,-.004,.86],am,3)});g.add(k);raiz.add(g);return g});
  raiz.visible=false;void b;return{raiz,q,P,dispose(){for(const k of D)k.dispose()}}}
export async function mergulho(C,c,pausa){
  const T=C.T,{M,F,B,S,E,J}=c,H={uG:{value:new T.Vector3},uTt:{value:0},uDia:{value:1},uDir:{value:new T.Vector3(.3,.9,.2)},uCa:{value:1}};
  await pausa(1);const na=S.nau?cargueiro(C,H,M,J.mergulho[0][0],J.mergulho[0][1],(S.nauRumo||150)*Math.PI/180):null;await pausa(1);
  const W=mundoSub(C,c,H,na);await pausa(1);const V=corpo(C,H);W.raiz.add(V.raiz);const VO=[0,1,2].map(()=>{const r=V.raiz.clone(true),f=r.children;W.raiz.add(r);return{r,q:f[1],a:f[2],b:f[3]}});
  /* céu de água: preenche o que a névoa já engoliu, mais claro para cima */
  const gd=new T.SphereGeometry(70,20,12),uC=[{value:new T.Color},{value:new T.Color},{value:new T.Color}],md=new T.ShaderMaterial({uniforms:{a:uC[0],b:uC[1],c:uC[2]},side:T.BackSide,depthWrite:false,depthTest:false,vertexShader:"varying float vY;void main(){vY=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform vec3 a,b,c;varying float vY;void main(){gl_FragColor=vec4(vY>0.?mix(a,b,vY*vY*.9+vY*.1):mix(a,c,min(1.,-vY*1.5)),1.);}"}),kd=new T.Mesh(gd,md);kd.name="expAguaCeu";kd.frustumCulled=false;kd.renderOrder=-50;kd.layers.set(CAM);W.raiz.add(kd);
  const u={on:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,sc:1,ar:200,o2:1,t:0,kt:0,esf:0,br:0,ph:0,av:{},yaw:0,pit:0,apag:0,sub:0,nada:0,max:0};c.D=u;c.H=H;c.W=W;await pausa(1);const FA=fauna(C,c,H);c.fauna=FA;W.raiz.add(FA.raiz);await pausa(1);const AR=arpao(C,c,H,FA);W.raiz.add(AR.raiz);W.leito(J.mergulho[0][0],J.mergulho[0][1]);
  /* o que se vê de baixo: casco, bote e boias */
  for(const r of[c.iate.raiz,B.raiz])r.traverse(k=>{if(k.layers.mask)k.layers.enable(CAM)});
  const diz=(k,a,b,cor)=>{const n=performance.now();if((u.av[k]||0)>n)return;u.av[k]=n+15e3;C.aviso(a,b,cor)};
  const popa=()=>{const q=c.loc(u.x,u.z);return Math.abs(q[0])<8&&q[1]>6&&q[1]<20},[rx,rz,qz,LP]=J.pier,pa=qz*Math.PI/180;
  c.entraAgua=(sc,x,z)=>{E.m="agua";c.preso=1;E.fora=0;u.on=1;u.sc=sc;u.x=x;u.z=z;u.y=-.35;u.vx=u.vy=u.vz=0;u.ar=200;u.o2=1;u.t=0;u.max=0;u.apag=0;F.ma=0;if(!F.dp)c.cmd("dp");W.leito(x,z);
    C.aviso(sc?"Mergulho com cilindro":"Mergulho em apneia",(C.leve?"olhe para onde quer nadar e empurre a alavanca.":"olhe para onde quer nadar e segure W.")+(sc?" Fique de olho no ar.":" Volte antes de o fôlego acabar."))};
  const sai=(m,x,z)=>{u.on=0;c.larga();V.raiz.visible=false;C.hud(null);if(m==="iate"){E.m="bordo";E.p={x:2.5,z:10.2,n:"plat",y:c.iate.py("plat")};E.psi=F.psi}else if(m==="bote"){E.m=null;c.entraBote()}else{E.m=null;c.preso=0;C.vai(x,z)}};c.saiAgua=sai;
  /* ações: antes de cair na água escolhe-se o equipamento */
  let esc=null;c.escolhendo=()=>!!esc&&performance.now()<esc[2];c.escolheAgua=(x,z)=>{esc=[x,z,performance.now()+25e3]};
  c.extraD=(A,x,z)=>{
    if(esc&&performance.now()>esc[2])esc=null;
    if(E.m==="agua"){if(u.y>-1.6){if(popa())A.push(["Subir no iate",()=>sai("iate")]);if(B.solto&&Math.hypot(u.x-B.x,u.z-B.z)<4)A.push(["Subir no bote",()=>sai("bote")]);const p=u.x-rx,v=u.z-rz,f=p*Math.sin(pa)-v*Math.cos(pa),l=p*Math.cos(pa)+v*Math.sin(pa);if(f>3&&f<LP+7&&Math.abs(l)<6){const k=cl(f,3,LP);A.push(["Subir no píer",()=>sai("pier",rx+Math.sin(pa)*k,rz-Math.cos(pa)*k)])}
        if(M.costa(u.x,u.z)>-9)for(let i=0;i<16;i++){const a=i/16*DP,X=u.x+Math.sin(a)*9,Z=u.z-Math.cos(a)*9;if(M.costa(X,Z)>1.2&&!c.vila.bate(X,Z)){A.push(["Sair na praia",()=>sai("praia",X,Z)]);break}}}if(u.sub&&!u.apag)c.acoesD(A);return}
    if(esc){A.length=0;const q=esc;A.push(["Com cilindro",()=>{esc=null;c.entraAgua(1,q[0],q[1])}],["Em apneia",()=>{esc=null;c.entraAgua(0,q[0],q[1])}],["Cancelar",()=>{esc=null}])}};
  /* natação: empurra para onde olha; a corrente leva; o peso muda com a profundidade só na apneia */
  c.nada=(A,Z,l,Bt)=>{l=Math.min(l,.05);u.yaw=Bt.yaw;u.pit=Bt.pitch;const cp=Math.cos(Bt.pitch),sy=Math.sin(Bt.yaw),cy=Math.cos(Bt.yaw),k=Math.min(1,Math.hypot(A,Z)),h=Math.hypot(A,Z)||1,a=A/h*k,b=Z/h*k,fo=Bt.keys.has("shift")||Math.hypot(Bt.joy.x,Bt.joy.y)>.92,v=u.apag?0:(u.sc?(fo?1.35:.85):(fo?2.1:1.35));u.esf+=((fo?1.9:1)*k-u.esf)*Math.min(1,l*2);
    const e=M.estado(u.x,u.z,Math.max(0,-u.y),c.tt||0),cx=e.cx,cz=e.cz,on=e.y,f=Math.min(1,l*2.4),prof=Math.max(0,on-u.y),nf=u.sc?0:cl((11-prof)*.022,-.22,.24);
    let tx=(-sy*cp*a+cy*b)*v,ty=Math.sin(Bt.pitch)*a*v+(prof>.6?nf:0),tz=(-cy*cp*a-sy*b)*v;if(u.apag){ty=1.1;tx=tz=0}u.vx+=(tx-u.vx)*f;u.vy+=(ty-u.vy)*f;u.vz+=(tz-u.vz)*f;
    let nx=u.x+(u.vx+cx)*l,ny=u.y+u.vy*l,nz=u.z+(u.vz+cz)*l;const topo=on-.12;if(ny>topo||prof<.55&&A<.05&&!u.apag&&u.vy>-.15){ny+=(topo-ny)*Math.min(1,l*4);if(ny>topo)ny=topo}
    const ch=-M.fundo(nx,nz)+.55;if(ny<ch){if(ch-u.y>.9||ch>topo){nx=u.x;nz=u.z;ny=Math.max(u.y,-M.fundo(nx,nz)+.55)}else ny=ch}
    if(na&&na.bate(u.x,u.y,u.z,nx,ny,nz)){nx=u.x;ny=u.y;nz=u.z;u.vx*=-.2;u.vy*=-.2;u.vz*=-.2}
    if(ny>-2.2){const q=c.loc(nx,nz);if(Math.abs(q[0])<4.2&&Math.abs(q[0])>1.9&&Math.abs(q[1])<10.6&&ny>-1.2)ny=-1.2}
    const vv=(ny-u.y)/Math.max(l,.001);u.x=nx;u.y=ny;u.z=nz;u.kt=Math.hypot(u.vx,u.vz,u.vy);u.prof=Math.max(0,on-ny);u.max=Math.max(u.max,u.prof);Bt.spd=0;Bt.lastMove=performance.now();
    const de=u.prof>.4;u.sub=de;if(de)u.t+=l;
    if(u.sc){if(de)u.ar=Math.max(0,u.ar-(15+9*u.esf)*(u.prof/10+1)*l/60/12);if(u.ar<50)diz("ar","Reserva de ar","50 bar: comece a subir.","#ffb020");if(vv>.32&&u.prof>4)diz("sub","Subindo rápido demais","suba devagar, no ritmo das bolhas menores.","#ffb020");if(u.ar<=0&&de&&!u.apag){u.apag=1;diz("fim","Sem ar","o dupla de mergulho leva você para cima.","#ff6a5a")}}
    else if(de){u.o2=Math.max(0,u.o2-l*(.0062+.0088*u.esf));if(u.o2<.35)diz("o2","Fôlego acabando","hora de subir.","#ffb020");if(u.o2<=0&&!u.apag){u.apag=1;diz("fim","Apagou","o dupla de mergulho leva você para cima.","#ff6a5a")}}else u.o2=Math.min(1,u.o2+l*.09);
    if(u.apag&&!de){u.apag=0;u.o2=.35;if(u.sc&&u.ar<=0)u.ar=30}
    /* respiração: bolhas só na soltura do ar */
    u.br+=l*(u.sc?.24+.1*u.esf:.0);if(u.sc&&de&&(u.br%1)<.32){u.bb=(u.bb||0)+l;if(u.bb>.07){u.bb=0;W.bolha(u.x-sy*.45,u.y+.12,u.z-cy*.45,2,.028)}}
    u.ph+=l*(1.6+4.2*k*(fo?1.35:1));C.vai(u.x,u.z)};
  c.camAgua=(Bt,l,o)=>{const b=Math.sin(u.ph*.5)*.03;o.x=u.x;o.y=u.y+.1+b;o.z=u.z;if(Bt.tp){const d=3.6,h=cl(Bt.pitch-.1,-1.1,.9);o.x+=Math.sin(Bt.yaw)*Math.cos(h)*d;o.z+=Math.cos(Bt.yaw)*Math.cos(h)*d;o.y=u.y+.3-Math.sin(h)*d;const f=-M.fundo(o.x,o.z)+.35;if(o.y<f)o.y=f;const on=M.onda(o.x,o.z,1);if(u.y<-1.2&&o.y>on-.35)o.y=on-.35;o.pitch=h}else o.pitch=Bt.pitch;o.yaw=Bt.yaw;o.roll=0;o.near=.1;E.fora=0;c.camY=o.y;c.camSub=o.y<M.onda(o.x,o.z,1)-.02;return o};
  c.altura2=()=>u.y-1.2;
  /* névoa e cores: só muda valor, nunca liga nem desliga nada */
  const N={cor:new T.Color,near:1,far:60};c.nevoa=()=>N;let hud=0;const VI=S.vis||28;
  c.quadroSub=(q,dt,sub)=>{c.tt=q.t%86400;const on=u.on&&E.m==="agua";W.raiz.visible=!!(on||C.revela);if(C.revela)V.raiz.visible=true;if(!on){if(hud){hud=0;C.hud(null)}return}
    H.uG.value.set(q.ox,q.oy,q.oz);H.uTt.value=q.t%3600;const d=cl(q.dia,0,1),y=Math.max(0,-q.cy),lu=(.07+.93*d)*Math.exp(-y*.015),v=VI*(.45+.55*d)*(y>30?.85:1);H.uDia.value=d;H.uDir.value.copy(q.sol);if(H.uDir.value.y<.2){H.uDir.value.y=.2;H.uDir.value.normalize()}
    N.cor.setRGB(.07*lu*Math.exp(-y*.04),.46*lu,.64*lu);N.near=v*.06;N.far=v*1.45;uC[0].value.copy(N.cor);uC[1].value.setRGB(.30*lu,.80*lu,.92*lu);uC[2].value.setRGB(.015*lu,.20*lu,.36*lu);W.u.uFu.value.setRGB(.08*lu,.47*lu,.62*lu);W.u.uCeu.value.setRGB(.16+.55*d,.22+.64*d,.32+.64*d).multiplyScalar(.18+.82*d);
    u.vis=v;u.luz=lu;W.leito(q.cx,q.cz);W.vista(q.cx,q.cy,q.cz,c.olho?c.olho.yaw:u.yaw,c.olho?c.olho.pitch:u.pit,N.far);W.passo(dt,q.t);FA.anda(q,dt,v);c.anda3(dt,q.t);W.mt.position.set(c.mar.malha.position.x,0,c.mar.malha.position.z);W.mt.visible=sub;kd.position.set(q.cx,q.cy,q.cz);kd.visible=sub;W.pb.visible=sub;W.mb.uniforms.uCm.value.set(q.cx,q.cy,q.cz);W.mb.uniforms.uPx.value=C.r.domElement.height*.9;W.mb.uniforms.uCo.value.setRGB(.75,.93,1).multiplyScalar(.12+.88*lu);if(W.fx){W.fx.visible=sub&&d>.3;W.fx.position.set(q.cx,-.2,q.cz)}
    const nv=c.mergulhadores((i,p)=>{const o=VO[i];if(!o)return;o.r.visible=true;o.r.position.set(p.x,p.y,p.z);o.r.rotation.set(p.pit*.9,p.yaw,0,"YXZ");const a=Math.sin(p.ph)*(.12+.24*Math.min(1,p.v));o.a.rotation.x=a;o.b.rotation.x=-a;o.q.visible=!!p.d[23];if(p.d[23]&&(q.t*.26+i*.3)%1<.3&&Math.random()<dt*14)W.bolha(p.x-Math.sin(p.yaw)*.45,p.y+.12,p.z-Math.cos(p.yaw)*.45,2,.028)});for(let i=nv;i<3;i++)VO[i].r.visible=false;V.raiz.visible=!!c.tp;if(c.tp){V.raiz.position.set(u.x,u.y,u.z);const ve=u.prof<.5&&u.kt<.3;V.raiz.rotation.set(ve?1.1:u.pit*.9,u.yaw,0,"YXZ");const a=Math.sin(u.ph)*(.12+.24*Math.min(1,u.kt));V.P[0].rotation.x=a;V.P[1].rotation.x=-a;V.q.visible=!!u.sc}
    if(q.t-hud>.25||q.t<hud){hud=q.t;const m=u.t/60|0,s=u.t%60|0;C.hud({prof:u.prof||0,max:u.max,tempo:m+":"+(s<10?"0":"")+s,sc:u.sc,ar:u.sc?u.ar/200:u.o2,art:u.sc?Math.round(u.ar)+" bar":Math.round(u.o2*100)+"%",temp:Math.round(((S.agua||28)-Math.max(0,u.prof-18)*.09)*10)/10,rumo:((-u.yaw*180/Math.PI)%360+360)%360,mais:c.hudMais?c.hudMais():""})}};
  return{raiz:W.raiz,compila:null,W,V,dispose(){C.hud(null);if(E.m==="agua"){E.m=null;c.preso=0}AR.dispose();FA.dispose();c.fauna=null;W.dispose();V.dispose();gd.dispose();md.dispose();c.D=c.nada=c.camAgua=c.extraD=c.quadroSub=null}}}
