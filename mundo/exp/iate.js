/* Iate de expedição: catamarã de 21,2 x 8,1 m com três conveses para andar, passadiço panorâmico fechado, cabines nos dois cascos e plataforma de mergulho.
   Eixos do barco: x para boreste, y para cima (0 = linha d'água), z para a popa (a proa fica em -z). Sem marcas. O desenho está em iateobra.js. */
import{Obra,mat,junta,inst,poe}from"./base.js";
import*as O from"./iateobra.js";
const DP=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,su=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
export const PISO={cab:-.42,sal:1.55,fly:4.15};
const dois=L=>[...L,...L.map(r=>[-r[2],r[1],-r[0],r[3]])];
/* onde se pode andar em cada convés: retângulos [x0,z0,x1,z1]; MOV = móveis */
const ANDA={sal:[[-2.95,-3.0,2.95,5.12],[-2.75,-4.1,2.75,-2.8],[-1.5,-4.75,1.5,-3.9],[-.55,4.9,.55,5.9],[-3.85,5.55,3.85,8.7],[-3.95,-5.4,-3.22,5.8],[3.22,-5.4,3.95,5.8],[-1.95,-9.0,1.95,-5.55],[-3.7,-7.0,3.7,-5.6],[-3.9,-6.2,-2.7,-5.0],[2.7,-6.2,3.9,-5.0],[-3.2,8.4,3.2,8.95]],
  fly:[[-2.45,-2.0,2.45,4.3],[-.55,4.0,.55,5.0],[-2.85,4.65,2.85,7.95]],
  cab:dois([[1.92,-1.15,2.68,1.5],[1.92,-1.15,3.76,-.58],[2.98,-3.6,3.76,-.8],[3.0,-4.0,3.72,-3.4],[2.46,-4.92,3.76,-3.78],[2.48,-.02,3.0,.66],[2.76,-.48,3.76,1.08],[1.97,1.3,2.65,1.95],[1.93,1.68,3.76,3.56]]),plat:[[-3.3,8.7,3.3,11.3]]};
const MOV={sal:[[-2.98,1.77,-2.29,5.07],[-2.28,4.55,-1.22,5.17],[-1.3,1.85,-.74,3.6],[1.65,4.2,2.95,4.85],[1.5,1.25,2.65,3.75],[-2.95,-.6,-2.29,1.7],[-2.29,-.93,-1.37,-.31],[-2.08,-.03,-.75,1.6],[2.43,-.75,2.93,.55],[-1.25,-3.83,1.25,-2.38],[-.26,-4.5,.26,-4.0],[-1.85,6.42,1.85,8.2],[-.58,8.51,.58,8.97],[-1.98,8.88,-1.04,9.04],[.98,8.92,1.12,9.06],[3.32,6.6,3.85,8.6],[-3.85,6.6,-3.32,8.6],[-2.88,5.4,-1.92,5.95],[2.15,5.4,2.97,5.8],[-2.15,-8.1,2.15,-5.95],[-.3,-9,.3,-8.4]],
  fly:[[-1.6,-2.9,1.6,-1.85],[-2.45,.45,-1.82,4.25],[-1.85,.47,-.9,1.03],[-1.85,3.67,-.9,4.23],[-1.66,1.67,-.94,3.03],[1.55,.08,2.45,.58],[1.5,.66,2.6,1.0],[-1.96,6.0,-1.24,7.6],[1.24,6.0,1.96,7.6]],
  cab:dois([[3.26,.2,3.76,.66],[3.30,.68,3.76,1.1],[1.94,2.45,2.4,3.45],[3.4,1.7,3.76,2.62]]),plat:[]};
