/* Wolf's Fang, carregado sob demanda: construtor de malhas em metros, com a luz assada em cada ponto
   (nenhuma luz dinâmica dentro das cabanas) e os funcionários em uma malha só cada um. */
const H=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const cor=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
export const mist=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
export function sorte(s){let v=s|0||1;return()=>(v=v*16807%2147483647)/2147483647}

export class Obra{
  constructor(){this.s={};this.x=0;this.y=0;this.z=0;this.a=0;this.ob=[];this.cx=[];this.as=[]}
  /* assento: quadril em x, z, virado para a (frente -z), topo do estofado em y */
  senta(x,z,a=0,y=.52){const p=this.pt([x,y,z]);this.as.push([p[0],p[1],p[2],this.a+a])}
  /* tudo o que for construído dentro de f fica deslocado e girado */
  em(x,z,a,f,y=0){const o=[this.x,this.y,this.z,this.a],c=Math.cos(o[3]),s=Math.sin(o[3]);this.x=o[0]+x*c+z*s;this.z=o[2]-x*s+z*c;this.y=o[1]+y;this.a=o[3]+a;f();[this.x,this.y,this.z,this.a]=o}
  pt(p){const c=Math.cos(this.a),s=Math.sin(this.a);return[this.x+p[0]*c+p[2]*s,this.y+p[1],this.z-p[0]*s+p[2]*c]}
  k(m){return this.s[m]||(this.s[m]={p:[],n:[],u:[],c:[],i:[]})}
  v(S,p,n,u,w,c){const C=Math.cos(this.a),s=Math.sin(this.a);S.p.push(this.x+p[0]*C+p[2]*s,this.y+p[1],this.z-p[0]*s+p[2]*C);S.n.push(n[0]*C+n[2]*s,n[1],-n[0]*s+n[2]*C);S.u.push(u,w);S.c.push(c[0],c[1],c[2]);return S.p.length/3-1}
  /* chapa A B C D (sentido anti-horário visto de frente), dividida em quadros de g metros; e = metros por repetição da textura */
  q(m,A,B,C,D,c,g=9,e=1,o={}){
    const S=this.k(m),lu=H(B[0]-A[0],B[1]-A[1],B[2]-A[2]),lv=H(D[0]-A[0],D[1]-A[1],D[2]-A[2]),nu=Math.max(1,Math.ceil(lu/g)),nv=Math.max(1,Math.ceil(lv/g));
    let n=[(B[1]-A[1])*(D[2]-A[2])-(B[2]-A[2])*(D[1]-A[1]),(B[2]-A[2])*(D[0]-A[0])-(B[0]-A[0])*(D[2]-A[2]),(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])];const l=H(...n)||1;n=n.map(v=>v/l);
    const b=S.p.length/3;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const s=i/nu,t=j/nv,p=[0,1,2].map(k=>(A[k]*(1-s)+B[k]*s)*(1-t)+(D[k]*(1-s)+C[k]*s)*t),uu=o.uv?o.uv[0]+(o.uv[2]-o.uv[0])*s:s*lu/e,vv=o.uv?o.uv[1]+(o.uv[3]-o.uv[1])*t:t*lv/e;
      this.v(S,p,n,o.gira?vv:uu,o.gira?uu:vv,o.cor?o.cor(p,s,t):c)}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i,d=a+nu+1;S.i.push(a,a+1,d+1,a,d+1,d)}
  }
  /* caixa apoiada em y; sem: faces que não aparecem (b baixo, t topo, f frente +z, r trás, e esquerda, d direita) */
  cx3(m,x,y,z,w,h,d,c,o={}){
    const f=()=>{const X=w/2,Z=d/2,g=o.g||9,e=o.e||1,s=o.sem===undefined?"b":o.sem,O={gira:o.gira,uv:o.uv};
      if(!s.includes("f"))this.q(m,[-X,0,Z],[X,0,Z],[X,h,Z],[-X,h,Z],c,g,e,O);if(!s.includes("r"))this.q(m,[X,0,-Z],[-X,0,-Z],[-X,h,-Z],[X,h,-Z],c,g,e,O);
      if(!s.includes("d"))this.q(m,[X,0,Z],[X,0,-Z],[X,h,-Z],[X,h,Z],c,g,e,O);if(!s.includes("e"))this.q(m,[-X,0,-Z],[-X,0,Z],[-X,h,Z],[-X,h,-Z],c,g,e,O);
      if(!s.includes("t"))this.q(m,[-X,h,Z],[X,h,Z],[X,h,-Z],[-X,h,-Z],o.ct||c,g,e,O);if(!s.includes("b"))this.q(m,[-X,0,-Z],[X,0,-Z],[X,0,Z],[-X,0,Z],c,g,e,O);
      if(o.sombra!==0&&w*h*d>.02)this.barra(0,0,0,w,h,d);if(o.bate)this.bate(0,0,w,d)};
    this.em(x,z,o.a||0,f,y)}
  /* caixa que faz sombra na luz assada (alinhada aos eixos da cabana) */
  barra(x,y,z,w,h,d){const p=this.pt([x,y,z]),c=Math.abs(Math.cos(this.a)),s=Math.abs(Math.sin(this.a)),W=(w*c+d*s)/2,D=(w*s+d*c)/2;this.cx.push([p[0]-W,p[1],p[2]-D,p[0]+W,p[1]+h,p[2]+D])}
  /* móvel em que o jogador esbarra: x, z, meia largura, meia profundidade */
  bate(x,z,w,d){const p=this.pt([x,0,z]),c=Math.abs(Math.cos(this.a)),s=Math.abs(Math.sin(this.a));this.ob.push([p[0],p[2],(w*c+d*s)/2,(w*s+d*c)/2])}
  /* almofada: caixa de cantos redondos */
  alm(m,x,y,z,w,h,d,r,c,o={}){
    this.em(x,z,o.a||0,()=>{const S=this.k(m),L=[w/2,h/2,d/2],e=o.e||1;r=Math.min(r,...L);const lin=k=>{const H0=L[k],a=H0-r;return o.fino?[-H0,-a-r*.45,-a,a,a+r*.45,H0]:[-H0,-a,a,H0]};
      for(let ax=0;ax<3;ax++)for(const sg of[-1,1]){if(o.sem&&ax===1&&sg<0)continue;const u=(ax+1)%3,v=(ax+2)%3,U=lin(u),V=lin(v),b=S.p.length/3;
        for(const vv of V)for(const uu of U){const p=[0,0,0];p[ax]=sg*L[ax];p[u]=uu;p[v]=vv;const q=p.map((t,k)=>clamp(t,r-L[k],L[k]-r)),n=p.map((t,k)=>t-q[k]),l=H(...n)||1,N=n.map(t=>t/l),P=q.map((t,k)=>t+N[k]*r);
          if(o.fofo&&ax===1&&sg>0)P[1]+=o.fofo*(1-(uu/L[u])**2)*(1-(vv/L[v])**2);
          const t0=ax===0?[p[2],p[1]]:ax===1?[p[0],p[2]]:[p[0],p[1]];this.v(S,[P[0],P[1]+h/2,P[2]],N,t0[0]/e,t0[1]/e,c)}
        const nu=U.length;for(let j=0;j<V.length-1;j++)for(let i=0;i<nu-1;i++){const a=b+j*nu+i,q=a+nu;if(sg>0)S.i.push(a,a+1,q+1,a,q+1,q);else S.i.push(a,q+1,a+1,a,q,q+1)}}
      if(o.sombra!==0&&w*h*d>.02)this.barra(0,0,0,w,h,d);if(o.bate)this.bate(0,0,w,d)},y)}
  /* peça torneada: perfil [[raio,y],…] de baixo para cima */
  tor(m,x,y,z,P,n,c,o={}){
    this.em(x,z,o.a||0,()=>{const S=this.k(m),b=S.p.length/3,sx=o.sx||1,sz=o.sz||1,e=o.e||1,A0=o.de||0,A1=o.ate===undefined?Math.PI*2:o.ate,sg=o.dentro?-1:1;let q=0;
      for(let j=0;j<P.length;j++){const p=P[j],a=P[Math.max(0,j-1)],d=P[Math.min(P.length-1,j+1)],ty=d[1]-a[1],tr=d[0]-a[0],l=H(ty,tr)||1;if(j)q+=H(p[0]-P[j-1][0],p[1]-P[j-1][1]);
        for(let i=0;i<=n;i++){const t=A0+(A1-A0)*i/n,C=Math.cos(t),s=Math.sin(t);let N=[C*ty/l/sx*sg,-tr/l*sg,s*ty/l/sz*sg];const L=H(...N)||1;N=N.map(v=>v/L);
          const pp=[p[0]*C*sx,p[1],p[0]*s*sz];this.v(S,pp,N,t*Math.max(.05,o.ru||P[Math.floor(P.length/2)][0])/e,q/e,o.cor?o.cor(pp,j/(P.length-1),i/n):p[2]||c)}}
      for(let j=0;j<P.length-1;j++)for(let i=0;i<n;i++){const a=b+j*(n+1)+i,d=a+n+1;if(sg>0)S.i.push(a,d+1,a+1,a,d,d+1);else S.i.push(a,a+1,d+1,a,d+1,d)}},y)}
  /* cilindro com tampa */
  cil(m,x,y,z,r0,r1,h,n,c,o={}){this.tor(m,x,y,z,[[r0,0],[r1,h]],n,c,o);if(o.tampa!==0)this.tor(m,x,y,z,[[r1,h],[r1*.001,h+.0001]],n,o.ct||c,o);if(o.sombra)this.em(x,z,0,()=>this.barra(0,0,0,r0*1.6,h,r0*1.6),y);if(o.bate)this.em(x,z,0,()=>this.bate(0,0,r0*1.8,r0*1.8))}
  bola(m,x,y,z,r,n,c,o={}){const P=[],k=Math.max(4,n>>1);for(let j=0;j<=k;j++){const t=-Math.PI/2+Math.PI*j/k*(o.meia?.5:1)+(o.meia?Math.PI/2:0);P.push([Math.max(1e-4,Math.cos(t)*r),Math.sin(t)*r*(o.sy||1)])}this.tor(m,x,y,z,P,n,c,o)}
  /* tubo por pontos */
  tub(m,P,r,n,c,o={}){const S=this.k(m),b=S.p.length/3;let U=[0,1,0];
    P.forEach((p,j)=>{const a=P[Math.max(0,j-1)],d=P[Math.min(P.length-1,j+1)];let T=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];const l=H(...T)||1;T=T.map(v=>v/l);if(Math.abs(T[1])>.95)U=[1,0,0];
      let X=[U[1]*T[2]-U[2]*T[1],U[2]*T[0]-U[0]*T[2],U[0]*T[1]-U[1]*T[0]];const L=H(...X)||1;X=X.map(v=>v/L);const Y=[T[1]*X[2]-T[2]*X[1],T[2]*X[0]-T[0]*X[2],T[0]*X[1]-T[1]*X[0]],R=typeof r==="function"?r(j/(P.length-1)):r;
      for(let i=0;i<=n;i++){const t=i/n*Math.PI*2,C=Math.cos(t),s=Math.sin(t),N=[0,1,2].map(k=>X[k]*C+Y[k]*s);this.v(S,[0,1,2].map(k=>p[k]+N[k]*R),N,i/n,j*.4,c)}});
    for(let j=0;j<P.length-1;j++)for(let i=0;i<n;i++){const a=b+j*(n+1)+i,d=a+n+1;S.i.push(a,a+1,d+1,a,d+1,d)}}
  tri(){let n=0;for(const k in this.s)n+=this.s[k].i.length/3;return n}
}

