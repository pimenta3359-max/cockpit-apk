import{K,PLATOS}from"./ArcticClimbConfig.js";
const ru=(x,y,z)=>Math.sin(x*1.7+y*2.3)*Math.sin(z*1.9-x*.7)*.5+Math.sin(x*4.1-z*3.3+y)*.28+Math.sin(y*6.7+x*5.1+z*4.7)*.22,lim=(v,a,b)=>v<a?a:v>b?b:v,sm=t=>(t=lim(t,0,1),t*t*(3-2*t));
/* a mesma conta pinta a parede e responde ao golpe: o que se vê é o que se pega */
const rocha=(y,z)=>ru(z*.11+1.3,y*.075,5.1)+.35*ru(z*.4,y*.31,2),oca=(y,z)=>ru(z*.62+3,y*.5,9.2),fenda=(y,z)=>Math.abs(ru(z*.35,y*.22,1.7));
export function tipo(y,z,ny){if(ny>.848)return"LEDGE";if(ny>.68)return"SNOW";if(rocha(y,z)>.62)return"BASALT_ROCK";return oca(y,z)>.60?"BRITTLE_ICE":"BLUE_ICE"}
export function pega(t,y,z){const f=fenda(y,z);return t==="BLUE_ICE"?.78+.2*(1-f):t==="SNOW"||t==="LEDGE"?.7:t==="BRITTLE_ICE"?.42:f<.10?.8:.12}
/* cor por vértice: neve nos platôs, gelo azul, casca esbranquiçada e basalto escuro, com as fendas mais fundas */
export function pinta(c,y,z,ny,alem){if(alem)return c;const t=tipo(y,z,ny),r=sm((rocha(y,z)-.50)/.16),o=sm((oca(y,z)-.48)/.18)*(1-r),n=sm((ny-.5)/.3),f=1-.34*(1-sm(fenda(y,z)/.16));void t;const q=.5+.5*ru(z*1.9,y*1.7,3);
  for(let i=0;i<3;i++){let v=c[i];v+=([.80,.90,.96][i]-v)*o*.62;v+=([.135,.14,.16][i]*(.75+.6*q)-v)*r;v=v*f;c[i]=v+([.95,.98,1][i]-v)*n}return c}
/* Subdivide a grade original (a forma grande não muda) e acrescenta o relevo que se escala: saliências, sulcos e platôs */
export function refina(V,nx,ny,extra){const C0=nx+1,B0=18,B1=26,cs=[],ls=[],P=[];for(let i=0;i<nx;i++){const n=i>=B0&&i<B1?8:1;for(let k=0;k<n;k++)cs.push(i+k/n)}cs.push(nx);for(let j=0;j<ny;j++)for(let k=0;k<9;k++)ls.push(j+k/9);for(let j=ny;j<ny+extra;j++)ls.push(j);ls.push(ny+extra);
  /* Catmull-Rom nas duas direções: curva contínua que passa pelos pontos originais */
  const at=(i,j,d)=>V[lim(j,0,ny+extra)*C0+lim(i,0,nx)][d],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  for(const v of ls){const j=Math.floor(v),t=v-j;for(const u of cs){const i=Math.floor(u),s=u-i,q=[0,0,0];for(let d=0;d<3;d++){const L=[];for(let m=-1;m<3;m++)L.push(s?cr(at(i-1,j+m,d),at(i,j+m,d),at(i+1,j+m,d),at(i+2,j+m,d),s):at(i,j+m,d));q[d]=t?(j>=ny-1?L[1]+(L[2]-L[1])*t:cr(L[0],L[1],L[2],L[3],t)):L[1]}
      if(v<=ny){const y=q[1],z=q[2],b=sm((17.5-Math.abs(z))/5),bd=Math.min(1,v/2,(ny-v)/1.2+.15);let dx=-(.20*ru(z*.55,y*.48,3)+.10*ru(z*1.5,y*1.3,7)-.30*(1-sm(fenda(y,z)/.12)))*b*bd;
        for(const[zk,yk,w,pr]of PLATOS){const h=yk-y,l=Math.exp(-Math.pow(Math.abs(z-zk)/w,6));if(h>-.7&&h<5.5&&l>.01)dx-=pr*l*(h>=0?1-sm(h/5.5):0)}q[0]+=dx}P.push(q)}}
  return{V:P,nx:cs.length-1,n0:ls.length-1-extra,ny:ls.length-1}}
/* gelo de perto: película de cristais, bolhas e trincas finas sobre a faixa de escalada, ligada só durante a subida.
   Usa o mesmo programa do gelo (mapa + cor por vértice); a textura nasce de números, sem canvas */