/* escadas: [convés de baixo, de cima, x0, x1, z de baixo, z de cima] */
const ESC=[["sal","fly",1.55,2.55,1.0,3.6],["cab","sal",-2.95,-2.0,-1.0,-3.6],["cab","sal",2.0,2.95,-1.0,-3.6],["plat","sal",-3.3,-2.2,9.6,8.5],["plat","sal",2.2,3.3,9.6,8.5]];
/* portas: convés, dobradiça (x, z), ângulo fechada e aberta, faixa que ela fecha, nome */
const PORTAS=[["sal",0,5.36,0,0,[-.72,5.12,.72,5.5],"do salão"],["fly",0,4.5,0,0,[-.72,4.28,.72,4.68],"da varanda"]];
for(const l of[1,-1]){const f=a=>l>0?a:Math.PI-a,q=(a,b,c,d)=>l>0?[a,b,c,d]:[-c,b,-a,d];PORTAS.push(["cab",l*3.03,-3.70,f(0),Math.PI/2,q(2.9,-3.84,3.8,-3.56),"da cabine de proa"],["cab",l*2.72,.655,Math.PI/2,f(0),q(2.6,-.1,2.86,.72),"do banheiro"],["cab",l*1.98,1.62,f(0),l>0?-Math.PI/2:Math.PI*1.5,q(1.88,1.5,2.7,1.75),"da cabine de popa"])}
export function iate(C,L){
  const T=C.T,raiz=new T.Group,D=[];raiz.name="expIate";const tx=O.atlas(C),mt=mat(C,L,tx,{dois:1});
  /* luz de dentro: mesmas cores e mesmo sombreador, com ambiente próprio que não apaga à noite */
  const LI=Object.assign({},L,{uAmb:{value:new T.Color(1,1,1)},uSol:{value:new T.Color(.1,.1,.1)},uN:{value:.9}}),mi=mat(C,LI,tx,{dois:1});
  const mk=(n,f,m,la)=>{const o=new Obra;f(o);if(la)O.assa(o,la[0],la[1],la[2],la[3]);const g=junta(C,o,[.55,.62]),k=new T.Mesh(g,m||mt);k.name=n;raiz.add(k);D.push(g);return k};D.push(tx,mt,mi);
  const casco=mk("iateCasco",O.cascos),fora=mk("iateFora",o=>{O.fora(o,ESC);O.molduras(o)});
  const plat=mk("iatePlataforma",o=>{O.piso(o,-3.3,9.05,3.3,11.3,.5,O.DECK);for(const[a,b,s]of[[-3.3,3.3,1]])o.cx3("c",(a+b)/2,.34,10.17,b-a,.15,2.26,O.CZ,{sombra:0,sem:"t"});for(const x of[-1,1])o.tub("c",[[x*2.2,.3,9.4],[x*2.2,-.3,8.9]],.06,6,[.6,.62,.65]);for(const x of[-2.88,-2.32])o.tub("c",[[x,.55,11.18],[x,1.02,11.24],[x,1.1,11.32],[x,1.0,11.38],[x,-1.1,11.42]],.02,6,[.85,.87,.9]);for(let i=0;i<4;i++)o.cx3("c",-2.6,.05-i*.32,11.38,.56,.03,.09,[.85,.87,.9],{sombra:0});for(const x of[-1.35,1.35]){o.cx3("c",x,.5,10.2,.12,.16,1.5,[.86,.88,.9],{sombra:0})}});
  /* interiores: cada convés aparece com o vizinho que se vê pela escada */
  const lam=(xs,y,zs,f)=>{const R=[];for(const z of zs)for(const x of xs)R.push([x,y,z,f]);return R};
  const sal=mk("iateSalao",o=>O.salao(o,ESC),mi,[[...lam([-2.3,-.05],3.9,[-1.8,-.2,1.4,3.0,4.6],1.5),...lam([2.3],3.9,[-1.8,-.2,4.6],1.5),[-.8,2.9,-2.4,.7],[.8,2.9,-2.4,.7],[0,3.4,-4.0,1.2]],.62,.55,4.2]);
  const fly=mk("iatePassadico",O.passadico,mi,[lam([-1.4,.4],6.1,[-1.6,.2,2,3.8],1.4),.70,.42,4.2]);
  const cab=[-1,1].map(l=>mk(l<0?"iateCabineBB":"iateCabineBE",o=>O.cabine(l)(o,ESC),mi,[[[l*2.32,1.42,-.75,.9],[l*2.32,1.42,.35,.9],[l*2.32,1.42,1.25,.9],[l*3.38,1.42,-3.1,.8],[l*3.38,1.42,-1.7,.8],[l*2.9,1.42,-6.2,1],[l*2.9,1.42,-5.0,1],[l*2.9,1.42,-4.1,.9],[l*2.12,.45,-6.68,.5],[l*3.59,.45,-6.68,.5],[l*2.85,1.42,2.1,1],[l*2.85,1.42,3.2,1],[l*2.85,1.42,4.4,1],[l*2.1,.45,5.32,.5],[l*3.6,.45,5.32,.5],[l*3.3,1.42,.35,1],[l*3.3,1.42,-.2,.8]],.60,.56,3.0]));
  const roda=mk("iateRoda",o=>{const n=16,r=.21;const P=[];for(let i=0;i<=n;i++)P.push([Math.cos(i/n*DP)*r,Math.sin(i/n*DP)*r,0]);o.tub("c",P,.016,5,[.08,.08,.09]);for(let i=0;i<3;i++){const a=i/3*DP+Math.PI/2;o.tub("c",[[0,0,0],[Math.cos(a)*r,Math.sin(a)*r,0]],.012,4,[.75,.77,.8])}});roda.position.set(-.62,4.94,-1.98);roda.rotation.x=-.35;
  const pods=[];for(const s of[-1,1]){const k=mk("iateRabeta",o=>{o.tor("c",0,-.75,0,[[.1,-.15],[.12,.35],[.16,.7]],7,[.5,.52,.55],{sz:2.4});o.em(0,0,0,()=>{for(let i=0;i<8;i++){const t=i/8,u=(i+1)/8,r=q=>.15*Math.sin(Math.min(1,q*1.35+.12)*Math.PI*.82+.2),P=(q,a)=>[Math.cos(a)*r(q),-.85+Math.sin(a)*r(q),-.6+q*1.25];for(let j=0;j<7;j++){const a=j/7*DP,b=(j+1)/7*DP;o.q("c",P(t,b),P(t,a),P(u,a),P(u,b),[.55,.57,.6],7)}}})});k.position.set(s*2.87,0,6.9);const h=mk("iateHelice",o=>{for(const[z,d,n]of[[-.68,1,4],[-.52,-1,3]])for(let i=0;i<n;i++){const a=i/n*DP,c=Math.cos(a),q=Math.sin(a),r=(u,w,t)=>[c*u-q*w,q*u+c*w,z+t*d];o.q("c",r(.09,-.06,.05),r(.3,-.13,.07),r(.33,.08,-.06),r(.09,.05,-.05),[.78,.62,.32])}});raiz.remove(h);k.add(h);h.position.y=-.85;pods.push([k,h])}
  /* vidros */
  const mv=new T.ShaderMaterial({uniforms:Object.assign(T.UniformsUtils.clone(T.UniformsLib.fog),L,{uA:{value:.9}}),fog:true,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:"varying vec3 vN;varying vec3 vP;\n#include <fog_pars_vertex>\nvoid main(){vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}",
    fragmentShader:"uniform vec3 uAmb,uSol,uDir;uniform float uA,uN;varying vec3 vN;varying vec3 vP;\n#include <fog_pars_fragment>\nvoid main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);if(dot(n,v)<0.)n=-n;vec3 r=reflect(-v,n);float f=pow(1.-max(dot(n,v),0.),4.);vec3 c=mix(vec3(.02,.035,.05),uAmb*mix(vec3(.45,.6,.7),vec3(.9,1.05,1.2),clamp(r.y*.7+.4,0.,1.)),.22+.6*f);c+=uSol*pow(max(dot(r,uDir),0.),90.)*1.4;c+=vec3(1.,.72,.38)*uN*.34*step(.5,uA);gl_FragColor=vec4(min(c,vec3(1.)),mix(uA,min(1.,uA+.5),f));\n#include <fog_fragment>\n}"});D.push(mv);
  const vid=mk("iateVidros",o=>{const f=(A,B,y0,y1,t0,t1)=>O.malha(o,"c",44,1,(u,v)=>{const a=A(u),b=B(u),t=t0+(t1-t0)*v;return[a[0]+(b[0]-a[0])*t,y0+(y1-y0)*v,a[1]+(b[1]-a[1])*t]},O.BR);f(O.S0,O.S1,2.41,3.78,.36,.93);f(O.F0,O.F1,4.92,6.12,.34,.94);O.vidroPopa(o)},mv);vid.renderOrder=6;
  /* folhas de correr da popa e portas de madeira (um desenho só para todas) */
  const corre=[[2.32,1.58],[1.96,4.18]].map(([h,y],i)=>{const q=mk("iatePortaCorrer"+i,O.folhaC(h),mt),v=mk("iateVidroPorta"+i,O.folhaV(h),mv);v.renderOrder=6;q.position.set(0,y,PORTAS[i][2]);v.position.copy(q.position);return[q,v]});
  const pm=(()=>{const o=new Obra;O.folhaM(o);const g=junta(C,o,[.55,.62]),k=inst(C,g,mi,3,"iatePortas");raiz.add(k);D.push(g,k);return k})();
  /* as cabines ficam abaixo da linha d'água: de dentro, o barco é desenhado por último e zera a profundidade antes, para o mar não aparecer no piso */
  const limpa=mk("iateLimpa",o=>o.q("c",[0,1,0],[.001,1,0],[.001,1.001,0],[0,1.001,0],O.PT),mt);limpa.renderOrder=49;limpa.frustumCulled=false;limpa.onBeforeRender=r=>{r.state.buffers.depth.setMask(true);r.clearDepth()};for(const k of[sal,fly,cab[0],cab[1],pm,roda])k.renderOrder=50;
  /* telas: um só desenho dividido em três */
  const N=C.leve?512:1024,cv=document.createElement("canvas");cv.width=cv.height=N;const tt=new T.CanvasTexture(cv);tt.generateMipmaps=false;tt.minFilter=T.LinearFilter;const mm=new T.MeshBasicMaterial({map:tt,fog:false}),gm=new T.BufferGeometry;{const P=[],V=[],I=[],y=4.155;[[-1.5,-.52,0],[-.49,.49,1],[.52,1.5,2]].forEach(([a,b,i])=>{const n=P.length/3,z=q=>-2.42-(q-.76)/.40*.2+.012;P.push(a,y+.775,z(.775),b,y+.775,z(.775),b,y+1.145,z(1.145),a,y+1.145,z(1.145));const u=i%2*.5,v=i<2?.5:0;V.push(u,v,u+.5,v,u+.5,v+.5,u,v+.5);I.push(n,n+1,n+2,n,n+2,n+3)});gm.setAttribute("position",new T.Float32BufferAttribute(P,3));gm.setAttribute("uv",new T.Float32BufferAttribute(V,2));gm.setIndex(I)}const telas=new T.Mesh(gm,mm);telas.name="iateTelas";raiz.add(telas);D.push(gm,mm,tt);
  const dentro=(R,x,z,m)=>{for(const r of R)if(x>r[0]+m&&x<r[2]-m&&z>r[1]+m&&z<r[3]-m)return true;return false},cai=(r,x,z)=>x>r[0]&&x<r[2]&&z>r[1]&&z<r[3];
  const ab=new Float32Array(8),al=new Uint8Array(8),R3={x:0,z:0,n:"",y:0};let sujo=1,lado=1,qx=0,qz=0;
  const B={raiz,mt,fora:()=>fora.visible,visto:()=>raiz.visible&&telas.visible,canvas:cv,tt,mm,plat,bote(v){MOV.plat=v?[[-1.75,9.6,1.75,11.3]]:[]},platY:0,nivel:"sal",portas:al,
    /* um passo: testa o ponto, com escadas pela altura do pé; devolve se cabe ali */
    cabe(p,x,z){const n=p.n,nl=Math.abs(this.py(n)-p.y);for(const q of ESC){if(q[0]!==n&&q[1]!==n)continue;const a=Math.min(q[4],q[5]),b=Math.max(q[4],q[5]);if(z<=a||z>=b||x<=q[2]-.12||x>=q[3]+.12)continue;const t=(z-q[4])/(q[5]-q[4]),h=this.py(q[0])+(this.py(q[1])-this.py(q[0]))*t;if(Math.abs(h-p.y)>.42)return false;if(x>q[2]+.13&&x<q[3]-.13){R3.x=x;R3.z=z;R3.y=h;R3.n=t>.5?q[1]:q[0];return true}if(nl>.42)return false}
      for(const q of ESC){if(q[0]!==n&&q[1]!==n)continue;const o=q[0]===n?q[1]:q[0];if(Math.abs(this.py(o)-p.y)<.42&&this.vale(o,x,z)&&Math.abs(this.py(n)-p.y)>.42){R3.x=x;R3.z=z;R3.n=o;R3.y=this.py(o);return true}}
      if(Math.abs(this.py(n)-p.y)<.6&&this.vale(n,x,z)){R3.x=x;R3.z=z;R3.n=n;R3.y=this.py(n);return true}return false},
    vale(n,x,z){if(!dentro(ANDA[n],x,z,.06))return false;for(const r of MOV[n])if(x>r[0]-.16&&x<r[2]+.16&&z>r[1]-.16&&z<r[3]+.16)return false;for(let i=0;i<8;i++){const P=PORTAS[i];if(P[0]===n&&ab[i]<.55&&cai(P[5],x,z)&&!cai(P[5],qx,qz)){if(!al[i]){al[i]=1;if(this.somPorta)this.somPorta(i,1)}return false}}return true},
    passo(p,a,b){qx=p.x;qz=p.z;if(this.cabe(p,a,b)||this.cabe(p,a,p.z)||this.cabe(p,p.x,b)){p.x=R3.x;p.z=R3.z;p.n=R3.n;p.y=R3.y}if(p.n==="cab")lado=p.x<0?-1:1;return p},
    /* porta ao alcance da mão; devolve o índice ou -1 */
    porta(p){let m=1.35,k=-1;for(let i=0;i<8;i++){const P=PORTAS[i];if(P[0]!==p.n)continue;const r=P[5],d=Math.hypot(p.x-(r[0]+r[2])/2,p.z-(r[1]+r[3])/2);if(d<m){m=d;k=i}}return k},
    nomePorta:i=>PORTAS[i][6],abre(i,v){if(al[i]===v)return;al[i]=v;if(this.somPorta)this.somPorta(i,v)},
    bits(){let b=0;for(let i=0;i<8;i++)b|=al[i]<<i;return b},
    anda(dt){let m=0;for(let i=0;i<8;i++){const d=al[i]-ab[i];if(d){ab[i]+=cl(d,-dt*(i<2?1.05:1.7),dt*(i<2?1.05:1.7));m=1}}if(m||sujo){sujo=0;for(let i=0;i<2;i++){const x=su(0,1,ab[i])*1.36;corre[i][0].position.x=corre[i][1].position.x=x}const o=lado>0?2:5,A=pm.instanceMatrix.array;for(let k=0;k<3;k++){const P=PORTAS[o+k],t=su(0,1,ab[o+k]);poe(A,k,P[1],PISO.cab,P[2],P[3]+(P[4]-P[3])*t,1,1,1)}pm.instanceMatrix.needsUpdate=true}},
    py(n){return n==="plat"?.5+this.platY:PISO[n]},
    leme:{x:-.62,y:4.15+1.5,z:-1.12},
    /* o que se desenha: o convés onde se está mais o vizinho visto pela escada; no casco, o costado sai para as vigias mostrarem o mar */
    ve(onde,sub,perto,p){const a=LI.uAmb.value,s=LI.uSol.value,e=L.uAmb.value,f=L.uSol.value;a.setRGB(.52+e.r*.62,.49+e.g*.60,.44+e.b*.60);s.setRGB(f.r*.12,f.g*.12,f.b*.12);
      const x=p?p.x:0,z=p?p.z:0,d=!sub,c=onde==="cab",es=onde==="esc",bx=c||es&&p&&p.y<1.5,ca=onde==="fora"&&p&&p.n==="sal"&&z>5&&z<9;const l=x<0?-1:1;if(l!==lado){lado=l;sujo=1}
      casco.visible=!bx;fora.visible=d&&!c;plat.visible=!bx&&(d||perto);vid.visible=d&&!c;sal.visible=d&&(onde==="sal"||es||ca||c&&z<1||onde==="fly"&&x>.3&&z>-.6);
      fly.visible=d&&(onde==="fly"||onde==="leme"||es&&x>0&&z>.5&&z<4||onde==="sal"&&x>-1&&z>-2&&z<1.4||onde==="fora"&&p&&p.n==="fly");roda.visible=telas.visible=d&&(onde==="fly"||onde==="leme"||fly.visible&&onde==="fora");
      for(let i=0;i<2;i++)cab[i].visible=d&&(i?x>0:x<0)&&(c||es&&z<0||onde==="sal"&&z<.2&&Math.abs(x)>.6);pm.visible=cab[0].visible||cab[1].visible;limpa.visible=pm.visible&&(c||es||onde==="sal");corre[0][0].visible=corre[0][1].visible=d&&!c;corre[1][0].visible=corre[1][1].visible=d&&!c&&onde!=="sal";
      mv.uniforms.uA.value=onde==="leme"||onde==="fly"||p&&p.n==="fly"&&onde==="fora"?.10:onde==="sal"||es?.16:ca?.5:.9;for(const q of pods)q[0].visible=sub||perto&&!c},
    gira(ang,rot){pods.forEach((p,i)=>{p[0].rotation.y=ang[i];p[1].rotation.z+=rot[i]});roda.rotation.z=ang[2]||0},
    moveP(){plat.position.y=this.platY},
    dispose(){for(const q of D)q.dispose();if(raiz.parent)raiz.parent.remove(raiz)}};B.ve("fora",false,true);B.anda(0);return B}

