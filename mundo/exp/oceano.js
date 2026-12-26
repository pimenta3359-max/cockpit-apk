/* Oceano e fundo do mar, para qualquer região: ondas iguais na CPU e na placa, correntes, fundo por tipo de costa e carta náutica.
   Metros; x leste, y para cima (0 = nível do mar), z sul. Nada aqui cria objeto dentro dos cálculos de cada quadro. */
export const ONDAS=4;
const LAM=[41,23,12.4,6.7],AMP=[.24,.15,.085,.045],DIR=[0,.62,-.5,1.35],AF=.55,DP=Math.PI*2;
/* tipos de costa: pl = largura do platô raso, hp = fundo na borda dele, pw = largura do paredão, hw = fundo ao pé dele, ra = rampa depois, mx = fundo máximo, ru = rugosidade */
export const BIOMA={
  bluewater_volcanic_dropoff:{pl:62,hp:6,pw:26,hw:44,ra:.22,mx:120,ru:1.5,co:1,sol:[.60,.56,.47]},
  volcanic_reef_current:{pl:70,hp:7,pw:46,hw:34,ra:.16,mx:90,ru:1.6,co:.95,sol:[.62,.57,.46]},
  channel_dropoff_and_wreck:{pl:24,hp:4,pw:84,hw:31,ra:.13,mx:80,ru:.7,co:.55,sol:[.40,.38,.35]},
  current_swept_reef:{pl:76,hp:6,pw:70,hw:26,ra:.09,mx:70,ru:1.7,co:1,sol:[.74,.68,.54]},
  coral_triangle_reef:{pl:80,hp:5,pw:58,hw:28,ra:.08,mx:70,ru:1.9,co:1.25,sol:[.80,.75,.62]}};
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
  *carta(n,lado){const c=document.createElement("canvas");c.width=c.height=n;const x=c.getContext("2d"),m=x.createImageData(n,n),H=new Float32Array(n*n),p=lado/n;for(let j=0;j<n;j++){for(let i=0;i<n;i++)H[j*n+i]=this.costa((i-n/2+.5)*p,(j-n/2+.5)*p)>0?-1:this.fundo((i-n/2+.5)*p,(j-n/2+.5)*p);if(!(j&3))yield}
    const F=[[0,[214,196,128]],[5,[108,164,196]],[15,[146,190,212]],[30,[180,212,226]],[50,[206,228,236]],[1e9,[226,240,244]]],f=h=>{if(h<0)return 0;for(let k=1;k<6;k++)if(h<F[k][0])return k;return 5};
    for(let j=0;j<n;j++){for(let i=0;i<n;i++){const o=j*n+i,k=f(H[o]);let q=F[k][1];const d=i<n-1?f(H[o+1]):k,b=j<n-1?f(H[o+n]):k;if(d!==k||b!==k)q=k===0||d===0||b===0?[40,44,48]:[70,110,140];m.data[o*4]=q[0];m.data[o*4+1]=q[1];m.data[o*4+2]=q[2];m.data[o*4+3]=255}if(!(j&7))yield}
    x.putImageData(m,0,0);this.ca={c:c,lado:lado,H:H,n:n};return this.ca}
}

