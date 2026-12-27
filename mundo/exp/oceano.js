/* Oceano e fundo do mar, para qualquer região: ondas iguais na CPU e na placa, correntes, fundo por tipo de costa e carta náutica.
   Metros; x leste, y para cima (0 = nível do mar), z sul. Nada aqui cria objeto dentro dos cálculos de cada quadro. */
export const ONDAS=4;
const LAM=[41,23,12.4,6.7],AMP=[.24,.15,.085,.045],DIR=[0,.62,-.5,1.35],AF=.55,DP=Math.PI*2;
/* tipos de costa: pl = largura do platô raso, hp = fundo na borda dele, pw = largura do paredão, hw = fundo ao pé dele, ra = rampa depois, mx = fundo máximo, ru = rugosidade */
export const BIOMA={
  bluewater_volcanic_dropoff:{pl:62,hp:6,pw:26,hw:44,ra:.22,mx:120,ru:1.5,co:1,sol:[.60,.56,.47]},
  volcanic_reef_current:{pl:70,hp:7,pw:42,hw:50,ra:.16,mx:90,ru:1.6,co:.95,sol:[.62,.57,.46]},
  channel_dropoff_and_wreck:{pl:24,hp:4,pw:84,hw:31,ra:.13,mx:80,ru:.7,co:.55,sol:[.40,.38,.35]},
  channel_dropoff:{pl:24,hp:4,pw:62,hw:50,ra:.13,mx:90,ru:.9,co:.7,sol:[.46,.43,.38]},
  current_swept_reef:{pl:76,hp:6,pw:50,hw:46,ra:.09,mx:70,ru:1.7,co:1,sol:[.74,.68,.54]},
  coral_triangle_reef:{pl:80,hp:5,pw:46,hw:47,ra:.08,mx:70,ru:1.9,co:1.25,sol:[.80,.75,.62]}};
const cl=(v,a,b)=>v<a?a:v>b?b:v,su=t=>t*t*(3-2*t);
export function ruido(x,z,s){const X=Math.floor(x),Z=Math.floor(z),u=su(x-X),v=su(z-Z),h=(a,b)=>{let n=Math.imul(a,374761393)+Math.imul(b,668265263)+Math.imul(s,1274126177)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967295};return(h(X,Z)*(1-u)+h(X+1,Z)*u)*(1-v)+(h(X,Z+1)*(1-u)+h(X+1,Z+1)*u)*v}

