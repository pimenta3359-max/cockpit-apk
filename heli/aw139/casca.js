/* AW139: casca da fuselagem por seções. Cada ponto é (z, t): z ao longo do corpo, t de 0 (barriga) a 1 (dorso) num lado.
   Janelas e portas são polígonos nesse mesmo plano: por fora, por dentro e na pintura caem no mesmo lugar.
   Metros; frente -z, direita +x, y = 0 no chão com o trem baixado. */
const lim=(v,a,b)=>v<a?a:v>b?b:v;
/* z, meia largura, y da barriga, y do dorso, y da maior largura, expoente (2 = elipse, mais = mais quadrado) */
const SEC=[[-4.46,.03,1.17,1.23,1.2,2],[-4.38,.2,1.02,1.34,1.18,2],[-4.2,.38,.9,1.45,1.16,2.05],[-3.9,.57,.79,1.555,1.15,2.1],[-3.5,.76,.71,1.655,1.16,2.2],[-3.15,.89,.67,1.76,1.2,2.3],[-2.7,1.0,.65,2.06,1.28,2.45],[-2.3,1.07,.65,2.32,1.36,2.6],[-1.95,1.11,.65,2.49,1.42,2.8],[-1.5,1.13,.65,2.57,1.47,3.1],[-1,1.135,.65,2.6,1.5,3.3],[1.3,1.135,.65,2.6,1.5,3.3],[1.7,1.1,.7,2.6,1.55,3.1],[2.2,.97,.87,2.59,1.66,2.8],[2.7,.76,1.13,2.57,1.82,2.5],[3.2,.54,1.4,2.55,1.96,2.2],[3.7,.4,1.6,2.53,2.06,2.05],[5,.32,1.76,2.51,2.13,2],[7,.23,1.94,2.5,2.22,2],[8.1,.17,2.06,2.52,2.29,2],[8.6,.06,2.2,2.5,2.35,2]];
const R=[0,0,0,0,0];
export function sec(z){let i=1;while(i<SEC.length-1&&SEC[i][0]<z)i++;const a=SEC[i-1],b=SEC[i],u=lim((z-a[0])/(b[0]-a[0]),0,1);
  /* suaviza com as vizinhas (Catmull-Rom monótona simples) */
  const p=SEC[Math.max(0,i-2)],n=SEC[Math.min(SEC.length-1,i+1)],h=b[0]-a[0],u2=u*u,u3=u2*u;
  for(let k=0;k<5;k++){const d=(b[k+1]-a[k+1])/h,da=i>1?(a[k+1]-p[k+1])/(a[0]-p[0]):d,db=i<SEC.length-1?(n[k+1]-b[k+1])/(n[0]-b[0]):d,ma=da*d<=0?0:2*da*d/(da+d),mb=db*d<=0?0:2*db*d/(db+d);
    R[k]=(2*u3-3*u2+1)*a[k+1]+(u3-2*u2+u)*h*ma+(3*u2-2*u3)*b[k+1]+(u3-u2)*h*mb}return R}
/* ponto da casca; lado 1 direita, -1 esquerda; f = recuo para dentro (m) */
export function pt(z,t,lado,f=0){const s=sec(z),n=s[4],th=(lim(t,0,1)-.5)*Math.PI,c=Math.max(0,Math.cos(th)),q=Math.sin(th),r=Math.pow(Math.pow(c,n)+Math.pow(Math.abs(q),n),-1/n),w=Math.max(.005,s[0]-f),up=q>0?Math.max(.005,s[2]-s[3]-f):Math.max(.005,s[3]-s[1]-f);
  return[lado*w*c*r,s[3]+q*r*up,z]}
/* t de uma altura y (ou, no dorso, de uma distância x do centro) */
export function ty(z,y){let a=0,b=1;for(let k=0;k<22;k++){const m=(a+b)/2;if(pt(z,m,1)[1]<y)a=m;else b=m}return(a+b)/2}
export function tx(z,x){let a=.5,b=1;for(let k=0;k<22;k++){const m=(a+b)/2;if(pt(z,m,1)[0]>x)a=m;else b=m}return(a+b)/2}
const Y=(z,y)=>[z,ty(z,y)],X=(z,x)=>[z,tx(z,x)];
/* cantos arredondados */
function arr(P,r,n=4){const O=[];for(let i=0;i<P.length;i++){const a=P[(i+P.length-1)%P.length],b=P[i],c=P[(i+1)%P.length],la=Math.hypot(a[0]-b[0],a[1]-b[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1]),ka=Math.min(.48,r/la),kc=Math.min(.48,r/lc),A=[b[0]+(a[0]-b[0])*ka,b[1]+(a[1]-b[1])*ka],C=[b[0]+(c[0]-b[0])*kc,b[1]+(c[1]-b[1])*kc];
  for(let k=0;k<=n;k++){const t=k/n,u=1-t;O.push([u*u*A[0]+2*u*t*b[0]+t*t*C[0],u*u*A[1]+2*u*t*b[1]+t*t*C[1]])}}return O}
