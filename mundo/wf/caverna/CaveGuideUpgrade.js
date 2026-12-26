import{K,LAMP,aperto,superficie,fundo}from"./ArcticCaveConfig.js";import{FEIXE}from"./CaveGeometryAndIceUpgrade.js";
/* Evolui a guia que já existe: conduz por trechos, espera, aponta, agacha, tem a própria lanterna. E.extra roda depois da pose do kit e antes de gravar as juntas. */
const ROTA=[null,[[27,5.6],[35,8.6],[42,9.2],[45.2,9.4]],[[50,5.2],[57,1],[66,-5.4],[77,-10.4],[84,-9.6],[90.5,-8.6]],[[99,-7.6],[108,-8],[117,-5.6],[121,-3.5],[124.8,-.9]],[[128,1.4],[131,3.5],[134.5,5.4],[142,7.6],[149.5,6.5]]];
const giro=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export class CaveGuide{
  constructor(E,I,P,fala){this.E=E;this.I=I;this.P=P;this.fala=fala;this.ini=[E.a.position.x,E.a.position.z,E.ry];this.S0=E.s.gira;this.reset();E.extra=()=>this.pose()}
  reset(){const E=this.E;E.a.position.set(this.ini[0],0,this.ini[1]);E.ry=E.a.rotation.y=this.ini[2];E.leva=null;E.s.gira=this.S0;this.state="WAITING_AT_ENTRANCE";this.i=0;this.t=0;this.ab=0;this.pt=0;this.ofusca=0;this.gl=0;this.of=0;this.esp=0;this.avP=0;this.oi=0;this.l=0}
  /* segue para o próximo ponto */
  vai(){const E=this.E,p=ROTA[++this.i];this.state="LEADING";this.pt=0;E.s.gira=this.S0;E.leva={pts:p,i:0,v:1.3,longe:K.WAIT_FAR,perto:K.WAIT_NEAR,fim:()=>{E.ry=E.a.rotation.y;this.state="CHEGOU";this.t=0}}}
  explica(){const q=this.P.L[this.i];this.state=q.p.id==="squeeze"?"CROUCH_WARNING":q.p.id==="echo"?"CHAMBER_FINALE":"EXPLAINING_POI";this.t=0;this.pt=1;this.E.s.gira=0;this.q=q;this.fala(q.p.id)}
  segue(){if(this.state==="EXPLAINING_POI"||this.state==="CROUCH_WARNING"||this.state==="WAITING_AT_ENTRANCE")this.t=99}
  update(dt,x,z,d,lampH,falando,oi){const E=this.E,a=E.a.position,D=this.d=Math.hypot(x-a.x,z-a.z);this.px=x;this.pz=z;this.t+=dt;
    if(this.state==="WAITING_AT_ENTRANCE"){if(!this.oi&&x>3.2){this.oi=1;this.t=0;this.fala("mouth")}if(this.oi&&(this.t>2&&!falando&&D<11||this.t>20))this.vai()}
    else if(this.state==="LEADING"||this.state==="WAITING_PLAYER"){const G=E.leva;if(G){const w=G.esp;this.state=w?"WAITING_PLAYER":"LEADING";if(w){this.esp+=dt;if(this.esp>9&&!falando){this.esp=-40;this.fala("wait")}}else this.esp=Math.min(0,this.esp);if(!this.avP&&superficie(a.x,a.z)==="BLACK_ICE"&&!falando&&D<9){this.avP=1;this.fala("black")}}}
    else if(this.state==="CHEGOU"){if(D<6.5)this.explica()}
    else if(this.state!=="CHAMBER_FINALE"){if(this.t>3&&!falando&&D<9||this.t>40){if(this.i<4)this.vai()}}
    /* lanterna do jogador no rosto */
    if(this.gl>0)this.gl-=dt;if(this.ofusca<=0&&D<4&&D>.5&&lampH&&-Math.sin(this.E.a.rotation.y)*(x-a.x)-Math.cos(this.E.a.rotation.y)*(z-a.z)>.5*D){const hx=a.x-x,hy=1.62-lampH.y,hz=a.z-z,l=Math.hypot(hx,hy,hz);if((hx*d.x+hy*d.y+hz*d.z)/l>.985){this.of+=dt;if(this.of>.35){this.of=0;this.ofusca=5;if(!falando&&!(this.gl>0)){this.gl=75;this.fala("glare")}}}else this.of=0}if(this.ofusca>0)this.ofusca-=dt;
    /* luz da guia: aponta para o que ela mostra, para o caminho ou, suave, para quem ficou para trás */
    const C=FEIXE.c.value,F=FEIXE.d.value,q=this.pt&&this.q,yw=E.a.rotation.y,k=1-Math.exp(-6*dt),y=1.70-.62*this.ab;let dx=-Math.sin(yw),dy=-.16,dz=-Math.cos(yw),f=.9;if(q){dx=q.x-a.x;dy=q.y-y;dz=q.z-a.z;f=1.1}else if(this.state==="WAITING_PLAYER")f=.45;const n=Math.hypot(dx,dy,dz)||1;C.set(a.x,y,a.z,C.w+(f-C.w)*k);F.x+=(dx/n-F.x)*k;F.y+=(dy/n-F.y)*k;F.z+=(dz/n-F.z)*k;const m=Math.hypot(F.x,F.y,F.z)||1;F.x/=m;F.y/=m;F.z/=m;F.w=LAMP[0].o;FEIXE.n.value.y=LAMP[0].n;
    /* quanto de luz bate nela */
    if((this.l+=dt)>.1){this.l=0;const g=1-.62*fundo(a.x,a.z),A=FEIXE.a.value,B=FEIXE.b.value,vx=a.x-A.x,vy=1.2-A.y,vz=a.z-A.z,r=Math.hypot(vx,vy,vz)+.01,c=(vx*B.x+vy*B.y+vz*B.z)/r,w=A.w*Math.max(0,Math.min(1,(c-B.w)/(FEIXE.n.value.x-B.w)))/(1+.07*r+.016*r*r);this.A=this.A||[0,0,0];this.S=this.S||[0,0,0];const S=[.42,.62,.76],U=[.34,.46,.52];for(let i=0;i<3;i++){this.A[i]=S[i]*g+.42*w;this.S[i]=U[i]*g+.22*w}E.luz(this.A,this.S)}
    const al=aperto(a.x);this.ab+=(al-this.ab)*(1-Math.exp(-6*dt));this.dt=dt}
  pose(){const E=this.E,a=E.a,v=a.userData.av,w=this.ab,dt=this.dt||.016,L=v.legs,h=v.head.rotation,r=v.arms[1],l=v.arms[0];a.position.y=0;
    if(this.pt&&this.q&&!E.leva){const y=Math.atan2(a.position.x-this.q.x,a.position.z-this.q.z);a.rotation.y+=giro(y,a.rotation.y)*Math.min(1,dt*4);const s=.5+.5*Math.sin(this.t*.9),k=Math.min(1,this.t*1.6)*(.55+.45*s),e=Math.atan2(this.q.y-1.4,Math.hypot(this.q.x-a.position.x,this.q.z-a.position.z));r.p.rotation.x+=(1.45+e-r.p.rotation.x)*k;r.p.rotation.z+=(.06-r.p.rotation.z)*k;r.e.rotation.x+=(.12-r.e.rotation.x)*k;const g=Math.atan2(a.position.x-this.px,a.position.z-this.pz);h.y=Math.max(-.95,Math.min(.95,giro(g,a.rotation.y)))*(.35+.65*(1-s))}
    if(w>.01){const t=1.0*w;a.position.y=-.41*w;for(const q of L){q.p.rotation.x+=t;q.k.rotation.x-=2.0*w}v.tor.rotation.x=-.62*w;h.x+=.5*w}else if(this.w0)v.tor.rotation.x=0;this.w0=w>.01;
    if(this.ofusca>3.2){const k=Math.min(1,(5-this.ofusca)*6,(this.ofusca-3.2)*4);l.p.rotation.x+=(1.75-l.p.rotation.x)*k;l.p.rotation.z+=(-.35-l.p.rotation.z)*k;l.e.rotation.x+=(1.35-l.e.rotation.x)*k;h.y+=.55*k;h.x-=.18*k}}
  dispose(){this.E.extra=null;this.E.leva=null}}
