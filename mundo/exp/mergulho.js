/* Mergulhador, para qualquer região: cilindro ou apneia, flutuação, corrente, ar, bolhas e câmera. Nada nasce dentro do passo. */
import{corpos}from"./corpo.js";
import{matSub,mundoSub,cargueiro,CAM}from"./fundo.js";
import{fauna}from"./fauna.js";
import{arpao}from"./arpao.js";
/* nado em m/s: cruzeiro com cilindro (na apneia 15% mais), arranque, subir e descer, lado e ré; DRG = arrasto da água (1/s) */
const CRZ=3.05,ARR=1.72,VV=3.35,RE=.75,DRG=4.6;
const cl=(v,a,b)=>v<a?a:v>b?b:v,dif=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),DP=Math.PI*2;
export async function mergulho(C,c,pausa){
  const T=C.T,{M,F,B,S,E,J}=c,H={uFt:{value:new T.Color},uFb:{value:new T.Color},uG:{value:new T.Vector3},uTt:{value:0},uDia:{value:1},uDir:{value:new T.Vector3(.3,.9,.2)},uCa:{value:1}};
  await pausa(1);const na=S.nau?cargueiro(C,H,M,J.mergulho[0][0],J.mergulho[0][1],(S.nauRumo||150)*Math.PI/180):null;await pausa(1);
  const W=mundoSub(C,c,H,na);await pausa(1);const VT=corpos(C,H,4),V=VT[0],VO=[VT[1],VT[2],VT[3]];for(const v of VT)W.raiz.add(v.raiz);c.corpo=V;const po={t:0,v:0,sc:1,ve:0,giro:0,mira:0,arma:0};
  /* céu de água: preenche o que a névoa já engoliu, mais claro para cima */
  const gd=new T.SphereGeometry(70,20,12),uC=[{value:new T.Color},H.uFt,H.uFb],md=new T.ShaderMaterial({uniforms:{a:uC[0],b:uC[1],c:uC[2]},side:T.BackSide,depthWrite:false,depthTest:false,vertexShader:"varying float vY;void main(){vY=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform vec3 a,b,c;varying float vY;void main(){gl_FragColor=vec4(vY>0.?mix(a,b,vY*vY*.9+vY*.1):mix(a,c,min(1.,-vY*1.5)),1.);}"}),kd=new T.Mesh(gd,md);kd.name="expAguaCeu";kd.frustumCulled=false;kd.renderOrder=-50;kd.layers.set(CAM);W.raiz.add(kd);
  const u={on:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,sc:1,ar:200,o2:1,t:0,kt:0,esf:0,br:0,ph:0,av:{},yaw:0,pit:0,apag:0,sub:0,nada:0,max:0};c.D=u;c.H=H;c.W=W;await pausa(1);const FA=fauna(C,c,H);c.fauna=FA;W.raiz.add(FA.raiz);await pausa(1);const AR=arpao(C,c,H,FA);W.raiz.add(AR.raiz);W.leito(J.mergulho[0][0],J.mergulho[0][1]);
  /* o que se vê de baixo: casco, bote e boias */
  for(const r of[c.iate.raiz,B.raiz,c.AN.raiz])r.traverse(k=>{if(k.layers.mask)k.layers.enable(CAM)});
  const diz=(k,a,b,cor)=>{const n=performance.now();if((u.av[k]||0)>n)return;u.av[k]=n+15e3;C.aviso(a,b,cor)};
  const popa=()=>{const q=c.loc(u.x,u.z);return Math.abs(q[0])<8&&q[1]>6&&q[1]<20},[rx,rz,qz,LP]=J.pier,pa=qz*Math.PI/180;
  c.ferroada=e=>{u.esf=3;if(u.sc)u.ar=Math.max(0,u.ar-15);else u.o2=Math.max(.05,u.o2-.12);c.toca("acerto");C.aviso("Ferroada: "+e.n,"a dor acelera a respiração. Afaste-se e volte ao barco.","#ff6a5a")};
  c.entraAgua=(sc,x,z)=>{E.m="agua";c.preso=1;E.fora=0;u.on=1;u.sc=sc;u.x=x;u.z=z;u.y=-.35;u.vx=u.vy=u.vz=0;u.ar=200;u.o2=1;u.t=0;u.max=0;u.apag=0;c.A.mira=c.A.mk=0;FA.enche();F.ma=0;if(!F.dp)c.cmd("dp");W.leito(x,z);
    C.aviso(sc?"Mergulho com cilindro":"Mergulho em apneia",(C.leve?"olhe para onde quer nadar e empurre a alavanca. À direita: subir, descer e arranque.":"olhe para onde quer nadar e segure W. Espaço sobe, Q desce, Shift arranca.")+(sc?" Fique de olho no ar.":" Volte antes de o fôlego acabar."))};
  const sai=(m,x,z)=>{u.on=0;c.A.mira=c.A.mk=0;c.larga();V.raiz.visible=false;C.hud(null);if(m==="iate"){E.m="bordo";E.p={x:2.5,z:10.2,n:"plat",y:c.iate.py("plat")};E.psi=F.psi}else if(m==="bote"){E.m=null;c.entraBote()}else{E.m=null;c.preso=0;C.vai(x,z)}};c.saiAgua=sai;
  /* ações: antes de cair na água escolhe-se o equipamento */
  let esc=null;c.escolhendo=()=>!!esc&&performance.now()<esc[2];c.escolheAgua=(x,z)=>{esc=[x,z,performance.now()+25e3]};
  c.extraD=(A,x,z)=>{
    if(esc&&performance.now()>esc[2])esc=null;
    if(E.m==="agua"){if(u.y>-1.6){if(popa())A.push(["Subir no iate",()=>sai("iate")]);if(B.solto&&Math.hypot(u.x-B.x,u.z-B.z)<4)A.push(["Subir no bote",()=>sai("bote")]);const p=u.x-rx,v=u.z-rz,f=p*Math.sin(pa)-v*Math.cos(pa),l=p*Math.cos(pa)+v*Math.sin(pa);if(f>3&&f<LP+7&&Math.abs(l)<6){const k=cl(f,3,LP);A.push(["Subir no píer",()=>sai("pier",rx+Math.sin(pa)*k,rz-Math.cos(pa)*k)])}
        if(M.costa(u.x,u.z)>-9)for(let i=0;i<16;i++){const a=i/16*DP,X=u.x+Math.sin(a)*9,Z=u.z-Math.cos(a)*9;if(M.costa(X,Z)>1.2&&!c.vila.bate(X,Z)){A.push(["Sair na praia",()=>sai("praia",X,Z)]);break}}}if(!u.sub&&c.cinto&&c.cinto.naPopa())A.unshift(["Pesar no gancho",c.cinto.icar]);if(u.sub&&!u.apag)c.acoesD(A);return}
    if(esc){A.length=0;const q=esc;A.push(["Com cilindro",()=>{esc=null;c.entraAgua(1,q[0],q[1])}],["Em apneia",()=>{esc=null;c.entraAgua(0,q[0],q[1])}],["Cancelar",()=>{esc=null}])}};
  /* natação: empurra para onde olha; a corrente leva; o peso muda com a profundidade só na apneia */
  c.nada=(A,Z,l,Bt)=>{l=Math.min(l,.1);{/* na mira a vista gira mais devagar */const k=c.A&&u.ly!==undefined?1-.58*c.A.mk:1,dy=dif(Bt.yaw,u.ly||0);if(k<1&&Math.abs(dy)<.6){Bt.yaw=u.ly+dy*k;Bt.pitch=u.lp+(Bt.pitch-u.lp)*k}u.ly=Bt.yaw;u.lp=Bt.pitch}u.yaw=Bt.yaw;u.pit=Bt.pitch;const cp=Math.cos(Bt.pitch),sp=Math.sin(Bt.pitch),sy=Math.sin(Bt.yaw),cy=Math.cos(Bt.yaw),k=Math.min(1,Math.hypot(A,Z)),h=Math.hypot(A,Z)||1,a=A/h*k*(A<0?RE:1),b=Z/h*k*RE,su=cl(E.vt||0,-1,1),fo=!u.apag&&(k>.05||su)&&(Bt.keys.has("shift")||!!E.tu||Math.hypot(Bt.joy.x,Bt.joy.y)>.97),vc=(u.sc?CRZ:CRZ*1.15)*(c.cinto?c.cinto.lastro():1),v=u.apag?0:vc*(fo?ARR:1);u.esf+=((fo?1.9:Math.max(k,Math.abs(su)))-u.esf)*(1-Math.exp(-l*2));u.fo=fo;
    /* a corrente empurra, mas nunca mais que 45% do nado normal */
    const e=M.estado(u.x,u.z,Math.max(0,-u.y),c.tt||0),on=e.y,cm=Math.hypot(e.cx,e.cz),cq=cm>vc*.45?vc*.45/cm:1,cx=e.cx*cq,cz=e.cz*cq;u.cor=cm*cq;
    const prof=Math.max(0,on-u.y),nf=u.sc?0:cl((11-prof)*.022,-.22,.24);let tx=(-sy*cp*a+cy*b)*v,ty=cl(sp*a*v+su*VV*(fo?1.1:1),-VV*1.1,VV*1.1)+(prof>.6?nf:0),tz=(-cy*cp*a-sy*b)*v;if(u.apag){ty=2;tx=tz=0}
    /* passos iguais de no máximo 1/60 s que somam o quadro exato: a mesma física em qualquer FPS */
    const np=Math.max(1,Math.ceil(l*60-.01)),dl=l/np,f=1-Math.exp(-DRG*dl),topo=on-.12;let nx=u.x,ny=u.y,nz=u.z;
    for(let i=0;i<np;i++){u.vx+=(tx-u.vx)*f;u.vy+=(ty-u.vy)*f;u.vz+=(tz-u.vz)*f;const ax=nx,ay=ny,az=nz;nx+=(u.vx+cx+(u.qx||0))*dl;ny+=(u.vy+(u.qy||0))*dl;nz+=(u.vz+cz+(u.qz||0))*dl;
      if(ny>topo||prof<.55&&A<.05&&su<=0&&!u.apag&&u.vy>-.15&&!(su<0)){ny+=(topo-ny)*(1-Math.exp(-dl*4));if(ny>topo){ny=topo;if(u.vy>0)u.vy=0}}
      const ch=-M.fundo(nx,nz)+.55;if(ny<ch){if(ch-ay>.5||ch>topo){/* parede: desliza por ela em vez de parar */const ex=-M.fundo(ax+.5,az)+M.fundo(ax-.5,az),ez=-M.fundo(ax,az+.5)+M.fundo(ax,az-.5),el=Math.hypot(ex,ez)||1,pn=Math.max(0,(u.vx*ex+u.vz*ez)/el);u.vx-=ex/el*pn;u.vz-=ez/el*pn;nx=ax;nz=az;ny=Math.max(ay,-M.fundo(nx,nz)+.55)}else ny=ch;if(u.vy<0)u.vy*=.5}
      if(na&&na.bate(ax,ay,az,nx,ny,nz)){nx=ax;ny=ay;nz=az;u.vx*=-.2;u.vy*=-.2;u.vz*=-.2}
      if(ny>-2.2){const q=c.loc(nx,nz);if(Math.abs(q[0])<4.2&&Math.abs(q[0])>1.9&&Math.abs(q[1])<10.6&&ny>-1.2)ny=-1.2}}
    const vv=(ny-u.y)/Math.max(l,.001);u.x=nx;u.y=ny;u.z=nz;u.kt=Math.hypot(u.vx,u.vz,u.vy);u.prof=Math.max(0,on-ny);u.max=Math.max(u.max,u.prof);Bt.spd=0;Bt.lastMove=performance.now();
    const de=u.prof>.4;u.sub=de;if(de)u.t+=l;
    if(u.sc){if(de)u.ar=Math.max(0,u.ar-(15+9*u.esf)*(u.prof/10+1)*l/60/12);if(u.ar<50)diz("ar","Reserva de ar","50 bar: comece a subir.","#ffb020");if(vv>3.9&&u.prof>10)diz("sub","Subindo rápido demais","suba devagar, no ritmo das bolhas menores.","#ffb020");if(u.ar<=0&&de&&!u.apag){u.apag=1;diz("fim","Sem ar","o dupla de mergulho leva você para cima.","#ff6a5a")}}
    else if(de){u.o2=Math.max(0,u.o2-l*(.0062+.0088*u.esf));if(u.o2<.35)diz("o2","Fôlego acabando","hora de subir.","#ffb020");if(u.o2<=0&&!u.apag){u.apag=1;diz("fim","Apagou","o dupla de mergulho leva você para cima.","#ff6a5a")}}else u.o2=Math.min(1,u.o2+l*.09);
    if(u.apag&&!de){u.apag=0;u.o2=.35;if(u.sc&&u.ar<=0)u.ar=30}
    /* respiração: bolhas só na soltura do ar */
    u.br+=l*(u.sc?.24+.1*u.esf:.0);if(u.sc&&de&&(u.br%1)<.32){u.bb=(u.bb||0)+l;if(u.bb>.07){u.bb=0;W.bolha(u.x-sy*.45,u.y+.12,u.z-cy*.45,2,.028)}}
    u.ph+=l*(1.6+1.35*Math.min(5,u.kt));C.vai(u.x,u.z)};
  c.camAgua=(Bt,l,o)=>{const mk=c.A?c.A.mk:0,b=u.bob=Math.sin(u.ph*.5)*.03*(1-mk);o.x=u.x;o.y=u.y+.1+b;o.z=u.z;if(Bt.tp&&mk<=.3){const d=3.1,h=cl(Bt.pitch-.24,-1.2,.8);o.x+=Math.sin(Bt.yaw)*Math.cos(h)*d;o.z+=Math.cos(Bt.yaw)*Math.cos(h)*d;o.y=u.y+.42-Math.sin(h)*d;const f=-M.fundo(o.x,o.z)+.35;if(o.y<f)o.y=f;const on=M.onda(o.x,o.z,1);if(u.y<-1.2&&o.y>on-.35)o.y=on-.35;o.pitch=h}else o.pitch=Bt.pitch;o.yaw=Bt.yaw;o.roll=0;o.near=.1;E.fora=0;c.camY=o.y;c.camSub=o.y<M.onda(o.x,o.z,1)-.02;return o};
  c.altura2=()=>u.y-1.2;
  /* névoa e cores: só muda valor, nunca liga nem desliga nada */
  const N={cor:new T.Color,near:1,far:60};c.nevoa=()=>N;let hud=0;const VI=S.vis||28;
  c.quadroSub=(q,dt,sub)=>{c.tt=q.t%86400;const on=u.on&&E.m==="agua";W.raiz.visible=!!(on||C.revela);if(C.revela)V.raiz.visible=true;if(!on){if(hud){hud=0;C.hud(null)}return}
    H.uG.value.set(q.ox,q.oy,q.oz);H.uTt.value=q.t%3600;const d=cl(q.dia,0,1),y=Math.max(0,-q.cy),lu=(.07+.93*d)*Math.exp(-y*.011),v=VI*(.45+.55*d)*(y>30?.85:1);H.uDia.value=d;H.uDir.value.copy(q.sol);if(H.uDir.value.y<.2){H.uDir.value.y=.2;H.uDir.value.normalize()}
    N.cor.setRGB(.07*lu*Math.exp(-y*.04),.46*lu,.64*lu);N.near=v*.06;N.far=v*1.45;uC[0].value.copy(N.cor);uC[1].value.setRGB(.30*lu,.80*lu,.92*lu);uC[2].value.setRGB(.015*lu,.20*lu,.36*lu);W.u.uFu.value.setRGB(.08*lu,.47*lu,.62*lu);W.u.uCeu.value.setRGB(.16+.55*d,.22+.64*d,.32+.64*d).multiplyScalar(.18+.82*d);
    u.vis=v;u.luz=lu;W.leito(q.cx,q.cz);W.vista(q.cx,q.cy,q.cz,c.olho?c.olho.yaw:u.yaw,c.olho?c.olho.pitch:u.pit,N.far);W.passo(dt,q.t);FA.anda(q,dt,v);c.anda3(dt,q.t);W.mt.position.set(c.mar.malha.position.x,0,c.mar.malha.position.z);W.mt.visible=sub;kd.position.set(q.cx,q.cy,q.cz);kd.visible=sub;W.pb.visible=sub;W.mb.uniforms.uCm.value.set(q.cx,q.cy,q.cz);W.mb.uniforms.uPx.value=C.r.domElement.height*.9;W.mb.uniforms.uCo.value.setRGB(.75,.93,1).multiplyScalar(.12+.88*lu);if(W.fx){W.fx.visible=sub&&d>.3;W.fx.position.set(q.cx,-.2,q.cz)}
    const nv=c.mergulhadores((i,p)=>{const o=VO[i];if(!o)return;const r=o.raiz;r.visible=true;const gi=dif(p.yaw,o.yw===undefined?p.yaw:o.yw)/Math.max(dt,.004);o.yw=p.yaw;po.t=q.t+i*1.7;po.v=p.v;po.sc=!!p.d[23];po.ve=p.y>-.6&&p.v<.3;po.giro=o.gi=(o.gi||0)+(gi-(o.gi||0))*Math.min(1,dt*4);po.mira=0;po.arma=!!S.arpao;o.pose(po,dt);r.position.set(p.x,p.y,p.z);r.rotation.set(po.ve?0:p.pit*.92,p.yaw,cl(o.gi*.22,-.4,.4),"YXZ");if(p.d[23]&&(q.t*.26+i*.3)%1<.3&&Math.random()<dt*14)W.bolha(p.x-Math.sin(p.yaw)*.75,p.y+.12,p.z-Math.cos(p.yaw)*.75,2,.028)});for(let i=nv;i<3;i++)VO[i].raiz.visible=false;
    const tp=c.tp&&!(c.A&&c.A.mk>.3);V.raiz.visible=!!tp;{const gi=dif(u.yaw,u.yw===undefined?u.yaw:u.yw)/Math.max(dt,.004);u.yw=u.yaw;u.gi=(u.gi||0)+(cl(gi,-3,3)-(u.gi||0))*Math.min(1,dt*4);const ve=u.prof<.55&&u.kt<.3;po.t=q.t;po.v=u.kt;po.sc=!!u.sc;po.ve=ve;po.giro=u.gi;po.mira=0;po.arma=!!S.arpao;u.vp=(u.vp===undefined?u.pit:u.vp)+((ve?0:u.pit*.92)-(u.vp||0))*Math.min(1,dt*4);if(tp){V.pose(po,dt);V.raiz.position.set(u.x,u.y-(ve?.42:0),u.z);V.raiz.rotation.set(u.vp,u.yaw,cl(u.gi*.22,-.4,.4),"YXZ")}}
    if(q.t-hud>.25||q.t<hud){hud=q.t;const m=u.t/60|0,s=u.t%60|0;C.hud({prof:u.prof||0,max:u.max,tempo:m+":"+(s<10?"0":"")+s,sc:u.sc,ar:u.sc?u.ar/200:u.o2,art:u.sc?Math.round(u.ar)+" bar":Math.round(u.o2*100)+"%",temp:Math.round(((S.agua||28)-Math.max(0,u.prof-18)*.09)*10)/10,rumo:((-u.yaw*180/Math.PI)%360+360)%360,mais:c.hudMais?c.hudMais():""})}};
  return{raiz:W.raiz,compila:null,W,V,dispose(){C.hud(null);if(E.m==="agua"){E.m=null;c.preso=0}AR.dispose();FA.dispose();c.fauna=null;W.dispose();VT.fim();c.corpo=null;gd.dispose();md.dispose();c.D=c.nada=c.camAgua=c.extraD=c.quadroSub=null}}}
