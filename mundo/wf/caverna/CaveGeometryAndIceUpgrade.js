import{fundo,superficie,CLARABOIAS}from"./ArcticCaveConfig.js";
/* Luz de lanterna sem luz de cena: as duas lanternas (jogador e guia) são números dentro do material de gelo. Contagem de luzes sempre zero. */
export const FEIXE={a:{value:null},b:{value:null},c:{value:null},d:{value:null},n:{value:null}};
const f=v=>v.toFixed(4);
const VT="varying vec3 vPf,vEf;\nvoid main(){",VB="#include <begin_vertex>\nvPf=position;\n#ifdef USE_INSTANCING\nvPf=(instanceMatrix*vec4(position,1.)).xyz;\n#endif\n{float q=clamp((vPf.x-5.)/105.,0.,1.),z=0.;"+CLARABOIAS.map(c=>"{vec2 w=vPf.xz-vec2("+f(c[0])+","+f(c[1])+");z+=exp(-dot(w,w)/"+f(c[2])+");}").join("")+"q*=1.-.72*min(1.,z);vEf=mix(vec3(1.),vec3(.17,.29,.52),q);}",
FT="varying vec3 vPf,vEf;uniform vec4 uLa,uLb,uLc,uLd;uniform vec2 uLn;float feixe(vec4 P,vec4 D,float n){vec3 v=vPf-P.xyz;float d=max(length(v),.05);return P.w*(smoothstep(D.w,n,dot(v,D.xyz)/d)+.05)/(1.+.07*d+.016*d*d);}\nvoid main(){",
FC="vec3 bL=diffuseColor.rgb;\n#include <color_fragment>\n{vec3 cL=diffuseColor.rgb;float l=feixe(uLa,uLb,uLn.x)+feixe(uLc,uLd,uLn.y);l*=1.-.80*smoothstep(.25,.85,dot(cL*vEf,vec3(.333)));diffuseColor.rgb=cL*vEf+(cL*.95+bL*vec3(.03,.05,.07))*l*vec3(1.,.97,.90)+pow(bL.g,7.)*l*vec3(.13,.16,.18);}";
export function lanterna(T,m){const F=FEIXE;if(!F.a.value){F.a.value=new T.Vector4(0,1.7,0,0);F.b.value=new T.Vector4(1,0,0,.8);F.c.value=new T.Vector4(0,1.7,0,0);F.d.value=new T.Vector4(1,0,0,.8);F.n.value=new T.Vector2(.97,.97)}
  m.onBeforeCompile=feixe132;m.customProgramCacheKey=()=>"feixe132";return m}
function feixe132(s){const u=s.uniforms;u.uLa=FEIXE.a;u.uLb=FEIXE.b;u.uLc=FEIXE.c;u.uLd=FEIXE.d;u.uLn=FEIXE.n;s.vertexShader=s.vertexShader.split("void main() {").join(VT).split("#include <begin_vertex>").join(VB);s.fragmentShader=s.fragmentShader.split("void main() {").join(FT).split("#include <color_fragment>").join(FC)}
/* consultas no gelo: árvore própria sobre a malha que já existe (só o índice é copiado, porque a árvore o reordena) */
export class CaveIce{
  constructor(T,mesh,bvh){const t0=performance.now(),g=this.g=new T.BufferGeometry,G=mesh.geometry;g.setAttribute("position",G.attributes.position);g.setIndex(new T.BufferAttribute(G.index.array.slice(),1));this.b=new bvh.MeshBVH(g,{maxLeafTris:8});this.ms=performance.now()-t0;this.tri=G.index.count/3;this.ray=new T.Ray;this.v=new T.Vector3;this.tg={point:new T.Vector3,distance:0,faceIndex:0};this.h={point:new T.Vector3,dist:0,face:0};this.lado=T.DoubleSide;this.n=0;this.gasto=0;this.cima=new T.Vector3(0,1,0)}
  getCaveDepthAt(x,z){return fundo(x,z)}
  classifyFloorSurface(x,z){return superficie(x,z)}
  raycastCave(o,d,max,h){const t=performance.now();this.ray.origin.copy(o);this.ray.direction.copy(d);const q=this.b.raycastFirst(this.ray,this.lado);this.gasto+=performance.now()-t;this.n++;if(!q||q.distance>max)return false;h.point.copy(q.point);h.dist=q.distance;h.face=q.faceIndex;return true}
  /* altura livre em cima de um ponto do chão */
  checkCeilingClearance(x,z){this.v.set(x,.42,z);return this.raycastCave(this.v,this.cima,30,this.h)?this.h.point.y:30}
  dist(x,y,z,max){const t=performance.now();this.v.set(x,y,z);const q=this.b.closestPointToPoint(this.v,this.tg,0,max);this.gasto+=performance.now()-t;this.n++;return q&&this.tg.distance<max?this.tg.distance:max}
  media(){return this.n?this.gasto/this.n:0}
  dispose(){this.g.dispose();this.g=this.b=null}}
