/* Quem manda no jogador durante a expedição: a pé na vila, andando no iate, no leme ou dentro d'água. */
import{placar}from"./placar.js";
import{bote}from"./bote.js";
import{ancora,FUNDO_MAX}from"./ancora.js";
import{som}from"./som.js";
import{sobCasco}from"./especies.js";
import{cinto}from"./cinto.js";
import{pesca}from"./pesca.js";
import{equipe}from"./equipe.js";
import{tripula}from"./tripula.js";
const su=t=>{t=t<0?0:t>1?1:t;return t*t*(3-2*t)},cl=(v,a,b)=>v<a?a:v>b?b:v,dif=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export function bordo(c){
  const{C,J,M,F,iate:I,vila:V,telas:Q,mar:W,S}=c,T=C.T,[rx,rz,qz,LP]=J.pier,pa=qz*Math.PI/180,ux=Math.sin(pa),uz=-Math.cos(pa),E={m:null,p:{x:3.4,z:6.4,n:"sal",y:1.55},psi:F.psi,w:{x:0,y:0,z:0},cam:{},sp:0,pd:0,foi:0};c.E=E;
  const B=bote(C,c.L,M);c.B=B;const SO=som(C),PX=new Float32Array(16),se={};c.raiz.add(B.raiz);I.bote(1);I.raiz.position.set(F.x,0,F.z);I.raiz.rotation.y=-F.psi;
  /* bote não atravessa o iate nem o píer; o iate não atravessa o píer */
  B.bate=(x,z,s)=>{const q=loc(x,z),X=5.3,Z=12.6;if(Math.abs(q[0])<X&&Math.abs(q[1])<Z){const a=X-Math.abs(q[0]),b=Z-Math.abs(q[1]);if(a<b)q[0]=Math.sign(q[0]||1)*X;else q[1]=Math.sign(q[1])*Z;const w=mun(q[0],0,q[1],{});return[w.x,w.z]}
    for(const[a,b]of[[0,-1.5],[0,1.5],[.7,0],[-.7,0]]){const w=s.mun(a,0,b,E.w4||(E.w4={}));if(V.noPier(w.x+x-s.x,w.z+z-s.z)&&!V.noPier(w.x,w.z))return[s.x,s.z]}return null};
  const PB=[[-4,-7],[4,-7],[-4,0],[4,0],[-4,8.8],[4,8.8],[-3,-10.4],[3,-10.4],[0,11.3]];const FB={x:0,z:0,px:0,pz:0};F.bate=()=>{if(Math.hypot(F.x-rx,F.z-rz)>LP+30)return null;let me=0;
    /* quina do píer raspando no costado: empurra pelo lado do casco, e o barco escorrega em vez de ficar preso */
    for(const l of[-6.4,6.4]){const wx=rx+ux*(LP+3)-uz*l,wz=rz+uz*(LP+3)+ux*l,q=loc(wx,wz),p=4.05-Math.abs(q[0]);if(p<=0||p>1.6||q[1]<-9.6||q[1]>8.6)continue;const m=Math.min(p,.6)*-(Math.sign(q[0])||1);FB.x=Math.cos(F.psi)*m;FB.z=Math.sin(F.psi)*m;FB.px=wx;FB.pz=wz;return FB}
    for(const p of PB){const w=mun(p[0],0,p[1],E.w4||(E.w4={})),dx=w.x-rx,dz=w.z-rz,f=dx*ux+dz*uz,l=-dx*uz+dz*ux;if(f<-7||f>LP+3)continue;const L=f>LP-.2?6.4:1.6,a=L-Math.abs(l);if(a<=0)continue;const b=LP+3-f,sl=Math.sign(l)||1,o=f>LP-.2&&f<LP+.2&&a>1?9:a;let k,X,Z;if(b<=o){k=b;X=ux*b;Z=uz*b}else{k=a;X=-uz*sl*a;Z=ux*sl*a}if(k>me){me=k;const m=Math.min(1,.6/k);FB.x=X*m;FB.z=Z*m;FB.px=w.x;FB.pz=w.z}}return me>0?FB:null};
  /* ponto do barco -> lugar */
  const mun=(x,y,z,o=E.w)=>{const a=-F.psi,k=Math.cos(a),s=Math.sin(a);o.x=F.x+x*k+z*s;o.z=F.z-x*s+z*k;o.y=F.y+y-z*Math.sin(F.pit)-x*Math.sin(F.rol);return o},loc=(x,z)=>{const a=-F.psi,k=Math.cos(a),s=Math.sin(a),u=x-F.x,v=z-F.z;return[u*k-v*s,u*s+v*k]};c.mun=mun;c.loc=loc;
  const AN=ancora(C,c.L,M,F,I.mt,mun);c.AN=AN;c.raiz.add(AN.raiz);
  /* borrifo: pontos que nascem na proa e caem, só na placa */
  const n=C.leve?150:280,P=new Float32Array(n*3),K=new Float32Array(n);let s=77;const R=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<n;i++){P[i*3]=R();P[i*3+1]=R();P[i*3+2]=R();K[i]=i&1?1:-1}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(P,3));g.setAttribute("aL",new T.BufferAttribute(K,1));const m=new T.ShaderMaterial({uniforms:{uT:{value:0},uV:{value:0},uH:{value:700},uD:{value:1},uS:{value:new T.Vector4(-1,1,1,0)}},transparent:true,depthWrite:false,vertexShader:"attribute float aL;uniform float uT,uV,uH;uniform vec4 uS;varying float vA;void main(){float t=fract(position.x+uT*(1.1+position.y*.7)),k=clamp((uV-7.)/16.,0.,1.);float z0=mix(-6.,2.,k)+position.z*4.;vec3 p=vec3(aL*(3.9+t*(1.2+3.6*k)*(.5+position.y)),.15+sin(t*3.14)*(.5+1.5*k)*(.35+position.z),z0+t*(3.+uV*.55));vA=(1.-t)*k*.55;if(uS.x>=0.){float a=position.x*6.283,w=.25+.75*position.y,h=(2.2+3.4*position.z)*uS.z;t=uS.x;float y=h*t-4.9*t*t;p=vec3(cos(a)*w*uS.y*(.12+t*1.5),max(y,0.),sin(a)*w*uS.y*(.12+t*1.5));vA=step(0.,y+.02)*(1.-t*.55)*.8;t=t*.5*uS.y;}vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(uH*(1.2+2.4*t)/max(1.,-q.z),1.,70.);}",fragmentShader:"uniform float uD;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.06+.88*uD),vA*smoothstep(1.,.2,d));}"}),sp=new T.Points(g,m);sp.name="iateBorrifo";sp.frustumCulled=false;sp.renderOrder=7;I.raiz.add(sp);
  placar(C,c);cinto(C,c);pesca(C,c,sp);c.bordoFim=()=>{c.placar.dispose();c.pesca.dispose();c.trip.dispose();c.cinto.dispose();B.dispose();AN.dispose();SO.dispose();g.dispose();m.dispose();c.preso=0};
  /* esteira */
  let tPX=-9,nPX=0;c.toca=k=>SO.toca(k);I.somPorta=(i,v)=>{if(E.m==="bordo")SO.toca(i<2?"correr":"porta")};const Es=W.u.uE.value;let ei=0,ed=0;c.anel=(x,z,s)=>{Es[ei*4]=x;Es[ei*4+1]=z;Es[ei*4+2]=s;Es[ei*4+3]=0;ei=(ei+1)%12};
  c.dono=()=>E.m!==null;
  /* caixas de som do iate: volume cai fora do salão e some na água */
  c.musica=()=>E.m!=="bordo"&&E.m!=="leme"?0:E.fora?.6:E.p.n==="cab"?.5:E.p.n==="plat"?.45:E.p.n==="sal"&&E.p.z>5.3?.8:1;c.semMaos=()=>E.m!==null;c.sub=()=>E.m==="agua"&&!!c.camSub;
  c.altura=(x,z)=>{if(E.m==="bordo"||E.m==="leme"){return mun(E.p.x,E.p.y,E.p.z).y}if(E.m==="bote")return B.mun(0,.2,.6,E.w).y;if(E.m==="agua")return c.D?c.D.y-1.2:0;return Math.hypot(x-J.g[0],z-J.g[1])<330?V.chao(x,z):null};
  c.bate=(x,z)=>{if(E.m)return false;if(V.noPier(x,z))return false;if(M.costa(x,z)<.6)return true;return V.bate(x,z)};
  const fala=(a,b)=>C.aviso(a,b);
  c.embarca=()=>{const q=loc(c.eu[0],c.eu[1]);E.m="bordo";c.preso=1;E.p={x:q[0]>0?3.45:-3.45,z:cl(q[1],5.6,8.2),n:"sal",y:1.55};E.psi=F.psi;fala("Iate","suba ao passadiço pela escada do salão para assumir o leme.")};
  c.ajuda=()=>fala("Leme",C.leve?"alavanca esquerda: para cima acelera, para os lados vira. Toque em Telas para carta, radar e âncora virtual.":"W/S manetes, A/D leme, E sai. Botão Telas: carta, radar, piloto automático e âncora virtual.");
  equipe(c);c.noCais=()=>cais();tripula(C,c,c.L,I,I.mt);
  c.assume=()=>{const n=c.noLeme();if(n){fala("Leme",n+" está pilotando agora.");return}const sg=c.segue();c.tomaIate();if(sg&&!F.ma)c.cmd("dp");E.m="leme";E.p={x:-.62,z:-1.3,n:"fly",y:4.15};if(!E.foi){E.foi=1;c.ajuda()}};
  /* alavanca de manobra da tela: x para os lados, z para a frente, r gira */
  const MN=c.man={x:0,z:0,r:0};c.cmd=k=>{const r=()=>{F.dp=0;F.joy=0;F.jl=0;MN.r=0;F.jx=F.jz=F.jr=0;F.ap=0;F.alvo=null;F.trava=0;F.freia=0};if(k==="zoom+")Q.zoom=Math.max(0,Q.zoom-1);if(k==="zoom-")Q.zoom=Math.min(Q.RZ.length-1,Q.zoom+1);if(k==="ancora"){c.fundeia();return}if((AN.st||F.trava)&&(k==="leme"||k==="joy"||k==="ir"||k==="dp"&&AN.st||k==="rumo")){presa();return}if(k==="ganho")Q.ganho=Q.ganho>.9?.3:Q.ganho+.2;if(k==="freq")Q.freq^=1;if(k==="wp")Q.wp=(Q.wp+1)%Q.W.length,F.alvo&&(F.alvo=[Q.W[Q.wp].x,Q.W[Q.wp].z]);
    if(k==="leme"){r()}if(k==="rumo"){const l=F.ap&&!F.alvo;r();if(!l){F.ap=1;F.apsi=F.psi}}if(k==="ir"){const l=F.alvo;r();if(!l){const w=Q.W[Q.wp];F.alvo=[w.x,w.z];F.ap=1}}if(k==="joy"){const l=F.joy;r();if(!l){F.joy=1;F.jl=1;F.ma=0;F.dpsi=F.psi}}if(k==="dp"){const l=F.dp;r();if(!l){F.dp=1;F.ma=0;F.dx=F.x+Math.sin(F.psi)*F.u*1.5;F.dz=F.z-Math.cos(F.psi)*F.u*1.5;F.dpsi=F.psi}}
    if(k==="rumo+"||k==="rumo-"){F.apsi+=(k==="rumo+"?5:-5)*Math.PI/180}if(k==="gira+"||k==="gira-")MN.r=MN.r?0:k==="gira+"?.55:-.55;if(k==="para"){F.ma=0}};
  /* âncora: desce com a corrente quando o fundo alcança; em água muito funda só os motores seguram a posição */
  const presa=()=>{const n=performance.now();if(n<(E.tp9||0))return;E.tp9=n+6e3;AN.st?fala("Âncora no fundo","recolha a âncora antes de navegar."):fala("Posição travada","toque em Soltar posição antes de navegar.")};
  const segura=()=>{F.joy=0;F.jl=0;F.ap=0;F.alvo=null;F.dp=1;F.ma=0;F.dpsi=F.psi};
  c.fundeia=()=>{if(c.segue()&&E.m!=="leme"){fala("Âncora","só quem está no leme pode mexer nela.")}else if(AN.st===3){AN.lanca()}else if(AN.st){AN.sobe();E.ac=performance.now()+4200;fala("Recolhendo a âncora","o guincho está puxando "+Math.round(AN.L)+" m de corrente.")}
    else if(F.trava||F.freia){F.trava=F.freia=0;fala("Posição solta","barco livre para navegar.")}
    else if(F.kt>1.8){segura();F.dx=F.x+Math.sin(F.psi)*F.u*3;F.dz=F.z-Math.cos(F.psi)*F.u*3;F.freia=1;fala("Âncora","freando o barco; ela desce sozinha quando ele parar.")}
    else{const q=mun(0,0,-9.6,{}),p=M.fundo(q.x,q.z);segura();F.dx=F.x;F.dz=F.z;if(p>FUNDO_MAX){fala("Fundo demais para a corrente",Math.round(p)+" m. Os motores seguram a posição sozinhos.");F.trava=1;return}AN.lanca();E.ac=performance.now()+5200;fala("Âncora descendo",Math.round(p)+" m até o fundo.")}};
  const anAo=k=>{const e=AN.R;if(k==="agua"){Es[ei*4]=AN.x;Es[ei*4+1]=AN.z;Es[ei*4+2]=1.5;Es[ei*4+3]=0;ei=(ei+1)%12;c.toca("splash")}else if(k==="fundo"){/* o barco recua com a corrente até esticar */const a=F.psi,l=Math.min(7,2+AN.P*.18);F.dx=F.x-Math.sin(a)*l;F.dz=F.z+Math.cos(a)*l;fala("Âncora no fundo","unhou a "+Math.round(AN.P)+" m. O barco está preso.")}else if(k==="dentro"){fala("Âncora recolhida","barco livre. Os motores ainda seguram a posição.")}void e};
  c.perto=()=>{const[x,z]=loc(c.eu[0],c.eu[1]);return Math.max(Math.abs(x)-4.1,Math.abs(z)-10.6)};
  const cais=()=>{const u=F.x-rx,v=F.z-rz,f=u*ux+v*uz,l=-u*uz+v*ux;return f<LP+13&&f>LP-4&&Math.abs(l)<14};
  /* bote de apoio */
  const nopier=()=>{const u=B.x-rx,v=B.z-rz,f=u*ux+v*uz,l=-u*uz+v*ux;return f>4&&f<LP+7&&Math.abs(l)<8?cl(f,3,LP):null},popa=()=>{const q=loc(B.x,B.z);return Math.abs(q[0])<7&&q[1]>7&&q[1]<20};
  c.baixaBote=()=>{if(!c.segue()){F.ma=0;if(!F.dp)c.cmd("dp")}c.tomaBote();E.pd=1;B.lanca=1;I.bote(0);fala("Bote","descendo para a água. Quando ele boiar, toque em Entrar no bote.")};
  c.entraBote=()=>{const n=c.noMotor(),k=c.lugares();if(k>2){fala("Bote","os três lugares estão ocupados.");return}E.m="bote";c.preso=1;E.pas=n?k:0;if(n){E.psi=B.psi;if(Bt0)Bt0.yaw=-B.psi;fala("Bote",n+" está no motor. Você vai de passageiro.");return}c.tomaBote();B.am=0;E.psi=B.psi;Bt0&&(Bt0.yaw=-B.psi);if(!E.fb){E.fb=1;fala("Bote 30 hp",C.leve?"alavanca esquerda: para cima acelera, para baixo dá ré, para os lados vira.":"W acelera, S ré, A/D viram.")}};
  c.saiBote=(m,x,z)=>{const pas=E.pas;E.pas=0;if(!pas){B.ma=0;B.u=0}if(m){E.m="bordo";E.p={x:2.5,z:10.2,n:"plat",y:I.py("plat")};E.psi=F.psi;if(!pas)B.am=1}else{E.m=null;c.preso=0;C.vai(x,z)}};
  let Bt0=null;const praia=()=>{for(let d=3;d<11;d+=1.5)for(let i=0;i<12;i++){const a=B.psi+i*.5236,x=B.x+Math.sin(a)*d,z=B.z-Math.cos(a)*d;if(M.costa(x,z)>1.4&&!V.bate(x,z))return[x,z]}return null};
  c.extra=(A,x,z)=>{if(E.m==="agua"||c.extraD){c.extraD&&c.extraD(A,x,z);if(E.m==="agua"||A.length&&A[A.length-1][0]==="Cancelar")return}
    const m=E.m,q=m==="bordo"&&E.p.z>7.5&&(E.p.n==="sal"||E.p.n==="plat")&&F.kt<2?mun(E.p.x*.5,0,14.2,{}):m==="bote"&&Math.abs(B.u)<.8?B.mun(-1.7,0,0,{}):!m&&V.noPier(x,z)?pf(x,z):null;if(q&&M.fundo(q.x,q.z)>1.3)A.push(["Mergulhar",()=>C.mergulha(()=>c.escolheAgua(q.x,q.z))])};
  const pf=(x,z)=>{const f=(x-rx)*ux+(z-rz)*uz;return f>LP-5?{x:x+ux*(LP+3.4-f),z:z+uz*(LP+3.4-f)}:null};
  c.acoes=(x,z)=>{const A=[];if(c.escolhendo&&c.escolhendo()){c.extraD(A,x,z);return A}
    if(E.m==="bote"){if(E.pas&&!c.noMotor())A.push(["Assumir o motor",()=>{E.pas=0;c.tomaBote()}]);if(Math.abs(B.u)<2.2){if(popa())A.push(["Voltar ao iate",()=>c.saiBote(1)]);const f=nopier();if(f!==null)A.push(["Subir no píer",()=>c.saiBote(0,rx+ux*f,rz+uz*f)]);const q=f===null&&praia();if(q)A.push(["Descer na praia",()=>c.saiBote(0,q[0],q[1])])}if(c.extra)c.extra(A,x,z);return A}
    if(!E.m&&B.solto&&Math.hypot(x-B.x,z-B.z)<11)A.push(["Entrar no bote",c.entraBote]);
    if(!E.m){if(V.noPier(x,z)&&c.perto()<3.2)A.push(["Embarcar no iate",c.embarca]);if(c.extra)c.extra(A,x,z);return A}
    if(E.m==="leme"){c.pesca.acoesLeme(A);A.push(["Sair do leme",()=>{E.m="bordo";F.leme=0}],[AN.st===0?"Lançar âncora":AN.st===3?"Soltar de novo":"Recolher âncora",c.fundeia].map((q,i)=>i?q:F.freia?"Freando…":F.trava?"Soltar posição":q),["Telas",()=>C.painel(c)],["Música",()=>C.musica()]);return A}
    if(E.m==="bordo"){const p=E.p,kp=I.porta(p);if(c.pesca.acoes(A,p))return A;if(c.cinto)c.cinto.acoes(A,p);if(kp>=0)A.push([(I.portas[kp]?"Fechar porta ":"Abrir porta ")+I.nomePorta(kp),()=>I.abre(kp,I.portas[kp]?0:1)]);if(p.n==="fly"&&Math.hypot(p.x+.3,p.z+1.2)<1.7)A.push(["Assumir o leme",c.assume]);if((p.n==="sal"||p.n==="plat")&&p.z>5&&cais()&&F.kt<1)A.push(["Desembarcar no píer",()=>{E.m=null;c.preso=0;const f=LP+1.4;C.vai(rx+ux*f,rz+uz*f)}]);if(c.extra)c.extra(A,x,z);if(p.z>7.5&&p.n!=="fly"&&p.n!=="cab"&&!B.solto&&!B.lanca&&F.kt<2)A.push(["Baixar o bote",c.baixaBote]);if(p.n==="plat"&&B.solto&&B.am)A.push(["Entrar no bote",c.entraBote],["Recolher o bote",()=>{if(c.lugares()){fala("Bote","há gente no bote.");return}c.tomaBote();B.lanca=-1;B.solto=0}]);if(p.z>7.5&&p.n!=="fly"&&p.n!=="cab"&&!B.solto&&!B.lanca)A.push([E.pd?"Subir plataforma":"Descer plataforma",()=>{E.pd=E.pd?0:1}]);A.push(["Música",()=>C.musica()]);return A}
    if(c.extra)c.extra(A,x,z);return A};
  /* barcos: a física anda no começo do quadro, antes da câmera, com um relógio alisado; assim quem está a bordo, a câmera e o casco usam a mesma posição */
  let tr=0,ts=0,dl=1/40,ja=0;const pe=(x,y,z,o)=>mun(x,y,z,o);
  c.barcos=()=>{const t=performance.now()/1e3,d=t-tr;tr=t;if(d>.2||d<=0){ts=t;dl=1/40}else{dl+=(d-dl)*.12;ts+=Math.max(.001,Math.min(.12,dl+(t-ts-dl)*.08))}const dt=d<=0?0:d>.2?.03:Math.min(.12,ts-(c.ts||ts));c.ts=ts;c.dtb=dt;M.tempo(ts%86400);
    if(F.joy&&(E.m!=="leme"||performance.now()-c.tm>1500))F.jx=F.jz=F.jr=MN.x=MN.z=MN.r=0;const db=Math.hypot(c.cam[0]-F.x,c.cam[2]-F.z);c.redeQ(c.q0||(c.q0={eu:1}),dt);if(db<900||c.preso)F.anda(dt);const r=I.raiz;r.position.set(F.x,F.y,F.z);r.rotation.set(F.pit,-F.psi,-F.rol,"YXZ");E.sp+=((E.pd?-1.15:0)-E.sp)*Math.min(1,dt*.9);I.platY=E.sp;I.moveP();
    if(B.lanca){B.k=cl(B.k+B.lanca*dt*.3,0,1);if(B.k>=1){B.lanca=0;B.solto=1;B.am=1;B.u=0}if(B.k<=0){B.lanca=0;I.bote(1);E.pd=0}}
    if(!B.solto){const t=B.k,z=10.42+(15.2-10.42)*su(t),q=pe(0,.5+I.platY+.23,z,E.w3||(E.w3={}));const on2=M.onda(q.x,q.z,1);B.x=q.x;B.z=q.z;B.y=t>.55?Math.max(on2+.06,q.y-(t-.55)*2.4):q.y;B.psi=F.psi+Math.PI/2*(1+su((t-.45)*2));B.pit=t<.6?0:B.pit;B.rol=t<.6?F.pit*(1-t):B.rol;if(!t){B.pit=-F.rol;B.rol=F.pit}}
    else{if(B.am&&E.m!=="bote"&&!c.segueBote()){const q=pe(0,0,15.2,E.w3||(E.w3={})),k=Math.min(1,dt*1.5);B.x+=(q.x-B.x)*k;B.z+=(q.z-B.z)*k;B.psi+=dif(F.psi+Math.PI,B.psi)*k}B.anda(dt,E.m==="bote"||!!c.noMotor())}
    B.poe();if(F.freia&&F.kt<1){F.freia=0;c.fundeia()}AN.passo(dt,anAo);ja=1};
  /* comandos: A para a frente, Z para a direita */
  c.move=(A,Z,l,Bt)=>{Bt0=Bt;const at=MN.r||Math.abs(MN.x)>.05||Math.abs(MN.z)>.05;c.tm=performance.now();c.barcos();
    if(E.m==="bote"){if(!E.pas){B.ma+=(cl(A,-.4,1)-B.ma)*Math.min(1,l*2.5);B.le+=(Z-B.le)*Math.min(1,l*5)}Bt.yaw-=dif(B.psi,E.psi);Bt.by=-B.psi;Bt.spd=0;E.psi=B.psi;C.vai(B.x,B.z);return}
    if(E.m==="leme"&&F.joy&&at)c.trip.pede=Math.max(c.trip.pede,3);
    if(E.m==="leme"&&c.trip.preso){if(Math.abs(A)>.25||at)c.trip.solta();F.leme=0;F.ma=0}else if(E.m==="leme"&&(AN.st||F.trava||F.freia)){if((Math.abs(A)>.25||at)&&!F.freia&&(AN.st!==3||at))presa();F.leme=0;F.ma=0}else if(E.m==="leme"){if(at&&!F.joy){F.ap=0;F.alvo=null;F.ma=0;F.leme=0;F.joy=1;F.jl=0;F.dpsi=F.psi}if(F.joy&&!F.jl&&!at&&Math.abs(A)>.3){F.joy=0;F.dp=0;F.jx=F.jz=F.jr=0}
      if(F.joy){const e=F.jl&&!at;F.jx=e?Z:MN.x;F.jz=e?A:MN.z;F.jr=MN.r||(e||Math.abs(Z)<.12?0:Z*.55)}else{if(Math.abs(A)>.25){F.ma=cl(F.ma+A*l*.55,-.5,1);if(F.dp&&A>.25){F.dp=0}}if(F.alvo&&Math.abs(Z)>.6){F.alvo=null;F.ap=0}F.leme+=(Z-F.leme)*Math.min(1,l*4)}}
    else if(E.m==="bordo"){const v=(Bt.keys.has("shift")||Math.hypot(Bt.joy.x,Bt.joy.y)>.92?3:1.5)*Math.min(1,Math.hypot(A,Z)),y=Bt.yaw+F.psi,k=Math.hypot(A,Z)||1,a=A/k,b=Z/k;if(v>.02){const vr=c.pesca.mao>=0,k6=vr?.55:1,p0=vr?{...E.p}:0;I.passo(E.p,E.p.x+(-Math.sin(y)*a+Math.cos(y)*b)*v*l*k6,E.p.z+(-Math.cos(y)*a-Math.sin(y)*b)*v*l*k6);if(vr&&!c.pesca.pode(E.p))Object.assign(E.p,p0);Bt.lastMove=performance.now();Bt.ph+=v*l/2.4*3.28*Math.PI;Bt.spd=v}else{Bt.spd=0;E.p.y=E.p.n==="plat"?I.py("plat"):E.p.y}}
    else if(E.m==="agua"&&c.nada)c.nada(A,Z,l,Bt);
    if(E.m==="bordo"||E.m==="leme"){Bt.yaw-=dif(F.psi,E.psi);Bt.by=E.m==="leme"?-F.psi:Bt.yaw;const w=mun(E.p.x,E.p.y,E.p.z);C.vai(w.x,w.z)}E.psi=F.psi};
  c.camera=(Bt,l)=>{const o=E.cam;c.olho=Bt;c.tp=!!Bt.tp;if(E.m!=="agua")c.camSub=false;if(!E.m)return null;if(E.m==="agua")return c.camAgua?c.camAgua(Bt,l,o):null;if(E.m==="bote"){const y=Bt.yaw+B.psi,cy=Math.cos(y),sy=Math.sin(y),q=B.mun(Bt.tp?0:E.pas?E.pas===2?.24:-.24:-.32,Bt.tp?.7:1.22,Bt.tp?0:E.pas?-.45:.95,E.w);E.fora=1;if(Bt.tp){const d=8,h=cl(Bt.pitch-.15,-.9,.3);o.x=q.x+Math.sin(Bt.yaw)*Math.cos(h)*d;o.z=q.z+Math.cos(Bt.yaw)*Math.cos(h)*d;o.y=Math.max(q.y-Math.sin(h)*d,M.onda(o.x,o.z,1)+.7);o.yaw=Bt.yaw;o.pitch=h;o.roll=0;o.near=.3;return o}o.x=q.x;o.y=q.y;o.z=q.z;o.yaw=undefined;o.pitch=Bt.pitch+(B.pit*cy+B.rol*sy)*.8;o.roll=(-B.rol*cy+B.pit*sy)*.8;o.near=.12;return o}
    /* mostra a proa por alguns segundos quando a âncora se mexe; tocar na tela para olhar volta na hora */
    if(E.ac){const n=performance.now();if(n>E.ac||E.m!=="leme"||E.ay!==undefined&&(Math.abs(Bt.yaw-E.ay-(-(F.psi-E.ap)))>.04||Math.abs(Bt.pitch-E.ah)>.04)){E.ac=0;E.ay=undefined}else{if(E.ay===undefined){E.ay=Bt.yaw;E.ah=Bt.pitch;E.ap=F.psi}const q=mun(3.1,1.75,-13.2),t=AN.R||F;o.x=q.x;o.y=Math.max(q.y,1.2);o.z=q.z;const dx=t.x-q.x,dz=t.z-q.z;o.yaw=Math.atan2(-dx,-dz);o.pitch=Math.atan2(.75-o.y,Math.hypot(dx,dz));o.roll=0;o.near=.3;E.fora=1;return o}}
    const y=E.cor=Bt.yaw+F.psi,cy=Math.cos(y),sy=Math.sin(y);
    if(Bt.tp){const de=E.p.n==="cab"||E.p.n==="sal"&&E.p.z<5.2&&E.p.z>-5&&Math.abs(E.p.x)<3||E.p.n==="fly"&&E.p.z<4.4,d=E.m==="leme"?27:de?E.p.n==="cab"?1.15:2:5.5,q=mun(E.p.x,E.p.y+(E.m==="leme"?1.5:1.7),E.p.z),h=Math.max(-.9,Math.min(.35,Bt.pitch-.12));o.near=de&&d<3?.16:.5;
      /* nos conveses externos a câmera não entra na casaria nem fura o teto: encosta por fora e passa para o lado de quem anda */
      let dx=sy*Math.cos(h)*d,dz=cy*Math.cos(h)*d,up=-Math.sin(h)*d;
      if(!de&&E.m!=="leme"&&(E.p.n==="sal"||E.p.n==="plat")){const px=E.p.x,pz=E.p.z,TE=3.72-E.p.y-1.7;
        if(Math.abs(px)>3.05&&pz>-5.5&&pz<5.6){const s=Math.sign(px),x=s*Math.max(3.5,Math.min(9,s*(px+dx)));if(s*(px+dx)<3.5){dx=x-px;if(Math.abs(dz)<1.7)dz=dz<0?-1.7:1.7;up=Math.max(-.2,Math.min(.5,up));o.near=.16}}
        else{const l=pz>5?5.62-pz:pz<-5?-5.75-pz:0;if(pz>5?dz<l:pz<-5&&dz>l){const k=Math.max(.16,l/dz);dx*=k;dz*=k;up*=k;o.near=.16}if(pz>5&&pz+dz<8.9&&Math.abs(px+dx)<4)up=Math.min(up,TE)}
      }
      {const p=mun(E.p.x+dx,0,E.p.z+dz,E.w3||(E.w3={}));o.x=p.x;o.z=p.z}o.y=Math.max(q.y+up,M.onda(o.x,o.z,1)+1);o.yaw=Bt.yaw;o.pitch=h;o.roll=0;E.fora=de&&d<3?0:1;return o}
    E.fora=0;const b=Math.sin(Bt.ph)*.03*Math.min(1,Bt.spd),L=E.m==="leme",q=mun(L?I.leme.x-Math.sin(y)*.05:E.p.x,L?I.leme.y:E.p.y+1.62+b,L?I.leme.z:E.p.z);o.x=q.x;o.y=q.y;o.z=q.z;o.yaw=undefined;o.pitch=Bt.pitch+F.pit*cy+F.rol*sy;o.roll=-F.rol*cy+F.pit*sy;o.near=.16;return o};
  c.bordoQ=(q,dt,dc)=>{if(q.eu){c.eu[0]=q.eu[0];c.eu[1]=q.eu[1]}const db=Math.hypot(q.cx-F.x,q.cz-F.z);I.raiz.visible=db<6e3;W.u.uB.value.set(F.x,F.z,Math.sin(F.psi),Math.cos(F.psi));c.q0=q;if(!ja)c.barcos();ja=0;dt=c.dtb;M.tempo(c.ts%86400);const sub=c.sub();
    B.raiz.visible=!sub||db<90;
    const on=E.m==="leme"&&!E.fora?"leme":E.m==="bordo"&&!E.fora?E.p.y>PH(E.p.n)+.25?"esc":E.p.n==="plat"||E.p.n==="sal"&&(E.p.z>5.3||Math.abs(E.p.x)>3.1||E.p.z<-4.9)||E.p.n==="fly"&&E.p.z>4.5?"fora":E.p.n:"fora";I.anda(dt);I.ve(on,sub,db<60,E.m==="bordo"||E.m==="leme"?E.p:null);
    I.gira([-F.pa[0],-F.pa[1],F.pa[2]],[F.rpm[0]*.105*dt*(Math.abs(F.manete||0)>.02?1:0),F.rpm[1]*.105*dt*(Math.abs(F.manete||0)>.02?1:0)]);
    const nb=E.m==="bote",u=Math.abs(nb?B.u:F.u),pai=nb?B.raiz:I.raiz;if(sp.parent!==pai){pai.add(sp);sp.scale.setScalar(nb?.3:1)}sp.visible=u>(nb?4:7)&&!sub&&(db<500||nb);m.uniforms.uT.value=q.t%1e3;m.uniforms.uV.value=nb?u*1.7:u;m.uniforms.uD.value=q.dia;m.uniforms.uH.value=C.r.domElement.height*.8;
    /* pontos da esteira ficam no mar e envelhecem */
    for(let i=0;i<12;i++)Es[i*4+3]+=dt*(.55+u*.02);ed+=u*dt;if(ed>(nb?5:8)){ed=0;const o=nb?B.mun(0,0,1.9,E.w2||(E.w2={})):mun(0,0,9.5,E.w2||(E.w2={}));Es[ei*4]=o.x;Es[ei*4+1]=o.z;Es[ei*4+2]=nb?1.1:cl(2.2+u*.09,2,4.6);Es[ei*4+3]=0;ei=(ei+1)%12}
    if(q.t-tPX>1||q.t<tPX){tPX=q.t;nPX=db<60||C.aberto&&C.aberto()?sobCasco(S,M,F.x,F.z,Date.now()/1e3,q.dia,PX):0}if(db<60||C.aberto&&C.aberto())F.anc=AN;c.pesca.eco(PX,nPX,c.pesca.so||(c.pesca.so={peixes:PX,nPeixes:0}));c.pesca.so.nPeixes=nPX;if(Q.B.visto()||C.aberto&&C.aberto())Q.anda(q.t,F,{perto:E.m==="leme"||E.p.n==="fly"&&E.m==="bordo"||C.aberto&&C.aberto(),vento:q.vento,chuva:q.chuva||0,temp:S.agua||28,barcos:c.outros(),peixes:PX,nPeixes:nPX});if(F.chegou){F.chegou=0;fala("Piloto automático","chegamos em "+Q.W[Q.wp].n+". Posição travada pela âncora virtual.")}{const nb=E.m==="bote",m=E.m==="bordo"||E.m==="leme",al=Math.max(0,q.cy);se.anc=(AN.st===1||AN.st===3)?AN.st:0;se.liga=C.somOn()&&al<160&&(!!q.eu||db<400);se.sub=sub;se.vento=q.vento[1];se.alto=al;se.kt=nb?Math.abs(B.u)*1.94:F.kt;se.di=nb||m?0:db/10;se.bote=nb;se.resp=sub&&c.D&&c.D.sc?(c.D.br%1)<.32?2:(c.D.br%1)>.55?1:0:0;se.fre=c.pesca.fre||0;se.rev=c.pesca.rev||0;se.bma=Math.abs(B.ma);se.ma=Math.abs(F.manete||0);se.rpm=F.rpm[0]||600;se.dentro=m&&!E.fora&&on!=="fora";se.fora=(nb||m&&!se.dentro)&&!sub;SO.anda(q.t,se)}
    c.pesca.quadro(q,dt,db);c.cinto.quadro(dt,db>45);c.trip.quadro(q,dt,db,db<260&&I.raiz.visible&&I.fora(),sub);if(c.quadroSub)c.quadroSub(q,dt,sub);if(c.quadroMais)c.quadroMais(q,dt,sub)};
  const PH=n=>I.py(n)}