let F=null;
/* formas de um lado, em (z,t) já arredondadas */
export function formas(){if(F)return F;const q=(L,r)=>arr(L.map(p=>Y(p[0],p[1])),r);
  return F={
    /* para-brisa baixo e enrolado para o lado; teto: a janela de cima de cada piloto; queixo: a de baixo, à frente dos pedais */
    para:arr([X(-3.1,.03),X(-2.38,.03),X(-2.34,.45),Y(-2.37,2.1),Y(-2.53,1.84),Y(-2.61,1.47),Y(-2.82,1.42),Y(-3.0,1.57)],.08),
    teto:arr([X(-2.23,.36),X(-1.92,.33),X(-1.6,.5),X(-1.44,.74),X(-1.48,.9),X(-1.94,.8),X(-2.22,.68)],.13),
    queixo:arr([[-3.84,.23],Y(-3.3,1.0),Y(-2.76,1.13),Y(-2.6,1.02),[-2.6,.2],[-3.05,.115]],.12),
    portaC:q([[-2.5,.92],[-1.42,.92],[-1.42,2.2],[-2.02,2.2],[-2.41,1.88],[-2.5,1.5]],.1),janC:q([[-2.4,1.44],[-1.68,1.42],[-1.68,2.1],[-2.02,2.1],[-2.31,1.85]],.1),
    portaV:q([[-.98,.9],[.62,.9],[.62,2.3],[-.98,2.3]],.12),janV1:q([[-.84,1.36],[-.23,1.36],[-.23,2.12],[-.84,2.12]],.14),janV2:q([[-.13,1.36],[.48,1.36],[.48,2.12],[-.13,2.12]],.14),
    portaB:q([[2.24,1.5],[3.04,1.62],[3.04,2.3],[2.24,2.3]],.1),jan3:q([[.82,1.4],[1.42,1.44],[1.4,2.1],[.82,2.12]],.14)}}
/* contorno afastado d metros para fora (o plano vale ~2,8 m por unidade de t) */
export function folga(P,d){const n=P.length,k=2.8,O=[];let A=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}const s=A>0?1:-1;
  for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[(i+1)%n],u=b[0]-a[0],v=(b[1]-a[1])*k,l=Math.hypot(u,v)||1;O.push([P[i][0]+s*v/l*d,Math.min(.9985,P[i][1]-s*u/l*d/k)])}
  /* lados longos em passos curtos: as duas malhas vizinhas usam os mesmos pontos, sem fresta */
  const Q=[];O.forEach((a,i)=>{const b=O[(i+1)%n],m=Math.ceil(Math.max(1,Math.abs(b[0]-a[0])/.12,Math.abs(b[1]-a[1])/.022));for(let j=0;j<m;j++){const u=j/m,e=.004*u*(1-u),X=b[0]-a[0],Y=b[1]-a[1];/* barriguinha mínima: o recortador joga fora ponto em linha reta */Q.push([a[0]+X*u+s*Y*k*e,a[1]+Y*u-s*X*e/k])}});return Q}