/* Luz assada: L = lâmpadas {p,c,r,i,n?}; sala = [x0,z0,x1,z1,h] para escurecer os cantos. Cede o quadro a cada 7 ms. */
export async function assa(o,L,A,sala,pausa,menos={}){
  const B=o.cx,D=[];for(let i=0;i<7;i++){const a=i*2.4,r=i?.72:0;D.push([Math.cos(a)*r,Math.sqrt(1-r*r),Math.sin(a)*r])}
  const corta=(p,d,m)=>{for(let k=0;k<B.length;k++){const b=B[k];if(p[0]>b[0]-.012&&p[0]<b[3]+.012&&p[1]>b[1]-.012&&p[1]<b[4]+.012&&p[2]>b[2]-.012&&p[2]<b[5]+.012)continue;let t0=.02,t1=m,x=0;
    for(;x<3;x++){const q=d[x];if(Math.abs(q)<1e-6){if(p[x]<b[x]||p[x]>b[x+3])break;continue}let a=(b[x]-p[x])/q,c=(b[x+3]-p[x])/q;if(a>c){const t=a;a=c;c=t}if(a>t0)t0=a;if(c<t1)t1=c;if(t0>t1)break}if(x===3)return t0}return 0};
  for(const m in o.s){if(menos[m])continue;const S=o.s[m],n=S.p.length/3;
    for(let i=0;i<n;i++){if(!(i&63))await pausa();const N=[S.n[i*3],S.n[i*3+1],S.n[i*3+2]],p=[S.p[i*3]+N[0]*.02,S.p[i*3+1]+N[1]*.02,S.p[i*3+2]+N[2]*.02],u=N[1]*.5+.5;
      let ao=1;if(B.length){const X=Math.abs(N[1])>.9?[1,0,0]:[0,1,0],T=[X[1]*N[2]-X[2]*N[1],X[2]*N[0]-X[0]*N[2],X[0]*N[1]-X[1]*N[0]],l=H(...T)||1,t=T.map(v=>v/l),b=[N[1]*t[2]-N[2]*t[1],N[2]*t[0]-N[0]*t[2],N[0]*t[1]-N[1]*t[0]];
        for(const d of D){const q=corta(p,[0,1,2].map(k=>t[k]*d[0]+N[k]*d[1]+b[k]*d[2]),.9);if(q)ao-=.13*(1-q/.9)}}
      if(sala){for(const[q,e]of[[p[0]-sala[0],N[0]],[sala[2]-p[0],-N[0]],[p[2]-sala[1],N[2]],[sala[3]-p[2],-N[2]],[p[1],N[1]]])if(e<.7&&q<.7)ao*=1-.34*(1-Math.max(0,q)/.7)**2}
      let r=(A.b[0]+(A.a[0]-A.b[0])*u)*ao,g=(A.b[1]+(A.a[1]-A.b[1])*u)*ao,b=(A.b[2]+(A.a[2]-A.b[2])*u)*ao;
      for(const l of L){const d=[l.p[0]-p[0],l.p[1]-p[1],l.p[2]-p[2]],q=H(...d)||1e-3;if(l.m&&q>l.m)continue;d[0]/=q;d[1]/=q;d[2]/=q;let e=(N[0]*d[0]+N[1]*d[1]+N[2]*d[2])*.8+.2;if(l.n)e*=Math.max(0,-(d[0]*l.n[0]+d[1]*l.n[1]+d[2]*l.n[2]));if(e<=.01)continue;e*=l.i/(1+(q/l.r)**2);if(l.s!==0&&e>.03&&corta(p,d,q-.12))e*=.22;r+=l.c[0]*e;g+=l.c[1]*e;b+=l.c[2]*e}
      const f=v=>v<.8?v:.8+.45*(1-Math.exp(-(v-.8)/.45));S.c[i*3]=Math.min(1,S.c[i*3]*f(r));S.c[i*3+1]=Math.min(1,S.c[i*3+1]*f(g));S.c[i*3+2]=Math.min(1,S.c[i*3+2]*f(b))}}
}