/* física: planeio de Savitsky (equilíbrio de sustentação e trim), onda de proa, rabetas direcionais e posicionamento dinâmico. Cada quadro é dividido em passos iguais de até 1/60 s que somam o tempo exato do quadro: nunca sobra resto, que virava tranco na imagem. */
export const FIX=1/60;
const MS=36e3,RO=1025,BE=3.8,LCG=7.2,PEF=2*735e3*.80,G=9.81;
export function planeio(u,r){const Cv=Math.max(.3,u/Math.sqrt(G*BE));let a=.4,b=4.6;for(let i=0;i<18;i++){const l=(a+b)/2,p=BE*l*(.75-1/(5.21*Cv*Cv/(l*l)+2.39));p<LCG?a=l:b=l}const l=(a+b)/2,q=.5*RO*u*u*BE*BE,cL=MS*G/Math.max(1,q),t=Math.pow(cL/(.012*Math.sqrt(l)+.0055*Math.pow(l,2.5)/(Cv*Cv)),1/1.1),tr=Math.min(8,t),Cf=.0019+.0003;r.l=l;r.t=tr;r.R=MS*G*Math.tan(tr*Math.PI/180)+q*l*Cf/Math.cos(tr*Math.PI/180)+.5*1.2*u*u*28*.7;return r}
export function fisica(M,x,z,psi){
  const s={x,z,psi,u:0,v:0,r:0,y:0,vy:0,pit:0,rol:0,ma:0,leme:0,joy:0,dp:0,dx:x,dz:z,dpsi:psi,ap:0,apsi:psi,alvo:null,pa:[0,0,0],rpm:[0,0],kt:0,prof:9,enc:0,ligado:0,comb:3600,t:0,ac:0,jx:0,jz:0,jr:0,jl:0,trim:0,fuga:0},q={l:0,t:0,R:0};
  const dif=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  function passo(h){const Q=h/FIX;s.t+=h;const c=Math.cos(s.psi),e=Math.sin(s.psi),fx=e,fz=-c,rx=c,rz=e;/* frente e boreste */
    const w=M.estado(s.x,s.z,.6,s.t),cu=w.cx*fx+w.cz*fz,cv=w.cx*rx+w.cz*rz;let ma=s.ma,le=s.leme,X=0,Y=0,N=0;const u=s.u-cu,v=s.v-cv,ab=Math.abs(u);
    /* alavanca de manobra: solta, o barco para e fica onde está */if(s.joy){if(s.jx||s.jz||s.jr)s.dp=0;else if(!s.dp&&Math.hypot(s.u,s.v)<.35&&Math.abs(s.r)<.03){s.dp=1;s.dx=s.x;s.dz=s.z;s.dpsi=s.psi}}
    if(s.dp||s.amar){const dx=s.dx-s.x,dz=s.dz-s.z,a=cl((dx*fx+dz*fz)*.22-s.u*.9,-1,1),b=cl((dx*rx+dz*rz)*.22-s.v*.9,-1,1);X=a*46e3-cu*900;Y=b*34e3-cl(cv*(2.2e4+5.5e3*ab)+Math.sign(cv)*cv*cv*9e3,-15e4,15e4);N=cl(dif(s.dpsi,s.psi)*2.2-s.r*4,-1,1)*2.4e5;s.pa[0]+=(cl(b*.6,-.5,.5)-s.pa[0])*.05*Q;s.pa[1]=-s.pa[0];ma=Math.max(Math.abs(a),Math.abs(b))*.3}
    else if(s.joy){/* de lado até 2,5 nós, para a frente 5, para trás 4; segura a proa enquanto não se gira */const al=1-cl((ab-4.5)/3,0,1);X=cl((s.jz*(s.jz<0?2.1:2.6)-s.u)*5e4,-46e3,46e3);Y=(s.jx*44e3+cl((s.jx*1.3-s.v)*4e4,-3e4,3e4))*al;if(s.jr){N=s.jr*3.4e5;s.dpsi=s.psi+s.r*.5}else N=cl(dif(s.dpsi,s.psi)*2.2-s.r*4,-1,1)*2.4e5;s.pa[0]+=(s.jx*.5-s.pa[0])*.08*Q;s.pa[1]=-s.pa[0];ma=Math.max(Math.abs(s.jx),Math.abs(s.jz))*.35}
    else{if(s.alvo){const dx=s.alvo[0]-s.x,dz=s.alvo[1]-s.z,d=Math.hypot(dx,dz);s.apsi=Math.atan2(dx,-dz);s.falta=d;const m=cl((d-25)/260,0,1);ma=Math.min(ma||.8,.12+.8*m);if(d<22){s.alvo=null;s.ap=0;s.ma=0;s.dp=1;s.dx=s.x;s.dz=s.z;s.dpsi=s.psi;s.chegou=1}}
      if(s.ap||s.alvo)le=cl(dif(s.apsi,s.psi)*2.4-s.r*2.6,-1,1);const lim=.5-.36*su(5,20,ab),an=le*lim;s.pa[0]+=(an-s.pa[0])*.08*Q;s.pa[1]=s.pa[0];
      const T=ma>=0?Math.min(92e3,PEF/Math.max(4,ab))*Math.pow(ma,1.25):-34e3*Math.pow(-ma,1.2);X=T*Math.cos(s.pa[0]);Y=T*Math.sin(s.pa[0])*-.35+u*ab*s.pa[0]*-160;N=T*Math.sin(s.pa[0])*6.2+u*ab*s.pa[0]*1250}
    s.pa[2]=-le*4;
    /* resistência: deslocamento, corcova e planeio */
    const Cv=ab/Math.sqrt(G*BE),p=su(1.15,1.95,Cv);let R=170*ab*ab+15e3*Math.exp(-Math.pow((ab-8)/2.4,2));if(ab>5){planeio(ab,q);R=R*(1-p)+q.R*p}else q.t=0;X-=Math.sign(u)*R;
    const tr=(ab>5?q.t*p+(1-p)*su(3,7.5,ab)*5.2:0);s.trim+=(tr-s.trim)*.02*Q;
    Y-=v*(2.2e4+5.5e3*ab)+Math.sign(v)*v*v*9e3;N-=s.r*(5.6e5+7.5e4*ab);
    const pr=M.fundo(s.x+fx*8,s.z+fz*8),pp=M.fundo(s.x-fx*8,s.z-fz*8),pm=Math.min(pr,pp,M.fundo(s.x,s.z));s.prof=pm;s.enc=pm<1.35;/* fundo raso: só segura o movimento para o lado raso; dar ré ou virar para o fundo sempre solta o barco */
    if(s.enc){const k=cl((1.35-pm)*1.5,0,3),g=9,gx=M.fundo(s.x+g,s.z)-M.fundo(s.x-g,s.z),gz=M.fundo(s.x,s.z+g)-M.fundo(s.x,s.z-g),m=Math.hypot(gx,gz)||1,ux=gx/m,uz=gz/m,vg=(fx*s.u+rx*s.v)*ux+(fz*s.u+rz*s.v)*uz,dv=(vg<0?-vg*Math.min(1,k*2.6*h):0)+(vg<.5?.22*k*h:0);s.u+=dv*(ux*fx+uz*fz);s.v+=dv*(ux*rx+uz*rz);N-=s.r*1.2e5*k;X-=s.u*1.5e3*k}
    s.u+=(X/(MS*1.06)+s.v*s.r)*h;s.v+=(Y/(MS*1.5)-s.u*s.r*.65)*h;s.r+=N/(MS*30)*h;s.psi+=s.r*h;
    s.x+=(fx*s.u+rx*s.v)*h;s.z+=(fz*s.u+rz*s.v)*h;/* píer: empurra para fora pelo lado mais perto e deixa deslizar; nunca prende */
    if(s.bate){const b=s.bate();if(b){const l=Math.hypot(b.x,b.z)||1,nx=b.x/l,nz=b.z/l;s.x+=b.x;s.z+=b.z;const vn=(fx*s.u+rx*s.v)*nx+(fz*s.u+rz*s.v)*nz;if(vn<0){const d=-vn*1.12;s.u+=d*(nx*fx+nz*fz);s.v+=d*(nx*rx+nz*rz);const bx=b.px-s.x,bz=b.pz-s.z;s.r+=(bx*nz-bz*nx)*d*.012;s.r=cl(s.r,-.25,.25)}}}
    /* balanço: média das ondas sob os cascos, mais o trim e a inclinação na curva */
    const F=M.forca(s.x,s.z),a=M.onda(s.x+fx*7,s.z+fz*7,F),b=M.onda(s.x-fx*7,s.z-fz*7,F),d=M.onda(s.x+rx*2.9,s.z+rz*2.9,F),i=M.onda(s.x-rx*2.9,s.z-rz*2.9,F),sv=.48*p*cl(s.trim/3,0,1),al=(a+b+d+i)/4+sv,ma1=1-.45*p;
    s.vy+=((al-s.y)*16-s.vy*6.2)*h;s.y+=s.vy*h;s.pit+=((a-b)/14*ma1+s.trim*Math.PI/180-s.pit)*.05*Q;s.rol+=((i-d)/5.8*ma1+cl(s.r*s.u*.028,-.14,.14)-s.rol)*.06*Q;/* positivo = boreste para baixo */
    s.kt=Math.hypot(s.u,s.v)*1.94384;for(let j=0;j<2;j++)s.rpm[j]+=(600+Math.abs(ma)*1850-s.rpm[j])*.03*Q;s.comb=Math.max(0,s.comb-(4+Math.pow(Math.abs(ma),2.2)*380)/3600*h);s.manete=ma}
  s.anda=dt=>{dt=Math.min(dt,.12);if(dt<1e-4)return;const n=Math.ceil(dt/FIX-.01);for(let i=0;i<n;i++)passo(dt/n)};
  return s}