export function pelicula(T,M,mat,par){const P=M.p,Q=M.i,mp=new Int32Array(P.length/3).fill(-1),v=[],u=[],c=[],ix=[];for(let k=0;k<Q.length;k+=3){let ok=true;for(let j=0;j<3;j++){const a=Q[k+j]*3;if(Math.abs(P[a+2])>15.2||P[a+1]<-2||P[a+1]>100||a>=M.nw*3)ok=false}if(!ok)continue;for(let j=0;j<3;j++){const a=Q[k+j];let n=mp[a];if(n<0){n=mp[a]=v.length/3;const y=P[a*3+1],z=P[a*3+2];v.push(P[a*3],y,z);u.push(z/.9,(y-P[a*3]*.35)/.9);const r=sm((rocha(y,z)-.50)/.16);c.push(1-.78*r,1-.76*r,1-.72*r)}ix.push(n)}}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setAttribute("uv",new T.Float32BufferAttribute(u,2));g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.setIndex(ix);
  const N=256,d=new Uint8Array(N*N*4),w=(x,y,f,s)=>{/* ruído que emenda nas bordas */const X=x/N*f,Y=y/N*f,i=Math.floor(X),j=Math.floor(Y),a=sm(X-i),b=sm(Y-j),h=(p,q)=>{const m=Math.sin(((p%f+f)%f)*127.1+((q%f+f)%f)*311.7+s)*43758.545;return m-Math.floor(m)};return(h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4,a=w(x,y,8,1),b=w(x,y,32,2),e=w(x,y,128,3),t=w(x,y,5,7),r1=1-Math.min(1,Math.abs(w(x+18*b,y+18*a,7,11)-.5)*26),r2=1-Math.min(1,Math.abs(w(x+10*b,y,15,19)-.5)*18),gr=Math.pow(b*.55+e*.45,3)*1.5*sm((t-.25)/.5),bo=e>.93&&t<.5?.55:0;const luz=Math.max(gr,r1*.34*(.35+a),r2*.17,bo),som=sm((a-.62)/.3)*.30*(1-gr);const al=Math.min(1,luz+som),k=al>0?luz/al:1;d[o]=255*(.10+.86*k);d[o+1]=255*(.30+.68*k);d[o+2]=255*(.48+.52*k);d[o+3]=255*al*.85}
  const x=new T.DataTexture(d,N,N,T.RGBAFormat);x.wrapS=x.wrapT=T.RepeatWrapping;x.magFilter=T.LinearFilter;x.minFilter=T.LinearMipmapLinearFilter;x.generateMipmaps=true;if(mat.map){x.encoding=mat.map.encoding;x.anisotropy=mat.map.anisotropy}x.needsUpdate=true;
  const m=mat.clone();m.map=x;m.color=mat.color;m.transparent=true;m.depthWrite=false;m.polygonOffset=true;m.polygonOffsetFactor=m.polygonOffsetUnits=-2;m.onBeforeCompile=mat.onBeforeCompile;const q=new T.Mesh(g,m);q.name="pelicula132";q.renderOrder=3;q.visible=false;par.add(q);q.tira=()=>{par.remove(q);g.dispose();x.dispose();m.dispose()};return q}
/* consultas no gelo: árvore de colisão própria, sem tocar no raycast do jogo */
export class MountainSurface{
  constructor(T,M,bvh){const t0=performance.now(),g=this.g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(M.p,3));g.setIndex(new T.BufferAttribute(M.i,1));this.b=new bvh.MeshBVH(g,{maxLeafTris:8});this.ms=performance.now()-t0;this.ray=new T.Ray;this.a=new T.Vector3;this.e1=new T.Vector3;this.e2=new T.Vector3;this.tg={point:new T.Vector3,distance:0,faceIndex:0};this.n=0;this.gasto=0;this.lado=T.DoubleSide;this.tri=M.i.length/3;
    this.h={point:new T.Vector3,normal:new T.Vector3,dist:0,type:"",grip:0,slope:0};this.quebra=new Float32Array(48);this.iq=0}
  normal(f,out){const I=this.g.index.array,P=this.g.attributes.position.array,a=I[f*3]*3,b=I[f*3+1]*3,c=I[f*3+2]*3;this.e1.set(P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]);this.e2.set(P[c]-P[a],P[c+1]-P[a+1],P[c+2]-P[a+2]);out.crossVectors(this.e1,this.e2).normalize();if(out.x>.2&&out.y<.5||out.y<-.8)out.negate();return out}
  raycastWall(o,d,max,h){const t=performance.now();this.ray.origin.copy(o);this.ray.direction.copy(d);const q=this.b.raycastFirst(this.ray,this.lado);this.gasto+=performance.now()-t;this.n++;if(!q||q.distance>max)return false;h.point.copy(q.point);h.dist=q.distance;this.normal(q.faceIndex,h.normal);this.querySurfaceAt(h.point,h.normal,h);return true}
  closestSurfacePoint(p,out,max){const t=performance.now(),q=this.b.closestPointToPoint(p,this.tg,0,max===undefined?Infinity:max);this.gasto+=performance.now()-t;this.n++;if(!q)return false;out.point.copy(this.tg.point);out.dist=this.tg.distance;this.normal(this.tg.faceIndex,out.normal);return true}
  querySurfaceAt(p,n,h){h.slope=Math.acos(lim(n.y,-1,1))*57.2958;h.type=tipo(p.y,p.z,n.y);h.grip=pega(h.type,p.y,p.z);if(h.type==="BRITTLE_ICE"&&this.solto(p))h.grip=.66;h.altitudeM=p.y;return h}
  /* casca já derrubada: embaixo dela o gelo é bom */
  solto(p){const Q=this.quebra;for(let i=0;i<48;i+=3)if(Q[i+2]&&Math.abs(Q[i]-p.y)<.32&&Math.abs(Q[i+1]-p.z)<.32)return true;return false}
  derruba(p){const i=this.iq;this.quebra[i]=p.y;this.quebra[i+1]=p.z;this.quebra[i+2]=1;this.iq=(i+3)%48}
  /* parte de gelo, casca e rocha na faixa de escalada */
  mistura(){const c={BLUE_ICE:0,BRITTLE_ICE:0,BASALT_ROCK:0};let n=0;for(let y=2;y<98;y+=.7)for(let z=-10;z<=10;z+=.7){c[tipo(y,z,0)]++;n++}for(const k in c)c[k]=Math.round(c[k]/n*100);return c}
  media(){const m=this.n?this.gasto/this.n:0;return m}
  dispose(){this.g.dispose();this.b=null;this.g=null}}