/* Obra -> malhas (uma por material) */
export function malhas(C,o,M,G){const T=C.T,R=[];
  for(const m in o.s){const S=o.s[m];if(!S.i.length)continue;const g=new T.BufferGeometry,n=S.p.length/3,c=new Uint8Array(n*3);for(let i=0;i<n*3;i++)c[i]=clamp(Math.round(S.c[i]*255),0,255);
    g.setAttribute("position",new T.BufferAttribute(new Float32Array(S.p),3));if(M[m].isMeshLambertMaterial)g.setAttribute("normal",new T.BufferAttribute(new Float32Array(S.n),3));
    g.setAttribute("uv",new T.BufferAttribute(new Float32Array(S.u),2));g.setAttribute("color",new T.BufferAttribute(c,3,true));g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(S.i):new Uint16Array(S.i),1));
    const k=new T.Mesh(g,M[m]);k.name=m;if(M[m].transparent)k.renderOrder=6;G.add(k);R.push(k)}
  return R}

/* ---------- texturas desenhadas na hora ---------- */
function desenha(C){
  const T=C.T,t=(w,h,f,r=1)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const x=new T.CanvasTexture(c);x.anisotropy=C.leve?2:4;if(r)x.wrapS=x.wrapT=T.RepeatWrapping;return x};
  const R=sorte(77),X={};
  X.mad=t(512,512,(c,w,h)=>{c.fillStyle="#d9d9d9";c.fillRect(0,0,w,h);const n=4,L=w/n;
    for(let k=0;k<n;k++){const b=205+R()*42|0;c.fillStyle=`rgb(${b},${b-3},${b-8})`;c.fillRect(k*L,0,L,h);
      for(let j=0;j<46;j++){const x=k*L+R()*L,a=.05+R()*.14;c.strokeStyle=R()<.6?`rgba(70,48,30,${a})`:`rgba(255,250,240,${a})`;c.lineWidth=.6+R()*1.8;c.beginPath();const f=R()*6,A=1+R()*4;for(let y=0;y<=h;y+=32)c.lineTo(x+Math.sin(y/h*Math.PI*2+f)*A,y);c.stroke()}
      for(let j=0;j<2;j++){const x=k*L+L*(.25+R()*.5),y=R()*h;for(let r=9;r>1;r-=2){c.strokeStyle=`rgba(80,50,28,${.12+.05*(9-r)})`;c.lineWidth=1.4;c.beginPath();c.ellipse(x,y,r,r*1.9,0,0,7);c.stroke()}}
      c.fillStyle="rgba(28,18,10,.72)";c.fillRect(k*L,0,2.4,h);c.fillStyle="rgba(255,250,235,.28)";c.fillRect(k*L+2.4,0,1.6,h);const y=(k*.37+.1)%1*h;c.fillStyle="rgba(28,18,10,.6)";c.fillRect(k*L,y,L,2.2)}});
  X.tec=t(256,256,(c,w,h)=>{c.fillStyle="#dedede";c.fillRect(0,0,w,h);for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){const o=(y/16&1)*8;c.strokeStyle="rgba(70,70,70,.38)";c.lineWidth=2.4;c.beginPath();c.moveTo(x+o,y);c.quadraticCurveTo(x+o+7,y+6,x+o+8,y+15);c.quadraticCurveTo(x+o+9,y+6,x+o+16,y);c.stroke();c.strokeStyle="rgba(255,255,255,.5)";c.lineWidth=1.4;c.beginPath();c.moveTo(x+o+2,y+3);c.quadraticCurveTo(x+o+8,y+8,x+o+8,y+18);c.stroke()}});
  X.pel=t(256,256,(c,w,h)=>{c.fillStyle="#d4d4d4";c.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const x=R()*w,y=R()*h,a=R()*6.28,l=6+R()*13,v=R();c.strokeStyle=v<.5?`rgba(80,74,66,${.1+R()*.2})`:`rgba(255,255,255,${.14+R()*.3})`;c.lineWidth=.7+R();for(const dx of[0,-w])for(const dy of[0,-h]){c.beginPath();c.moveTo(x+dx,y+dy);c.quadraticCurveTo(x+dx+Math.cos(a)*l*.5+3,y+dy+Math.sin(a)*l*.5,x+dx+Math.cos(a+.5)*l,y+dy+Math.sin(a+.5)*l);c.stroke()}}});
  X.gel=t(512,512,(c,w,h)=>{c.fillStyle="#dfe9ee";c.fillRect(0,0,w,h);
    for(let i=0;i<150;i++){const x=R()*w,y=R()*h,r=20+R()*90,g=c.createRadialGradient(x,y,0,x,y,r),v=R()<.5;for(const dx of[0,w,-w])for(const dy of[0,h,-h]){if(x+dx+r<0||x+dx-r>w||y+dy+r<0||y+dy-r>h)continue;const q=c.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);q.addColorStop(0,v?"rgba(255,255,255,.2)":"rgba(110,170,200,.17)");q.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=q;c.fillRect(x+dx-r,y+dy-r,2*r,2*r)}void g}
    c.lineCap="round";for(let i=0;i<34;i++){let x=R()*w,y=R()*h,a=R()*6.28;c.strokeStyle=`rgba(255,255,255,${.25+R()*.45})`;c.lineWidth=.6+R()*1.7;for(let k=0;k<5;k++){const l=14+R()*36,X2=x+Math.cos(a)*l,Y2=y+Math.sin(a)*l;for(const dx of[0,w,-w])for(const dy of[0,h,-h]){c.beginPath();c.moveTo(x+dx,y+dy);c.lineTo(X2+dx,Y2+dy);c.stroke()}x=X2;y=Y2;a+=(R()-.5)*1.3}}
    for(let i=0;i<420;i++){c.fillStyle=`rgba(255,255,255,${.2+R()*.5})`;const r=.6+R()*2.2;c.beginPath();c.arc(R()*w,R()*h,r,0,7);c.fill()}});
  X.nev=t(256,256,(c,w,h)=>{const d=c.createImageData(w,h);for(let i=0;i<w*h;i++){const v=226+R()*29|0,s=R()<.012?255:v;d.data[i*4]=s;d.data[i*4+1]=s;d.data[i*4+2]=s;d.data[i*4+3]=255}c.putImageData(d,0,0);for(let i=0;i<60;i++){const x=R()*w,y=R()*h,r=8+R()*26;for(const dx of[0,w,-w])for(const dy of[0,h,-h]){const q=c.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);q.addColorStop(0,i&1?"rgba(255,255,255,.35)":"rgba(168,186,204,.24)");q.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=q;c.fillRect(x+dx-r,y+dy-r,2*r,2*r)}}});
  X.liso=t(4,4,(c,w,h)=>{c.fillStyle="#fff";c.fillRect(0,0,w,h)});
  X.nova=t;return X}