/* recorta contorno com furos em triângulos e subdivide pela curvatura; devolve em S (acumulador p,n,u,c,i) */
export function chapa(T,S,cont,furos,lado,o={}){
  const V=a=>a.map(p=>new T.Vector2(p[0],p[1]*2.6)),C=V(cont),H=(furos||[]).map(V);
  if(T.ShapeUtils.isClockWise(C))C.reverse();for(const h of H)if(!T.ShapeUtils.isClockWise(h))h.reverse();
  const P=C.concat(...H).map(p=>[p.x,p.y/2.6]);let tri=T.ShapeUtils.triangulateShape(C,H).map(t=>[t[0],t[1],t[2]]);
  const g=o.g||.2,meio=new Map,len=(a,b)=>Math.max(Math.abs(P[a][0]-P[b][0])/(g*1.7),Math.abs(P[a][1]-P[b][1])/(g*.27)),mid=(a,b)=>{const k=a<b?a*65536+b:b*65536+a;let m=meio.get(k);if(m===undefined){m=P.length;P.push([(P[a][0]+P[b][0])/2,(P[a][1]+P[b][1])/2]);meio.set(k,m)}return m};
  for(let v=0;v<9;v++){let mud=0;const N=[];for(const[a,b,c]of tri){const x=len(a,b)>1,y=len(b,c)>1,z=len(c,a)>1,k=(x?1:0)+(y?2:0)+(z?4:0);if(!k){N.push([a,b,c]);continue}mud=1;
      const A=x&&mid(a,b),B=y&&mid(b,c),D=z&&mid(c,a);
      if(k===7)N.push([a,A,D],[A,b,B],[D,B,c],[A,B,D]);else if(k===1)N.push([a,A,c],[A,b,c]);else if(k===2)N.push([b,B,a],[B,c,a]);else if(k===4)N.push([c,D,b],[D,a,b]);
      else if(k===3)N.push([A,b,B],[a,A,B],[a,B,c]);else if(k===6)N.push([B,c,D],[b,B,D],[b,D,a]);else N.push([D,a,A],[c,D,A],[c,A,b])}
    tri=N;if(!mud)break}
  const f=o.f||0,b=S.p.length/3,vira=(lado>0)!==!!o.dentro;
  for(const[z,t]of P){const p=pt(z,t,lado,f),a=pt(z+.01,t,lado,f),d=pt(z-.01,t,lado,f),e=pt(z,Math.min(.999,t+.006),lado,f),h=pt(z,Math.max(.001,t-.006),lado,f);
    const u=[a[0]-d[0],a[1]-d[1],a[2]-d[2]],w=[e[0]-h[0],e[1]-h[1],e[2]-h[2]];let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1,sg=(n[0]*lado+(t>.5?1:-1)*n[1]*.6>0?1:-1)*(o.dentro?-1:1);n=n.map(v=>v/l*sg);
    S.p.push(p[0]-(o.dx||0),p[1]-(o.dy||0),p[2]-(o.dz||0));S.n.push(n[0],n[1],n[2]);const c=o.cor?o.cor(p,z,t,n):[1,1,1];S.c.push(c[0],c[1],c[2]);const U=o.uv?o.uv(z,t,p):[(z+4.5)/13.2,t];S.u.push(U[0],U[1])}
  /* sentido: o recorte devolve todos virados para o mesmo lado, então a soma decide uma vez só (triângulo fininho não vira sozinho e não abre fresta) */
  let W=0;const q=S.p,m=S.n;for(const[x,y,z]of tri){const i=b+x,j=b+y,k=b+z,ax=q[j*3]-q[i*3],ay=q[j*3+1]-q[i*3+1],az=q[j*3+2]-q[i*3+2],bx=q[k*3]-q[i*3],by=q[k*3+1]-q[i*3+1],bz=q[k*3+2]-q[i*3+2];W+=(ay*bz-az*by)*m[i*3]+(az*bx-ax*bz)*m[i*3+1]+(ax*by-ay*bx)*m[i*3+2]}
  for(const[x,y,z]of tri)W>=0?S.i.push(b+x,b+y,b+z):S.i.push(b+x,b+z,b+y)
}
/* faixa de borda (marco de janela ou de porta) entre dois recuos */
export function marco(S,P,lado,f0,f1,cor,uv){const n=P.length;for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],A=pt(a[0],a[1],lado,f0),B=pt(c[0],c[1],lado,f0),C=pt(c[0],c[1],lado,f1),D=pt(a[0],a[1],lado,f1),b=S.p.length/3;
    let N=[(B[1]-A[1])*(D[2]-A[2])-(B[2]-A[2])*(D[1]-A[1]),(B[2]-A[2])*(D[0]-A[0])-(B[0]-A[0])*(D[2]-A[2]),(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])];const l=Math.hypot(...N)||1;N=N.map(v=>v/l);
    /* virada para o centro do vão */
    let cz=0,ct=0;for(const p of P){cz+=p[0];ct+=p[1]}const M=pt(cz/n,ct/n,lado,f0),s=N[0]*(M[0]-A[0])+N[1]*(M[1]-A[1])+N[2]*(M[2]-A[2])<0?-1:1;
    for(const p of[A,B,C,D]){S.p.push(...p);S.n.push(N[0]*s,N[1]*s,N[2]*s);S.c.push(...cor);S.u.push(...(uv||[0,0]))}
    if(s>0)S.i.push(b,b+1,b+2,b,b+2,b+3);else S.i.push(b,b+2,b+1,b,b+3,b+2)}}