export class Mar{
  /* gr: Int8Array com 256×256 células de 40 m (passo de 8 m) e 160×160 de 4 m (passo de 1 m) em volta do porto */
  constructor(gr,g,bioma,corr,semente){this.a=gr.subarray(0,65536);this.b=gr.subarray(65536);this.gx=g[0];this.gz=g[1];this.B=BIOMA[bioma]||BIOMA.coral_triangle_reef;this.c=corr;this.s=semente;this.F=new Float32Array(4);this.K=LAM.map(l=>DP/l);this.W=this.K.map(k=>Math.sqrt(9.81*k));this.D=new Float32Array(8);this.A=new Float32Array(4);this.r={y:0,nx:0,nz:0,cx:0,cz:0};this.fora=null;this.poco=null;this.vento(0,8)}
  vento(rumo,nos){const a=rumo*Math.PI/180+Math.PI,f=cl(.35+nos/13,.35,1.9);if(this.v0===undefined)this.v0=f;this.v0=f;for(let i=0;i<4;i++){const t=a+DIR[i];this.D[i*2]=Math.sin(t);this.D[i*2+1]=-Math.cos(t);this.A[i]=AMP[i]*f}}
  tempo(t){this.t=t;for(let i=0;i<4;i++)this.F[i]=(this.W[i]*t)%DP}
  /* distância até a costa: positiva em terra, negativa no mar */
  costa(x,z){let q=(x-this.gx)/4+79.5,r=(z-this.gz)/4+79.5;
    if(q>1&&r>1&&q<157&&r<157){const i=q|0,j=r|0,u=q-i,v=r-j,o=j*160+i,b=this.b,h=(b[o]*(1-u)+b[o+1]*u)*(1-v)+(b[o+160]*(1-u)+b[o+161]*u)*v;if(h>-120&&h<120)return h}
    q=cl(x/40+127.5,0,254.99);r=cl(z/40+127.5,0,254.99);const i=q|0,j=r|0,u=q-i,v=r-j,o=j*256+i,a=this.a;return((a[o]*(1-u)+a[o+1]*u)*(1-v)+(a[o+256]*(1-u)+a[o+257]*u)*v)*8}
  forca(x,z){return su(cl((-this.costa(x,z)-2)/70,.12,1))}
  /* superfície: altura e inclinação das quatro ondas de Gerstner (a posição é desfeita em três voltas) */
  onda(x,z,k){let a=x,b=z;const D=this.D,A=this.A,K=this.K,F=this.F;for(let n=0;n<3;n++){let p=0,q=0;for(let i=0;i<4;i++){const c=Math.cos(K[i]*(D[i*2]*a+D[i*2+1]*b)-F[i])*A[i]*AF*k;p+=D[i*2]*c;q+=D[i*2+1]*c}a=x-p;b=z-q}
    let y=0,nx=0,nz=0;for(let i=0;i<4;i++){const f=K[i]*(D[i*2]*a+D[i*2+1]*b)-F[i],s=Math.sin(f),c=Math.cos(f)*K[i]*A[i]*k;y+=s*A[i]*k;nx-=D[i*2]*c;nz-=D[i*2+1]*c}const r=this.r;r.y=y;r.nx=nx;r.nz=nz;return y}
  /* estado do mar num ponto: superfície e corrente (m/s), que perde força no fundo e ganha redemoinhos perto da costa */
  estado(x,z,prof,t){const r=this.r;this.onda(x,z,this.forca(x,z));const f=.5144*this.c.kt*Math.exp(-prof/55),a=this.c.rumo*Math.PI/180,d=cl(-this.costa(x,z),0,400),e=.55*Math.exp(-d/90)*f,q=t*.02,h=3,n=(p,s)=>ruido((x+p)/46+q,(z+s)/46,this.s);
    r.cx=Math.sin(a)*f*cl(d/40,.1,1)+(n(0,h)-n(0,-h))*e*8;r.cz=-Math.cos(a)*f*cl(d/40,.1,1)-(n(h,0)-n(-h,0))*e*8;return r}
  /* fundo (m, positivo para baixo) */
  fundo(x,z){const B=this.B,d=-this.costa(x,z);if(d<=0)return Math.max(-2.2,d*.12);const m=ruido(x/38,z/38,this.s)*2-1,n=ruido(x/11,z/11,this.s+7)*2-1,o=ruido(x/3.6,z/3.6,this.s+13)*2-1,e=d+m*14;let h;
    if(e<B.pl)h=B.hp*Math.pow(cl(e/B.pl,0,1),.72);else if(e<B.pl+B.pw)h=B.hp+(B.hw-B.hp)*su((e-B.pl)/B.pw);else h=Math.min(B.mx,B.hw+(e-B.pl-B.pw)*B.ra);
    h-=B.ru*(n*.9+o*.32)*cl(h/4,0,1)+m*1.4*cl(h/8,0,1);if(this.poco)h=this.poco(x,z,h);return Math.max(d>4?.35:-.3,h)}
  recife(x,z){const d=-this.costa(x,z);const B=this.B;return cl(d/14,0,1)*cl((B.pl+B.pw*1.15-d)/30,0,1)*B.co}
  /* carta náutica: faixas de fundo (5/15/30/50 m), costa e perigos, montada em fatias num desenho à parte; vale para qualquer região */
  *carta(n,lado,X=0,Z=0){const c=document.createElement("canvas");c.width=c.height=n;const x=c.getContext("2d"),m=x.createImageData(n,n),H=new Float32Array(n*n),p=lado/n;for(let j=0;j<n;j++){for(let i=0;i<n;i++)H[j*n+i]=this.costa(X+(i-n/2+.5)*p,Z+(j-n/2+.5)*p)>0?-1:this.fundo(X+(i-n/2+.5)*p,Z+(j-n/2+.5)*p);if(!(j&3))yield}
    const F=[[0,[214,196,128]],[5,[108,164,196]],[15,[146,190,212]],[30,[180,212,226]],[50,[206,228,236]],[1e9,[226,240,244]]],f=h=>{if(h<0)return 0;for(let k=1;k<6;k++)if(h<F[k][0])return k;return 5};
    for(let j=0;j<n;j++){for(let i=0;i<n;i++){const o=j*n+i,k=f(H[o]);let q=F[k][1];const d=i<n-1?f(H[o+1]):k,b=j<n-1?f(H[o+n]):k;if(d!==k||b!==k)q=k===0||d===0||b===0?[40,44,48]:[70,110,140];m.data[o*4]=q[0];m.data[o*4+1]=q[1];m.data[o*4+2]=q[2];m.data[o*4+3]=255}if(!(j&7))yield}
    x.putImageData(m,0,0);const r={c:c,lado:lado,x:X,z:Z,n:n};if(!X&&!Z&&lado>9e3)this.ca=r;return r}
}

