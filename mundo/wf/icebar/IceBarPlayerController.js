import{SALAS,TUNEIS,LONA,DOMO,PORTA,SAIDA,DEGRAUS,FL,K}from"./WolfsFangBarConfig.js";
const H=Math.hypot,P=2.5;
/* ponto mais perto de um túnel: [distância lateral, chão] */
const Rt=[0,0];
function tunel(t,x,z){let m=1e9,y=0;const p=t.p;for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],dx=b[0]-a[0],dz=b[1]-a[1];let k=((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz);k=k<0?0:k>1?1:k;const d=H(x-a[0]-dx*k,z-a[1]-dz*k);if(d<m){m=d;y=a[2]+(b[2]-a[2])*k}}Rt[0]=m;Rt[1]=y;return m}
const nor=(q,v)=>Math.pow(Math.pow(Math.abs(q),P)+Math.pow(Math.max(0,v),P),1/P);
/* distância (aproximada) até o gelo: negativa dentro do salão */
export function campo(x,y,z){let d=9;for(const s of SALAS){const q=H((x-s.x)/s.rx,(z-s.z)/s.rz);if(q>1.5)continue;const e=(nor(q,(y-s.y)/s.h)-1)*Math.min(s.rx,s.rz,s.h)*.92;d=junta(d,e)}for(const t of TUNEIS){if(tunel(t,x,z)>t.w+1)continue;const e=(nor(Rt[0]/t.w,(y-Rt[1])/t.h)-1)*t.w;d=junta(d,e)}return d}
const junta=(a,b)=>{const k=.22,h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
/* chão do desenho: mistura as alturas de quem está perto */
export function solo(x,z){let y=0,w=0;for(const s of SALAS){const q=H((x-s.x)/s.rx,(z-s.z)/s.rz),k=Math.max(0,1.12-q);if(k>0){w+=k*4;y+=s.y*k*4}}for(const t of TUNEIS){const d=tunel(t,x,z),k=Math.max(0,1.25-d/t.w);if(k>0){w+=k*6;y+=Rt[1]*k*6}}return w?y/w:FL}
/* corredor de lona e domo */
export function morno(x,z){const a=Math.min(LONA.w-Math.abs(x-LONA.x),z-LONA.z0+.5,LONA.z1+.6-z),b=DOMO.r-.22-H(x-DOMO.x,z-DOMO.z);return Math.max(a,b)}
export const folga=(x,z)=>Math.max(-campo(x,solo(x,z)+.9,z),morno(x,z));
export function zona(x,z){if(z>-3.4&&x<-8.2)return 5;if(z>1.95)return z>5.6?0:1;if(x>-4.4&&z>-1.7)return 1;if(x>-4.6)return 2;return x>-8.2?3:4}
/* chão em que se pisa, com os degraus */
export function piso(x,z){if(x<-3||z<-.4)return FL;if(z>2.12)return 0;for(const d of DEGRAUS)if(z>d[1]-.16)return d[2];return FL}
/* teto sobre a cabeça */
export function teto(x,z){if(z>5.72)return 1.55;if(x<-10&&z>-4.05&&z<-3.2)return 1.55;if(morno(x,z)>-campo(x,FL+.9,z))return z<LONA.z1?LONA.h:2.6;const f=piso(x,z);let a=.9,b=3.6;for(let i=0;i<7;i++){const m=(a+b)/2;if(campo(x,f+m,z)<0)a=m;else b=m}return a}
/* Corpo: agacha sozinho nas portas baixas, cristais no ar frio e vapor da respiração. Um desenho só, nada criado por quadro. */
export class IceBarPlayerController{
  constructor(T,par){this.c=0;this.quer=0;this.forca=0;this.res=0;this.te=0;this.bi=0;this.f=0;this.frio=1;this.teto=3;this.r=0;
    const N=this.N=K.FRIO+K.VAPOR,g=this.g=new T.BufferGeometry,u=new Float32Array(N*8),ix=new Uint16Array(N*6);for(let i=0;i<N;i++){u.set([0,0,1,0,1,1,0,1],i*8);const b=i*4;ix.set([b,b+1,b+2,b,b+2,b+3],i*6)}this.p=new Float32Array(N*12);this.k=new Uint8Array(N*12);this.q=new Float32Array(N*7);for(let i=0;i<K.FRIO;i++){const o=i*7;this.q[o]=(Math.random()-.5)*7;this.q[o+1]=Math.random()*2.4;this.q[o+2]=(Math.random()-.5)*7;this.q[o+3]=Math.random()*6.28;this.q[o+4]=.004+Math.random()*.005}
    this.aP=new T.BufferAttribute(this.p,3);this.aC=new T.BufferAttribute(this.k,3,true);this.aP.usage=this.aC.usage=T.DynamicDrawUsage;g.setAttribute("position",this.aP);g.setAttribute("uv",new T.BufferAttribute(u,2));g.setAttribute("color",this.aC);g.setIndex(new T.BufferAttribute(ix,1));
    const S=32,D=new Uint8Array(S*S*4);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const w=Math.max(0,1-H(x-15.5,y-15.5)/15.5),o=(y*S+x)*4;D[o]=D[o+1]=D[o+2]=255*w*w;D[o+3]=255}this.x=new T.DataTexture(D,S,S,T.RGBAFormat);this.x.magFilter=this.x.minFilter=T.LinearFilter;this.x.needsUpdate=true;
    this.m=new T.MeshBasicMaterial({map:this.x,vertexColors:true,fog:false,transparent:true,blending:T.AdditiveBlending,depthWrite:false});const q=this.mesh=new T.Mesh(g,this.m);q.frustumCulled=false;q.renderOrder=8;q.name="ar133";par.add(q)}
  agacha(){this.quer=this.quer?0:1}
  get baixo(){return this.c>.5}
  update(dt,E){this.r+=dt;if(this.r>.05){this.r=0;this.teto=Math.min(teto(E.x,E.z),teto(E.x+E.vx*.4,E.z+E.vz*.4))}this.forca=this.teto<K.ASSIST?1:this.teto>K.CEILING?0:this.forca;const al=E.sentado?0:this.quer||this.forca?1:0;this.c+=(al-this.c)*(1-Math.exp(-7*dt));if(Math.abs(al-this.c)<.002)this.c=al;
    const fr=E.zona===5?0:1;this.frio+=(fr-this.frio)*(1-Math.exp(-2.5*dt));this.f+=dt;const P=this.p,C=this.k,Q=this.q,cy=Math.cos(E.yaw),sy=Math.sin(E.yaw),pc=Math.cos(E.pitch),ps=Math.sin(E.pitch),ux=ps*sy,uy=pc,uz=ps*cy,F=this.frio,ch=piso(E.x,E.z);
    if((this.res+=dt)>3.6)this.res=0;if(fr&&!E.fora&&this.res<.7&&(this.te+=dt)>.1){this.te=0;const o=(K.FRIO+this.bi)*7;this.bi=(this.bi+1)%K.VAPOR;Q[o]=E.x-sy*pc*.34;Q[o+1]=E.olho-.16+ps*.3;Q[o+2]=E.z-cy*pc*.34;Q[o+3]=1.5;Q[o+4]=-sy*.4;Q[o+5]=.1;Q[o+6]=-cy*.4}
    for(let i=0;i<this.N;i++){const o=i*7;let x,y,z,r,k;if(i<K.FRIO){const f=this.f*.25+Q[o+3];Q[o]+=Math.sin(f)*.04*dt;Q[o+1]-=.02*dt;Q[o+2]+=Math.cos(f*1.3)*.04*dt;const a=Q[o]-E.x,b=Q[o+2]-E.z;if(a>3.5)Q[o]-=7;else if(a<-3.5)Q[o]+=7;if(b>3.5)Q[o+2]-=7;else if(b<-3.5)Q[o+2]+=7;if(Q[o+1]<.05)Q[o+1]=2.4;x=Q[o];y=ch+Q[o+1];z=Q[o+2];r=Q[o+4]*(.7+.3*Math.sin(f*9));k=.42*F*(.5+.5*Math.sin(f*7))}
      else{let v=Q[o+3];if(v>0){v=Q[o+3]-=dt;Q[o]+=Q[o+4]*dt;Q[o+1]+=Q[o+5]*dt;Q[o+2]+=Q[o+6]*dt;Q[o+4]*=1-1.1*dt;Q[o+6]*=1-1.1*dt}const g=v>0?1-v/1.5:1;x=Q[o];y=Q[o+1];z=Q[o+2];r=.045+.16*g;k=v>0?.09*(1-g)*Math.min(1,g*7)*F:0}
      const b=i*12,X=cy*r,Z=-sy*r,w=k*255;for(let j=0;j<4;j++){const e=j===1||j===2?1:-1,h=j>1?r:-r,n=b+j*3;P[n]=x+e*X+h*ux;P[n+1]=y+h*uy;P[n+2]=z+e*Z+h*uz;C[n]=w*.82;C[n+1]=w*.94;C[n+2]=w}}this.aP.needsUpdate=this.aC.needsUpdate=true}
  dispose(){this.mesh.parent&&this.mesh.parent.remove(this.mesh);this.g.dispose();this.m.dispose();this.x.dispose()}}