/* a água de perto: anel que acompanha a câmera, com as mesmas ondas da CPU e a mesma cor do mar do jogo (C.mar) */
export function agua(C,M){
  const T=C.T,an=C.leve?56:72,R=[0];{let r=1.6;while(r<760){R.push(r);r=r*1.115+1.25}}
  const nr=R.length,N=1+(nr-1)*an,P=new Float32Array(N*3),D=new Float32Array(N),I=[];for(let j=1;j<nr;j++)for(let i=0;i<an;i++){const o=(1+(j-1)*an+i)*3,a=(i+(j&1)*.5)/an*DP;P[o]=Math.cos(a)*R[j];P[o+2]=Math.sin(a)*R[j]}
  for(let i=0;i<an;i++){I.push(0,1+(i+1)%an,1+i);for(let j=1;j<nr-1;j++){const a=1+(j-1)*an+i,b=1+(j-1)*an+(i+1)%an,c=a+an,d=b+an;I.push(a,b,d,a,d,c)}}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(P,3));const aD=new T.BufferAttribute(D,1);aD.setUsage(35048);g.setAttribute("aD",aD);g.setIndex(I);
  const u=Object.assign(T.UniformsUtils.clone(T.UniformsLib.fog),C.mar.uni,{uO:{value:new T.Vector2},uA:{value:M.A},uF:{value:M.F},uDi:{value:M.D},uK:{value:new Float32Array(M.K)},uE:{value:new Float32Array(48)}}),
  VS="#define WAVE_COUNT 4\nattribute float aD;uniform vec2 uO;uniform float uA[WAVE_COUNT];uniform float uF[WAVE_COUNT];uniform float uK[WAVE_COUNT];uniform float uDi[8];varying vec3 vWP;varying float vD;varying float vY;varying vec2 vL;\n#include <fog_pars_vertex>\nvoid main(){vec2 p=position.xz+uO;float r=length(position.xz),k=clamp((-aD-2.)/70.,.12,1.);k=k*k*(3.-2.*k);float l=1.-smoothstep(260.,620.,r);vec3 q=vec3(position.x,0.,position.z);for(int i=0;i<WAVE_COUNT;i++){vec2 d=vec2(uDi[i*2],uDi[i*2+1]);float f=uK[i]*dot(d,p)-uF[i],a=uA[i]*k*l;q.xz+=d*cos(f)*a*.55;q.y+=sin(f)*a;}vY=q.y;q.y-=(1.-l)*.85+clamp(aD,0.,24.)*.3;vD=aD;vL=p;vec4 wp=modelMatrix*vec4(q,1.);vWP=wp.xyz;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}",
  FS="varying vec3 vWP;varying float vD;varying float vY;varying vec2 vL;uniform vec4 uE[12];\n"+C.mar.glsl+"#include <fog_pars_fragment>\nvoid main(){float ag=max(0.,-vD);vec3 c=mar9(vec3(0.),vec3(0.),1.,ag,clamp(1.-ag/70.,0.,.85));float ra=exp(-ag/34.)*.62;c=mix(c,c*vec3(.55,1.05,.95)+vec3(.05,.27,.25)*uMarO.w,ra);c*=1.+vY*.34;float es=0.;"+
  /* esteira do barco: pontos já percorridos, com a idade em w */
  "for(int i=0;i<12;i++){vec4 e=uE[i];vec2 d=vL-e.xy;float w=e.z*(1.+e.w*.9);es+=exp(-dot(d,d)/(w*w))*max(0.,1.-e.w/9.);}\nes=clamp(es,0.,1.);float n=texture2D(uMarT,vWP.xz/90.).b*.6+texture2D(uMarT,vWP.zx/31.).b*.6;c=mix(c,vec3(.86,.92,.94)*(.05+.95*uMarO.w),es*smoothstep(.45,.85,n+es*.28)*.85);gl_FragColor=vec4(c,1.);\n#include <fog_fragment>\n}";
  const m=new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,fog:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),k=new T.Mesh(g,m);k.name="expMar";k.frustumCulled=false;k.renderOrder=-2;let ux=1e9,uz=1e9;
  return{malha:k,u:u,segue(x,z){const X=Math.round(x/6)*6,Z=Math.round(z/6)*6;if(X===ux&&Z===uz)return;ux=X;uz=Z;k.position.set(X,0,Z);u.uO.value.set(X,Z);for(let i=0;i<N;i++)D[i]=M.costa(P[i*3]+X,P[i*3+2]+Z);aD.needsUpdate=true},dispose(){g.dispose();m.dispose()}}
}