/* materiais das cabanas: sem luz de cena, a luz já está nas cores */
export function materiais(C,X){const T=C.T,b=(m,o)=>new T.MeshBasicMaterial(Object.assign({map:m,vertexColors:true,fog:false},o||{}));
  return{mad:b(X.mad),tec:b(X.tec),pel:b(X.pel),gel:b(X.gel),nev:b(X.nev),liso:b(X.liso),luz:b(X.liso),vid:b(X.liso,{transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide}),bri:b(X.liso,{transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})}}

/* ---------- funcionários: uniforme de inverno igual para todos, um desenho por pessoa ---------- */
const VS="attribute float aJ;attribute vec3 color;uniform mat4 uB[14];uniform vec3 uA,uS,uD;varying vec3 vC;void main(){mat4 m=uB[int(aJ+.5)];vec4 p=m*vec4(position,1.);vec3 n=normalize(mat3(m)*normal);vC=color*(uA*(.78+.22*n.y)+uS*(max(0.,dot(n,uD))*.8+.2));gl_Position=projectionMatrix*modelViewMatrix*p;}",
FS="varying vec3 vC;void main(){gl_FragColor=vec4(min(vC,vec3(1.)),1.);}",
VR="attribute float aJ;uniform mat4 uB[14];uniform vec3 uA,uS,uD;varying vec3 vC;varying vec2 vU;void main(){mat4 m=uB[int(aJ+.5)];vec4 p=m*vec4(position,1.);vec3 n=normalize(mat3(m)*normal);vU=uv;vC=uA*(.78+.22*n.y)+uS*(max(0.,dot(n,uD))*.8+.2);gl_Position=projectionMatrix*modelViewMatrix*p;}",
FR="uniform sampler2D uT;varying vec3 vC;varying vec2 vU;void main(){vec4 t=texture2D(uT,vU);gl_FragColor=vec4(min(t.rgb*vC,vec3(1.)),1.);}";
export const UNI={azul:0x1f3350,laranja:0xd8702a,calca:0x25282e,bota:0x2e2822,luva:0x33373d,avental:0x3a2b20,pelo:0xb9a68c};
/* letra da fala → quem mexe a boca */
const LETRA={rec:"REW",gar:"L",bar:"B",gui:"GCEKS",mot:"MV",cin:"A"};
/* papel: rec (recepção), gar (garçom), bar (bartender), gui (guia), mot (motorista), cin (cinema) */
export function pessoa(C,s,luz){
  const T=C.T,g=s.papel==="gar"||s.papel==="bar"||s.papel==="cin"||s.papel==="rec",u={shirt:UNI.azul,pants:UNI.calca,vest:UNI.azul,long:1,boots:UNI.bota,scarf:UNI.laranja,badge:1};if(!g)u.gloves=UNI.luva;if(s.papel!=="gui")u.cap=UNI.laranja;if(s.papel==="gar"||s.papel==="bar")u.apron=UNI.avental;
  C.uni.polar=u;const a=C.avatar39(T,s.pf,"O",{uni:"polar"}),v=a.userData.av,o=new Obra,J=[a,v.hips,v.tor,v.head,v.legs[0].p,v.legs[0].k,v.legs[1].p,v.legs[1].k,v.arms[0].p,v.arms[0].e,v.arms[1].p,v.arms[1].e];
  /* casaco polar por cima do boneco: gola de pelo, capuz, saia do casaco, ombreira laranja, faixas, bolsos */
  const extra=(j,f)=>{const q=new Obra;f(q);const m={};for(const k in q.s){const S=q.s[k],G=new T.BufferGeometry;G.setAttribute("position",new T.Float32BufferAttribute(S.p,3));G.setAttribute("normal",new T.Float32BufferAttribute(S.n,3));G.setAttribute("color",new T.Float32BufferAttribute(S.c,3));G.setIndex(S.i);m[k]=new T.Mesh(G,null);m[k].userData.cor=1;j.add(m[k])}},
  az=cor(UNI.azul),la=cor(UNI.laranja),pe=cor(UNI.pelo),pr=[.82,.85,.86],F=v.legs[0]&&s.pf.x==="f"?.92:1;
  extra(v.tor,q=>{const P=[];for(let i=0;i<=16;i++){const t=i/16*Math.PI*2;P.push([Math.cos(t)*.098*F,.535+Math.sin(t)*-.012,Math.sin(t)*.086+.006])}q.tub("a",P,t=>.026+.006*Math.sin(t*50),7,pe);
    q.tor("a",0,.36,.012,[[.182*F,0],[.186*F,.05],[.172*F,.115],[.11,.165]],16,la,{sz:.72});
    q.alm("a",0,.5,.115,.2,.13,.11,.05,az);q.cx3("a",0,.06,-.137*F,.014,.42,.006,pr,{sombra:0});
    for(const x of[-1,1]){q.alm("a",x*.085,.16,-.118*F,.085,.09,.03,.014,mist(az,[1,1,1],.07));q.alm("a",x*.085,.3,-.124*F,.07,.055,.018,.008,mist(az,[0,0,0],.12))}
    q.alm("a",.085,.4,-.13,.05,.05,.012,.02,[.93,.95,.96]);q.alm("a",.085,.412,-.137,.026,.024,.008,.01,[.35,.55,.72])});
  extra(v.hips,q=>{q.tor("a",0,-.2,.004,[[.196*F,0],[.19*F,.02],[.176*F,.16],[.168*F,.29]],16,az,{sz:.78});q.tor("a",0,-.185,.004,[[.199*F,0],[.197*F,.022]],16,pr,{sz:.78})});
  for(const b of v.arms){extra(b.p,q=>{q.tor("a",0,-.26,0,[[.052,0],[.066,.08],[.072,.2],[.064,.275]],10,az);q.tor("a",0,-.13,0,[[.071,0],[.071,.022]],10,la)});extra(b.e,q=>{q.tor("a",0,-.235,0,[[.043,0],[.05,.05],[.055,.16],[.05,.24]],10,az);q.tor("a",0,-.24,0,[[.046,0],[.048,.028]],10,g?mist(az,[0,0,0],.3):pr)})}
  if(s.papel==="gui")extra(v.head,q=>{q.em(0,.006,0,()=>{q.tor("a",0,.215,0,[[.118,0],[.12,.025],[.108,.07],[.075,.11],[.03,.128],[.001,.13]],14,la,{sz:1.14});q.tor("a",0,.208,0,[[.124,0],[.12,.014]],14,mist(la,[0,0,0],.4),{sz:1.14});q.alm("a",0,.25,-.137,.045,.035,.03,.012,[.96,.96,.88]);for(const x of[-1,1])q.tub("a",[[x*.108,.21,0],[x*.1,.12,-.02],[x*.05,.045,-.06]],.005,5,[.1,.1,.1])})});
  else extra(v.head,q=>{q.bola("a",0,.31,.012,.027,8,[.95,.93,.9]);q.tor("a",0,.2,.006,[[.112,0],[.115,.02],[.112,.042]],14,mist(la,[1,1,1],.18),{sz:1.12})});
  if(s.papel==="gui"||s.papel==="mot")extra(v.tor,q=>{q.alm("a",-.1,.34,-.142,.045,.09,.028,.008,[.09,.1,.11]);q.cil("a",-.112,.43,-.142,.004,.003,.07,5,[.09,.1,.11])});
  if(s.papel==="gui")extra(v.hips,q=>{q.tor("a",0,-.03,.004,[[.187,0],[.189,.045]],16,[.75,.16,.12],{sz:.8});for(let i=0;i<4;i++)q.tub("a",[[.15-.05*(i>1),-.02,-.09-.02*(i&1)],[.17-.05*(i>1),-.08,-.12],[.15-.05*(i>1),-.13,-.1]],.006,5,[.8,.82,.85]);const R=[];for(let i=0;i<=20;i++){const t=i/20*Math.PI*4;R.push([-.18+Math.sin(t)*.03+i*.0008,-.12+Math.cos(t)*.09,.02+i*.003])}q.tub("a",R,.008,5,[.9,.5,.12])});
  if(s.x==="tray")extra(a,q=>{const z=-.34,x=.25,y=1.215,m=[.8,.82,.84];q.tor("a",x,y,z,[[.001,0],[.19,.001],[.205,.016]],18,m);for(const[dx,dz]of[[.07,.04],[-.08,-.03],[0,.1]]){q.cil("a",x+dx,y+.004,z+dz,.022,.004,.004,8,[.95,.97,1]);q.cil("a",x+dx,y+.008,z+dz,.004,.004,.05,5,[.95,.97,1]);q.tor("a",x+dx,y+.058,z+dz,[[.004,0],[.02,.02],[.024,.05],[.02,.075]],9,[.97,.9,.6])}});
  if(s.x==="shaker")extra(v.arms[0].e,q=>{q.tor("a",0,-.38,-.02,[[.03,0],[.038,.09],[.034,.14],[.02,.165],[.018,.19]],10,[.84,.86,.9])});
  if(s.x==="ficha")extra(v.arms[0].e,q=>{q.cx3("a",.02,-.3,-.12,.2,.012,.27,[.96,.95,.9],{sombra:0})});
  const Pm=new Map(J.map((j,i)=>[j,i])),B={p:[],n:[],c:[],j:[],i:[]},R={p:[],n:[],u:[],j:[],i:[]};let face=null;const m4=new T.Matrix4,p=new T.Vector3,n3=new T.Matrix3;a.position.set(0,0,0);a.rotation.set(0,0,0);a.updateMatrixWorld(true);
  a.traverse(q=>{if(!q.isMesh||!q.visible)return;let j=q;while(j&&!Pm.has(j))j=j.parent;if(!j)return;const M=q.material,cr=q.userData.cor,tx=!cr&&M&&M.map;if(!cr&&(!M||Array.isArray(M)||M.transparent))return;if(tx&&face&&face!==M.map)return;
    m4.copy(j.matrixWorld).invert().multiply(q.matrixWorld);n3.getNormalMatrix(m4);const G=q.geometry,P=G.attributes.position,N=G.attributes.normal,U=G.attributes.uv,K=G.attributes.color,d=tx?R:B,b=d.p.length/3,id=Pm.get(j),c=cr?null:M.color;if(tx)face=M.map;
    for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i).applyMatrix4(m4);d.p.push(p.x,p.y,p.z);p.fromBufferAttribute(N,i).applyMatrix3(n3).normalize();d.n.push(p.x,p.y,p.z);d.j.push(id);if(tx)d.u.push(U.getX(i),U.getY(i));else if(cr)d.c.push(K.getX(i),K.getY(i),K.getZ(i));else d.c.push(c.r,c.g,c.b)}
    if(G.index)for(let i=0;i<G.index.count;i++)d.i.push(b+G.index.getX(i));else for(let i=0;i<P.count;i++)d.i.push(b+i);if(cr)G.dispose()});
    /* rosto vivo: pálpebras (junta 12) e boca (junta 13) são remendos do próprio corpo, colados na superfície do rosto. Mesmo desenho, mesmo sombreador */
  const RO={y:[0,0],s:0};if(face){const pele=[.8,.62,.5];a.traverse(q=>{if(q.isMesh&&q.material&&q.material.map===face&&q.parent){const v2=q.parent.children[q.parent.children.indexOf(q)+1];if(v2&&v2.material&&v2.material.color&&!v2.material.map){const c=v2.material.color;pele[0]=c.r;pele[1]=c.g;pele[2]=c.b}}});
    const acha=(x,y)=>{const u=x/512,w=1-y/256;for(let i=0;i<R.i.length;i+=3){const A=R.i[i],b=R.i[i+1],c=R.i[i+2];if(R.j[A]!==3)continue;const x0=R.u[A*2],y0=R.u[A*2+1],x1=R.u[b*2]-x0,y1=R.u[b*2+1]-y0,x2=R.u[c*2]-x0,y2=R.u[c*2+1]-y0,D=x1*y2-x2*y1;if(Math.abs(D)<1e-9)continue;const k=((u-x0)*y2-x2*(w-y0))/D,l=(x1*(w-y0)-(u-x0)*y1)/D;if(k<-1e-4||l<-1e-4||k+l>1.0001)continue;const m=1-k-l,o=[0,0,0,0,0,0];for(let d=0;d<3;d++){o[d]=R.p[A*3+d]*m+R.p[b*3+d]*k+R.p[c*3+d]*l;o[3+d]=R.n[A*3+d]*m+R.n[b*3+d]*k+R.n[c*3+d]*l}return o}return null},
    remendo=(cx,cy,rx,ry,j,cores,alto)=>{const L=cores.length-1,K=8,P=[];for(let v=0;v<=L;v++){const f=v/L*2-1,e=Math.sqrt(Math.max(.02,1-f*f));for(let u=0;u<=K;u++){const q=acha(cx+(u/K*2-1)*rx*e,cy+f*ry);if(!q)return false;P.push(q)}}const b=B.p.length/3;P.forEach((q,i)=>{B.p.push(q[0]+q[3]*alto,q[1]+q[4]*alto,q[2]+q[5]*alto);B.n.push(q[3],q[4],q[5]);B.c.push(...cores[i/(K+1)|0]);B.j.push(j)});for(let v=0;v<L;v++)for(let u=0;u<K;u++){const i=b+v*(K+1)+u,k=i+K+1;B.i.push(i,k,i+1,i+1,k,k+1,i,i+1,k,i+1,k+1,k)}RO.y[j-12]=j===12?B.p[b*3+1]:(B.p[b*3+1]+B.p[(b+L*(K+1))*3+1])/2;return true},
    pa=pele.map(q=>q*.94),ci=[.17,.1,.07],bo=[.2,.05,.06],de=[.9,.88,.84];
    RO.s=remendo(354,128,14,7.4,12,[pa,pa,pa,pa,ci],.0012)&&remendo(414,128,14,7.4,12,[pa,pa,pa,pa,ci],.0012)&&remendo(384,169,11.5,6.5,13,[bo,de,bo,bo,bo],.0014)?1:0}
  const uB=new Float32Array(224),U=()=>({uB:{value:uB},uA:{value:new T.Vector3(...luz.a)},uS:{value:new T.Vector3(...luz.s)},uD:{value:new T.Vector3(...luz.d).normalize()}}),geo=(d,x)=>{const G=new T.BufferGeometry;G.setAttribute("position",new T.Float32BufferAttribute(d.p,3));G.setAttribute("normal",new T.Float32BufferAttribute(d.n,3));G.setAttribute("aJ",new T.Float32BufferAttribute(d.j,1));if(x)G.setAttribute("uv",new T.Float32BufferAttribute(d.u,2));else G.setAttribute("color",new T.Float32BufferAttribute(d.c,3));G.setIndex(d.p.length/3>65535?new T.Uint32BufferAttribute(d.i,1):new T.Uint16BufferAttribute(d.i,1));return G},
  corpo=new T.Mesh(geo(B),new T.ShaderMaterial({uniforms:U(),vertexShader:VS,fragmentShader:FS})),grp=new T.Group;corpo.frustumCulled=false;grp.add(corpo);if(R.i.length){const q=U();q.uT={value:face};const r=new T.Mesh(geo(R,1),new T.ShaderMaterial({uniforms:q,vertexShader:VR,fragmentShader:FR}));r.frustumCulled=false;grp.add(r)}grp.name="func_"+s.papel;
  a.position.set(s.at[0],s.y||0,s.at[1]);a.rotation.y=s.ry||0;const E={s,a,mode:s.mode||"stand",ph0:(s.at[0]*7.3+s.at[1]*3.1)%10,ph:0,i:1,dir:1,wait:0,ry:s.ry||0,g:grp,tri:(B.i.length+R.i.length)/3};
  /* E.leva = {pts:[[x,z]…], i, v, longe, fim()}: vai na frente pelo caminho, espera quem ficou para trás e chama com o braço */
  E.anda=(t,dt,alvo)=>{const G=E.leva;if(G){const p=G.pts[G.i],dA=alvo?H(alvo[0]-a.position.x,alvo[1]-a.position.z):0;G.esp=G.esp?dA>(G.perto||5):dA>(G.longe||8.5);let an=0,q=E.ry;
      if(!p){E.ry=a.rotation.y;E.leva=null;if(G.fim)G.fim(E)}else if(G.esp&&!G.sozinho){q=Math.atan2(a.position.x-alvo[0],a.position.z-alvo[1])}
      else{const dx=p[0]-a.position.x,dz=p[1]-a.position.z,d=H(dx,dz),vv=G.v*(dA<2.6?1.35:1),n=vv*dt;if(d<n+.05)G.i++;else{a.position.x+=dx/d*n;a.position.z+=dz/d*n;q=Math.atan2(-dx,-dz);an=vv;E.ph+=n*1.35*Math.PI}}
      const l=Math.atan2(Math.sin(q-a.rotation.y),Math.cos(q-a.rotation.y));a.rotation.y+=l*Math.min(1,dt*5);if(G.y)a.position.y=G.y(a.position.x,a.position.z);C.avPose39(a,{spd:an,ph:E.ph,hp:-.05,hy:an&&t%7<1.6?.9*Math.sin(t%7/1.6*Math.PI):0});
      if(!an&&p){const b=v.arms[1];b.p.rotation.set(1.5,0,.25);b.e.rotation.set(.7+.6*Math.sin(t*5),0,0)}E.grava();return}
    C.npcPose42(E,t,dt);const k=v.arms;
    if(E.mode==="stand"&&!s.fixo){/* olha para o jogador quando ele chega perto, cumprimenta uma vez */
      const dx=alvo?alvo[0]-a.position.x:0,dz=alvo?alvo[1]-a.position.z:0,d=alvo?H(dx,dz):99,q=d<4.2?Math.atan2(-dx,-dz):E.ry,l=Math.atan2(Math.sin(q-a.rotation.y),Math.cos(q-a.rotation.y));a.rotation.y+=clamp(l,-1,1)*Math.min(1,dt*3)*(s.gira===0?0:1);v.head.rotation.y=clamp(l,-.9,.9)*(s.gira===0&&d<4.2?1:.4);v.head.rotation.x=-.06+.03*Math.sin(t*.7+E.ph0);
      if(d<3.6&&!E.oi)E.oi=t;if(d>9)E.oi=0;const h=E.oi?t-E.oi:9;if(h<2.3){const w=Math.min(1,h*4,(2.3-h)*4);k[1].p.rotation.x=.2+w*2.2;k[1].p.rotation.z=.15*w;k[1].e.rotation.x=.3+w*.55;k[1].e.rotation.z=Math.sin(h*9)*.35*w}else k[1].e.rotation.z=0;
      if(s.x==="ficha"){k[0].p.rotation.set(.55,0,.12);k[0].e.rotation.x=1.05}}
    E.grava()};
  E.pal=0;E.boca=0;E.prox=0;E.pul=0;
  /* escala só a altura do remendo j em volta da linha y0, presa à cabeça */
  const cola=(j,y0,k)=>{const o=j*16;for(let i=0;i<16;i++)uB[o+i]=uB[48+i];const f=y0*(1-k);uB[o+12]+=uB[52]*f;uB[o+13]+=uB[53]*f;uB[o+14]+=uB[54]*f;uB[o+4]*=k;uB[o+5]*=k;uB[o+6]*=k};
  E.grava=()=>{if(E.extra)E.extra();a.updateMatrixWorld(true);for(let i=0;i<12;i++)J[i].matrixWorld.toArray(uB,i*16);
    const n=performance.now();if(!E.prox)E.prox=n+500+Math.random()*4500;if(n>E.prox){E.pul=n;E.prox=n+2500+Math.random()*3500}const w=(n-E.pul)/140;E.pal=w<1?Math.sin(w*Math.PI):0;
    const f=C.fala?C.fala():"",fa=f&&LETRA[s.papel]&&LETRA[s.papel].indexOf(f[0])>=0,am=fa?Math.abs(Math.sin(n*.0093)*.65+Math.sin(n*.0171+1.3)*.35)*(.55+.45*Math.sin(n*.0023)):0;E.falando=!!fa;E.boca+=(am-E.boca)*.45;cola(12,RO.y[0],RO.s?Math.max(.001,E.pal):.001);cola(13,RO.y[1],RO.s&&E.boca>.04?E.boca:.001)};E.luz=(A,S)=>{grp.traverse(q=>{if(q.isMesh){q.material.uniforms.uA.value.set(...A);q.material.uniforms.uS.value.set(...S)}})};
  E.fim=()=>{grp.traverse(q=>{if(q.isMesh){q.geometry.dispose();q.material.dispose()}})};
  return E}

/* solta tudo o que o grupo criou */
/* banco único de texturas básicas: todos os módulos usam as mesmas; saem quando o último módulo sai */
let BK=null,NB=0;
export function texturas(C){if(!BK){BK=desenha(C);for(const k in BK)if(BK[k]&&BK[k].isTexture)BK[k].comum=1}NB++;return Object.assign({banco:1},BK)}
export function solta(G,X,M){G.traverse(q=>{if(q.isMesh||q.isPoints){q.geometry.dispose();if(q.isInstancedMesh&&q.dispose)q.dispose();const m=Array.isArray(q.material)?q.material:[q.material];for(const k of m)if(k){if(k.map&&k.map.isCanvasTexture&&!k.map.comum)k.map.dispose();k.dispose()}}});if(G.parent)G.parent.remove(G);if(X)for(const k in X)if(X[k]&&X[k].dispose&&!X[k].comum)X[k].dispose();if(X&&X.banco){X.banco=0;if(--NB<=0&&BK){for(const k in BK)if(BK[k]&&BK[k].dispose)BK[k].dispose();BK=null;NB=0}}if(M)for(const k in M)M[k].dispose()}