/* a água de perto: malha que acompanha a câmera sem saltos, com as mesmas ondas da CPU. Cada ponto da tela calcula a própria inclinação,
   o reflexo do céu, o fundo visto através da água rasa, a espuma e o brilho do sol; ao longe passa para a cor do mar do jogo (C.mar). */
export function agua(C,M){
  const T=C.T,an=C.leve?80:104,R=[0];{let r=.9;while(r<760){R.push(r);r=r*1.085+.42}}
  const nr=R.length,N=1+(nr-1)*an,P=new Float32Array(N*3),D=new Float32Array(N),I=[];for(let j=1;j<nr;j++)for(let i=0;i<an;i++){const o=(1+(j-1)*an+i)*3,a=(i+(j&1)*.5)/an*DP;P[o]=Math.cos(a)*R[j];P[o+2]=Math.sin(a)*R[j]}
  for(let i=0;i<an;i++){I.push(0,1+(i+1)%an,1+i);for(let j=1;j<nr-1;j++){const a=1+(j-1)*an+i,b=1+(j-1)*an+(i+1)%an,c=a+an,d=b+an;I.push(a,b,d,a,d,c)}}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(P,3));const aD=new T.BufferAttribute(D,1);aD.setUsage(35048);g.setAttribute("aD",aD);g.setIndex(I);
  /* mapa do fundo em volta do barco: profundidade e distância da costa, presos ao mundo; é refeito aos poucos quando o barco anda */
  const NF=128,PF=7.5,LF=NF*PF,FD=new Uint8Array(NF*NF*4),FN=new Uint8Array(NF*NF*4),tf=new T.DataTexture(FD,NF,NF,T.RGBAFormat);tf.magFilter=tf.minFilter=T.LinearFilter;tf.generateMipmaps=false;let fx=1e9,fz=1e9,nx=0,nz=0,fj=-1;
  const linha=(B,X,Z,j)=>{for(let i=0;i<NF;i++){const x=X+(i-NF/2+.5)*PF,z=Z+(j-NF/2+.5)*PF,o=(j*NF+i)*4,c=M.costa(x,z);B[o]=Math.sqrt(cl(M.fundo(x,z),0,30)/30)*255;B[o+1]=cl(20-c,0,127)*2;B[o+2]=0;B[o+3]=255}};
  const u=Object.assign(T.UniformsUtils.clone(T.UniformsLib.fog),C.mar.uni,{uO:{value:new T.Vector2},uA:{value:M.A},uF:{value:M.F},uDi:{value:M.D},uK:{value:new Float32Array(M.K)},uE:{value:new Float32Array(48)},uPf:{value:tf},uPo:{value:new T.Vector2},uSo:{value:new T.Color(M.B.sol[0],M.B.sol[1],M.B.sol[2])},uCo:{value:M.B.co},uTm:{value:0},uB:{value:new T.Vector4(1e6,1e6,0,1)}}),
  VS="#define WAVE_COUNT 4\nattribute float aD;uniform vec2 uO;uniform float uA[WAVE_COUNT];uniform float uF[WAVE_COUNT];uniform float uK[WAVE_COUNT];uniform float uDi[8];varying vec3 vWP;varying float vD;varying float vY;varying float vK;varying vec2 vL;\n#include <fog_pars_vertex>\nvoid main(){vec2 p=position.xz+uO;float r=length(position.xz),k=clamp((-aD-2.)/70.,.12,1.);k=k*k*(3.-2.*k);float l=1.-smoothstep(260.,620.,r),pa=r*.09+.5;vec3 q=vec3(position.x,0.,position.z);for(int i=0;i<WAVE_COUNT;i++){vec2 d=vec2(uDi[i*2],uDi[i*2+1]);float f=uK[i]*dot(d,p)-uF[i],a=uA[i]*k*l*(1.-smoothstep(1.3,2.4,pa*uK[i]));q.xz+=d*cos(f)*a*.55;q.y+=sin(f)*a;}vY=q.y;vK=k;q.y-=(1.-l)*.85+clamp(aD,0.,24.)*.3;vD=aD;vL=p;vec4 wp=modelMatrix*vec4(q,1.);vWP=wp.xyz;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}",
  FS="#define WAVE_COUNT 4\nvarying vec3 vWP;varying float vD;varying float vY;varying float vK;varying vec2 vL;uniform vec4 uE[12];uniform float uA[WAVE_COUNT];uniform float uF[WAVE_COUNT];uniform float uK[WAVE_COUNT];uniform float uDi[8];uniform sampler2D uPf;uniform vec2 uPo;uniform vec3 uSo;uniform float uCo,uTm;uniform vec4 uB;\n"+C.mar.glsl+"#include <fog_pars_fragment>\n"+
  "void main(){vec3 D0=cameraPosition-vWP;float dF=length(D0),d=dF/3.28084;vec3 V=D0/dF;float lz=uMarO.w,lo=smoothstep(230.,520.,d);vec2 p=vL;vec3 c=vec3(0.);\n"+
  " vec2 fu=(p-uPo)/"+LF.toFixed(1)+"+.5;vec4 fd=texture2D(uPf,fu);float bo=max(abs(fu.x-.5),abs(fu.y-.5)),lg=smoothstep(.44,.495,bo),ag=mix(fd.g*127.5-20.,max(0.,-vD),lg),h=mix(fd.r*fd.r*30.,30.,lg);\n"+
  " vec2 vt=uMarV.xy;float lo2=smoothstep(15.,110.,d);float ve=uMarO.z;\n"+
  " vec4 s1=texture2D(uMarT,(p-vt*uTm*2.1)/27.),s2=texture2D(uMarT,(vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8)-vt*uTm*1.2)/9.7),s3=texture2D(uMarT,(vec2(p.x*.6+p.y*.8,p.y*.6-p.x*.8)+vt.yx*uTm*.55)/3.1);\n"+
  " vec4 s0=texture2D(uMarT,(p-vt*uTm*3.4)/118.);vec2 g=vec2(0.);for(int i=0;i<WAVE_COUNT;i++){vec2 w=vec2(uDi[i*2],uDi[i*2+1]);g+=w*cos(uK[i]*dot(w,p)-uF[i]+(s0.a-.5)*float(i+1)*1.5*lo2)*uA[i]*uK[i]*vK*mix(1.25,.35+1.3*s0.b,lo2);}g+=(s0.xy-.5)*.42*lo2*ve;\n"+
  " float ca=clamp(h/1.2,.25,1.);vec2 g2=vec2(s2.x*.8+s2.y*.6,s2.y*.8-s2.x*.6)-vec2(.7,.1),g3=vec2(s3.x*.6-s3.y*.8,s3.x*.8+s3.y*.6)-vec2(-.1,.7);g+=((s1.xy-.5)*.34*exp(-d/300.)+g2*.42*exp(-d/110.)+g3*.46*exp(-d/30.))*ve*ca;\n"+
  " float fo=0.,es=0.,ed=0.;for(int i=0;i<12;i++){vec4 e=uE[i];vec2 q=p-e.xy;float w=max(e.z*(1.+e.w*.9),.02),r=dot(q,q)/(w*w),i1=max(0.,1.-e.w/9.);es+=exp(-r)*i1;ed+=exp(-(sqrt(r)-1.35)*(sqrt(r)-1.35)*9.)*i1*.5;}\n"+
  " g*=1.-.45*clamp(es,0.,1.);\n"+
  " vec3 n=normalize(vec3(-g.x,1.,-g.y));float cv=max(dot(V,n),.0),ro=mix(5.,3.6,smoothstep(20.,240.,d)),f=.02+.98*pow(1.-cv,ro)*mix(1.,.72,smoothstep(20.,240.,d));vec3 R=reflect(-V,n);R.y=abs(R.y);\n"+
  " vec3 ceu=mix(uHor,uTop,pow(clamp(R.y*1.45,0.,1.),.5));float nv=texture2D(uMarT,R.xz/(R.y+.22)*.11+uTm*.0006).a;ceu=mix(ceu,vec3(.93,.95,.97)*(.06+.94*lz),smoothstep(.56,.86,nv)*.30*smoothstep(.05,.3,R.y));\n"+
  /* sombra e reflexo do casco */
  " vec2 qb=p-uB.xy+uSun.xz*-1.2;vec2 lb=vec2(qb.x*uB.w+qb.y*uB.z,-qb.x*uB.z+qb.y*uB.w);float sb=(1.-smoothstep(-.6,2.6,abs(lb.x)-3.7))*(1.-smoothstep(-.8,2.8,abs(lb.y)-9.6));\n"+
  " ceu=mix(ceu,vec3(.42,.45,.48)*(.06+.94*lz),sb*.55);\n"+
  /* corpo da água: fundo claro, coral e areia, absorção por cor */
  " vec3 cm=texture2D(uMarC,uMarG.xy+vWP.xz*uMarG.zw).rgb*1.2,W=mix(cm,vec3(.006,.125,.215),.45),Tq=vec3(.05,.50,.52);float iv=1.+.6/max(V.y,.22);vec3 Tr=exp(-vec3(.40,.082,.060)*h*iv),B=mix(W,Tq,exp(-h/6.5)*.85)*(vec3(1.)-Tr);\n"+
  " if(h<16.){vec2 b=p-V.xz/(V.y+.45)*h*.55-g*h*.6;float t1=texture2D(uMarT,b/41.).a,t2=texture2D(uMarT,b/7.3).b,cr=smoothstep(.50,.66,t1*.7+t2*.35)*uCo*smoothstep(.9,2.6,h);vec3 fb=mix(uSo*1.18,vec3(.20,.24,.17),clamp(cr,0.,.85))*(.80+.42*t2);\n"+
  "  float k1=abs(texture2D(uMarT,b/6.3+vec2(uTm*.031,uTm*.013)).b-.5),k2=abs(texture2D(uMarT,b.yx/5.1-vec2(uTm*.021,uTm*.027)).b-.5),cs=pow(clamp(1.-(k1+k2)*3.1,0.,1.),3.)*exp(-h*.16)*smoothstep(.1,.8,h);B+=fb*(.92+cs*1.15)*Tr;}\n"+
  " B*=lz*(1.-.5*sb);B+=Tq*lz*clamp(vY*.55+.10,0.,.45)*(.35+.65*pow(max(0.,dot(-V.xz,uSun.xz)),2.))*vK*.55;B*=.90+.22*(s1.b*.5+s2.b*.5)*2.*.5+.06;\n"+
  " c=mix(B,ceu,clamp(f,0.,.94));vec3 H=normalize(V+uSun);float nh=max(dot(n,H),0.),ex=mix(620.,110.,smoothstep(6.,170.,d)),gl=pow(nh,ex)*(ex*.012)*(.05+.95*pow(1.-max(dot(V,H),0.),5.))*2.6;c+=(vec3(1.)-exp(-uMarS.rgb*gl))*(vec3(.98)-c);\n"+
  /* espuma: praia, cristas com vento e esteira */
  " float ft=s2.b*.55+s3.b*.45,no=texture2D(uMarT,p/34.).a,x=ag+(no-.5)*7.+(s1.b-.5)*4.;if(ag<34.){float l=fract(x*.115+uTm*.085);fo=smoothstep(.45,.93,l)*(1.-smoothstep(.94,1.,l))*(1.-smoothstep(3.,17.,ag))*.62;fo=max(fo,(1.-smoothstep(-.6,2.6,x))*.72)*smoothstep(-5.,-1.,ag);}\n"+
  " fo=max(fo,smoothstep(.30,.62,vY*1.1+(s1.b-.5)*.9)*uMarV.z*.8*vK);es=clamp(es,0.,1.);fo=max(fo,max(es*.82,clamp(ed,0.,.7)));float rd=1.-min(1.,abs(s3.b-.5)*3.2+abs(s2.b-.5)*2.2),fm=smoothstep(1.06-fo,1.34-fo,ft*.62+rd*.42+.06)*step(.02,fo);fm=max(fm,fo*fo*.22);\n"+
  " c=mix(c,vec3(.90,.94,.95)*(.05+.95*lz)*(.82+.25*s3.b),clamp(fm,0.,1.)*.92);\n"+
  " if(lo>.002){float a2=max(0.,-vD);vec3 m=mar9(vec3(0.),vec3(0.),1.,1000.,0.);float ra=exp(-a2/34.)*.62;m=mix(m,m*vec3(.55,1.05,.95)+vec3(.05,.27,.25)*lz,ra);c=mix(c,m,lo);}\n"+
  " gl_FragColor=vec4(c,1.);\n#include <fog_fragment>\n}";
  const m=new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,fog:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),k=new T.Mesh(g,m);k.name="expMar";k.frustumCulled=false;k.renderOrder=-2;let ux=1e9,uz=1e9;
  return{malha:k,u:u,segue(x,z){k.position.set(x,0,z);u.uO.value.set(x,z);u.uTm.value=M.t%3600;
      if(Math.abs(x-ux)+Math.abs(z-uz)>2.5){ux=x;uz=z;for(let i=0;i<N;i++)D[i]=M.costa(P[i*3]+x,P[i*3+2]+z);aD.needsUpdate=true}
      if(fx>1e8||Math.abs(x-fx)>LF||Math.abs(z-fz)>LF){fj=-1;fx=Math.round(x/PF)*PF;fz=Math.round(z/PF)*PF;for(let j=0;j<NF;j++)linha(FD,fx,fz,j);u.uPo.value.set(fx,fz);tf.needsUpdate=true}
      else if(fj<0&&Math.max(Math.abs(x-fx),Math.abs(z-fz))>90){fj=0;nx=Math.round(x/PF)*PF;nz=Math.round(z/PF)*PF}
      if(fj>=0){for(let q=0;q<4&&fj<NF;q++)linha(FN,nx,nz,fj++);if(fj>=NF){FD.set(FN);fx=nx;fz=nz;u.uPo.value.set(fx,fz);tf.needsUpdate=true;fj=-1}}},
    dispose(){g.dispose();m.dispose();tf.dispose()}}
}