/* bolhas de ar na parede e cristais da entrada: um desenho só, colados onde o raio bate no gelo */
export function cristais(T,I,mat,par,R){const p=[],u=[],c=[],ix=[],o=new T.Vector3,d=new T.Vector3,h=I.h,a=new T.Vector3,b=new T.Vector3,n=new T.Vector3;
  const gota=(P,N,r,ch,co)=>{a.set(N.y,N.z,-N.x).cross(N).normalize();b.crossVectors(N,a);const k=p.length/3,m=6,vert=(x,y,z,f)=>{p.push(P.x+a.x*x+b.x*y+N.x*z,P.y+a.y*x+b.y*y+N.y*z,P.z+a.z*x+b.z*y+N.z*z);u.push(.5,.5);c.push(co[0]*f,co[1]*f,co[2]*f)};vert(0,0,ch,1.25);for(let i=0;i<m;i++){const t=i/m*6.283;vert(Math.cos(t)*r,Math.sin(t)*r,.004,i<3?1:.62)}for(let i=0;i<m;i++)ix.push(k,k+1+i,k+1+(i+1)%m)};
  const norma=f=>{const G=I.g.index.array,Q=I.g.attributes.position.array,A=G[f*3]*3,B=G[f*3+1]*3,C=G[f*3+2]*3;a.set(Q[B]-Q[A],Q[B+1]-Q[A+1],Q[B+2]-Q[A+2]);b.set(Q[C]-Q[A],Q[C+1]-Q[A+1],Q[C+2]-Q[A+2]);n.crossVectors(a,b).normalize();if(n.dot(d)>0)n.negate()};
  const jorra=(ox,oy,oz,yaw,ab,alt,q,f)=>{for(let i=0;i<q;i++){const y=yaw+(R()+R()-1)*ab,e=(R()+R()-1)*alt;o.set(ox,oy,oz);d.set(Math.sin(y)*Math.cos(e),Math.sin(e),Math.cos(y)*Math.cos(e));if(!I.raycastCave(o,d,16,h)||h.point.y<.25)continue;norma(h.face);f(h.point)}};
  let alvo=null;o.set(45.6,1.55,9);d.set(.12,0,1).normalize();if(I.raycastCave(o,d,16,h))alvo=[h.point.x,h.point.y,h.point.z];
  jorra(45.6,1.6,alvo?alvo[2]-2.6:9,.12,.95,.62,230,P=>gota(P,n,.010+R()*R()*.05,.008+R()*.012,[.86,.97,1]));
  for(const s of[0,Math.PI])for(const x of[1.6,3.4,5.2])jorra(x,1.5,.2,s,.7,1.0,34,P=>gota(P,n,.012+R()*.02,.05+R()*.09,[.97,1,1]));
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(u,2));g.setAttribute("color",new T.BufferAttribute(new Uint8Array(c.map(q=>Math.min(255,Math.round(q*255)))),3,true));g.setIndex(ix);const m=new T.Mesh(g,mat);m.name="cristais132";par.add(m);return alvo}
