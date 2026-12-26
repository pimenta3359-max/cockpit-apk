import{K,LAMP,claridade}from"./ArcticCaveConfig.js";import{FEIXE}from"./CaveGeometryAndIceUpgrade.js";
/* Corpo do jogador na caverna: agachar, teto, lanterna com inércia, poeira de gelo e respiração. Nada é criado por quadro. */
export class CaveFirstPersonController{
  constructor(T,I,par){this.I=I;this.c=0;this.quer=0;this.forca=0;this.modo=0;this.i=1;this.o=LAMP[0].o;this.n=LAMP[0].n;this.ya=this.pi=0;this.v=new T.Vector3;this.d=new T.Vector3(1,0,0);this.h={point:new T.Vector3,dist:99,face:0};this.tR=0;this.teto=30;this.alt=1.7;this.fase=0;this.pas=0;this.res=0;this.bi=0;
    const N=this.N=K.DUST+K.BREATH,g=this.g=new T.BufferGeometry,u=new Float32Array(N*8),ix=new Uint16Array(N*6);for(let i=0;i<N;i++){u.set([0,0,1,0,1,1,0,1],i*8);const b=i*4;ix.set([b,b+1,b+2,b,b+2,b+3],i*6)}this.p=new Float32Array(N*12);this.k=new Uint8Array(N*12);this.q=new Float32Array(N*7);for(let i=0;i<K.DUST;i++){const o=i*7;this.q[o]=(Math.random()-.5)*11;this.q[o+1]=Math.random()*3.6;this.q[o+2]=(Math.random()-.5)*11;this.q[o+3]=Math.random()*6.28;this.q[o+4]=.004+Math.random()*.007}
    this.aP=new T.BufferAttribute(this.p,3);this.aC=new T.BufferAttribute(this.k,3,true);this.aP.usage=this.aC.usage=T.DynamicDrawUsage;g.setAttribute("position",this.aP);g.setAttribute("uv",new T.BufferAttribute(u,2));g.setAttribute("color",this.aC);g.setIndex(new T.BufferAttribute(ix,1));
    const S=32,D=new Uint8Array(S*S*4);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const r=Math.hypot(x-15.5,y-15.5)/15.5,o=(y*S+x)*4,w=Math.max(0,1-r);D[o]=D[o+1]=D[o+2]=255*w*w;D[o+3]=255}this.x=new T.DataTexture(D,S,S,T.RGBAFormat);this.x.magFilter=this.x.minFilter=T.LinearFilter;this.x.needsUpdate=true;
    this.m=new T.MeshBasicMaterial({map:this.x,vertexColors:true,fog:false,transparent:true,blending:T.AdditiveBlending,depthWrite:false});const q=this.mesh=new T.Mesh(g,this.m);q.frustumCulled=false;q.renderOrder=8;q.name="ar132";par.add(q)}
  cicla(){this.modo=(this.modo+1)%3;return LAMP[this.modo]}
  /* 0 em pé, 1 agachado. Só levanta se couber */
  agacha(){this.quer=this.quer?0:1}
  get baixo(){return this.c>.5}
  bate(x,z,x0,z0){const r=K.RADIUS,y=this.alt-.30,I=this.I,a=Math.min(I.dist(x,.5,z,r),I.dist(x,y,z,r));if(a>=r)return false;const b=Math.min(I.dist(x0,.5,z0,r),I.dist(x0,y,z0,r));return a<=b}
  update(dt,E){const I=this.I,mx=E.x+E.vx*.55,mz=E.z+E.vz*.55;this.teto=Math.min(I.checkCeilingClearance(E.x,E.z),I.checkCeilingClearance(mx,mz));this.forca=this.teto<K.ASSIST?1:this.teto>K.CEILING?0:this.forca;const al=E.sentado?0:this.quer||this.forca?1:0;this.c+=(al-this.c)*(1-Math.exp(-7*dt));if(Math.abs(al-this.c)<.002)this.c=al;this.alt=K.STAND+(K.CROUCH-K.STAND)*this.c;
    /* lanterna: segue o olhar com atraso de cabeça */
    const l=1-Math.exp(-11*dt),L=LAMP[this.modo],s=1-Math.exp(-9*dt);let dy=E.yaw-this.ya;dy=Math.atan2(Math.sin(dy),Math.cos(dy));if(Math.abs(dy)>2.4)this.ya=E.yaw;else this.ya+=dy*l;this.pi+=(E.pitch-this.pi)*l;this.i+=(L.i-this.i)*s;this.o+=(L.o-this.o)*s;this.n+=(L.n-this.n)*s;
    const cp=Math.cos(this.pi),d=this.d.set(-Math.sin(this.ya)*cp,Math.sin(this.pi)-.02,-Math.cos(this.ya)*cp).normalize(),y=E.olho+.10,A=FEIXE.a.value,B=FEIXE.b.value;A.set(E.x,y,E.z,this.i);B.set(d.x,d.y,d.z,this.o);FEIXE.n.value.x=this.n;this.y=y;
    if((this.tR+=dt)>.1){this.tR=0;this.v.set(E.x,y,E.z);if(!I.raycastCave(this.v,d,40,this.h)){this.h.dist=99;this.h.point.copy(d).multiplyScalar(40).add(this.v)}}
    /* poeira e vapor */
    const P=this.p,C=this.k,Q=this.q,cy=Math.cos(E.yaw),sy=Math.sin(E.yaw),pc=Math.cos(E.pitch),ps=Math.sin(E.pitch),ux=ps*sy,uy=pc,uz=ps*cy;this.fase+=dt;
    if(E.frio&&(this.res+=dt)>(E.corre?2.1:3.4))this.res=0;const sopra=E.frio&&!E.fora&&this.res<.8;if(sopra&&(this.te=(this.te||0)+dt)>.09){this.te=0;const o=(K.DUST+this.bi)*7;this.bi=(this.bi+1)%K.BREATH;Q[o]=E.x-sy*pc*.34;Q[o+1]=E.olho-.16+ps*.3;Q[o+2]=E.z-cy*pc*.34;Q[o+3]=1.5;Q[o+4]=-sy*.42+(Math.random()-.5)*.08;Q[o+5]=.10;Q[o+6]=-cy*.42+(Math.random()-.5)*.08}
    for(let i=0;i<this.N;i++){const o=i*7;let x,yy,z,r,k;if(i<K.DUST){const f=this.fase*.23+Q[o+3];x=Q[o]+=Math.sin(f)*.045*dt;yy=Q[o+1]-=.018*dt;z=Q[o+2]+=Math.cos(f*1.3)*.045*dt;let a=x-E.x,b=z-E.z;if(a>5.5)Q[o]-=11;else if(a<-5.5)Q[o]+=11;if(b>5.5)Q[o+2]-=11;else if(b<-5.5)Q[o+2]+=11;if(yy<.05)Q[o+1]=3.6;x=Q[o];yy=Q[o+1];z=Q[o+2];a=x-E.x;b=z-E.z;const c=yy-y,D=Math.sqrt(a*a+b*b+c*c)+.01,q=(a*d.x+c*d.y+b*d.z)/D;r=Q[o+4]*(.7+.3*Math.sin(f*9));k=D<.7?0:Math.min(1,(.9*this.i*Math.max(0,Math.min(1,(q-this.o)/(this.n-this.o)))/(1+.12*D*D)+.16*claridade(x,z)))}
      else{let v=Q[o+3];if(v>0){v=Q[o+3]-=dt;Q[o]+=Q[o+4]*dt;Q[o+1]+=Q[o+5]*dt;Q[o+2]+=Q[o+6]*dt;Q[o+4]*=1-1.1*dt;Q[o+6]*=1-1.1*dt}const g=v>0?1-v/1.5:1;x=Q[o];yy=Q[o+1];z=Q[o+2];r=.045+.17*g;k=v>0?.095*(1-g)*Math.min(1,g*7):0}
      const b=i*12,X=cy*r,Z=-sy*r,w=k*255;for(let j=0;j<4;j++){const e=j===1||j===2?1:-1,h=j>1?r:-r,n=b+j*3;P[n]=x+e*X+h*ux;P[n+1]=yy+h*uy;P[n+2]=z+e*Z+h*uz;C[n]=w*.82;C[n+1]=w*.94;C[n+2]=w}}
    this.aP.needsUpdate=this.aC.needsUpdate=true}
  apaga(){FEIXE.a.value.w=0;FEIXE.c.value.w=0}
  dispose(){this.mesh.parent&&this.mesh.parent.remove(this.mesh);this.g.dispose();this.m.dispose();this.x.dispose();this.apaga()}}
