import{ZONA,OBRAS,PORTA,SAIDA,FL,K}from"./WolfsFangBarConfig.js";
import{IceBarPlayerController,campo,morno,piso,zona,solo}from"./IceBarPlayerController.js";
import{folha,AR}from"./IceBarArchitectureBuilder.js";
import{IceBarInteractions}from"./IceBarInteractionsAndBartender.js";
import{IceBarAcoustic}from"./IceBarAcousticEngine.js";
import{Obra,assa,malhas}from"../kit.js";
import{BAKED_LED_EMITTERS,AMB}from"./WolfsFangBarConfig.js";
export{zona,piso};
/* Junta tudo. Nasce com a sala, atrás da tela de carregamento; entra() e sai() a cada visita. */
export class IceBarManager{
  constructor(C,G,gente){this.C=C;this.G=G;this.ev=new EventTarget;this.pc=new IceBarPlayerController(C.T,G);this.in=new IceBarInteractions;this.au=new IceBarAcoustic;this.gente=gente;this.on=0;this.a=0;this.ab=0;this.t=0;this.hud=0;this.z=1;this.w={kt:0,tempC:-12,neve:0};this.x=0;this.zz=4;this.E={x:0,z:0,vx:0,vz:0,yaw:0,pitch:0,olho:1.7,sentado:false,fora:false,zona:1};this.Q={zona:1,vento:0,t:0};this.H={zoneId:1,zoneLabel:"",tempC:0,holdingDrink:"",isSeated:false,isCrouching:false,promptTarget:"",discoveredArtCount:0,totalArtCount:OBRAS.length}}
  /* folha da porta do domo: abre sozinha quando alguém chega */
  async porta(M,pausa){const o=new Obra;o.em(PORTA.x-AR,PORTA.z,0,()=>folha(o),FL);await assa(o,BAKED_LED_EMITTERS,AMB,null,pausa,{luz:1});const m=o.s;for(const k in m){const p=m[k].p;for(let i=0;i<p.length;i+=3){p[i]-=PORTA.x-AR;p[i+1]-=FL;p[i+2]-=PORTA.z}}const g=this.fo=new this.C.T.Group;g.name="porta133";g.position.set(PORTA.x-AR,FL,PORTA.z);malhas(this.C,o,M,g);this.G.add(g)}
  emit(n,d){this.ev.dispatchEvent(new CustomEvent(n,{detail:d}))}
  addEventListener(n,f){this.ev.addEventListener(n,f)}
  setWeatherState(w){Object.assign(this.w,w)}
  get vento(){return this.fv===undefined?this.w.kt:this.fv}
  entra(ctx,out){if(this.on)return;this.on=1;this.px=undefined;this.pc.c=this.pc.quer=this.pc.forca=0;this.au.liga(ctx,out);this.au.porta()}
  sai(){if(!this.on)return;this.on=0;this.au.desliga()}
  chao(x,z){return piso(x,z)}
  get passo(){return 1-.52*this.pc.c}
  get desce(){return(K.STAND-K.CROUCH)*this.pc.c}
  /* corpo de raio .24 contra o gelo, a lona e a porta fechada */
  bate(x,z,cam){const r=cam?.12:.26;if(!cam&&this.a<.55&&Math.abs(x-PORTA.x)<.75&&Math.abs(z-PORTA.z)<.16)return true;if(z>SAIDA.z-.30)return true;if(morno(x,z)>r)return false;const y=solo(x,z);return Math.max(campo(x,y+.45,z),cam?-9:campo(x,y+.95,z))>-r}
  tempo(){const f=this.w.tempC===undefined?-12:this.w.tempC;return this.z===5?19:this.z===0?Math.round(f):-5}
  fala(t){const s=this.in.fala(t,{kt:this.vento,neve:this.w.neve});this.emit("icebar:bartenderSpeech",{text:s,speaker:"Mr. Lance"});return s}
  ve(o){const novo=this.in.olha(o);this.emit("icebar:artInspect",{id:o.id,title:o.t,description:o.d,novo,n:this.in.vistas.size,total:OBRAS.length});return novo}
  update(dt,x,z,I){this.t+=dt;const E=this.E,k=dt>0?1/dt:0;if(this.px===undefined){this.px=x;this.pz=z;this.ph=I.ph}const vx=Math.max(-3,Math.min(3,(x-this.px)*k)),vz=Math.max(-3,Math.min(3,(z-this.pz)*k));this.px=x;this.pz=z;const Z=this.z=zona(x,z);E.x=x;E.z=z;E.vx+=(vx-E.vx)*.2;E.vz+=(vz-E.vz)*.2;E.yaw=I.yaw;E.pitch=I.pitch;E.sentado=I.sen;E.fora=I.tp;E.zona=Z;E.olho=piso(x,z)+(I.sen?1.2:this.pc.alt||K.STAND-(K.STAND-K.CROUCH)*this.pc.c);this.pc.update(dt,E);
    const pt=Math.hypot(x-PORTA.x,z-PORTA.z)<1.75?1:0;if(pt!==this.ab){this.ab=pt;this.au.porta()}this.a+=(pt-this.a)*(1-Math.exp(-4.5*dt));if(this.fo)this.fo.rotation.y=1.72*this.a;
    if(!I.sen){const p=Math.floor((I.ph||0)/Math.PI);if(this.pp!==undefined&&p!==this.pp&&Math.hypot(E.vx,E.vz)>.25)this.au.pisa(Z,this.pc.baixo);this.pp=p}
    const Q=this.Q;Q.zona=Z;Q.vento=this.vento;Q.t=this.t;this.au.update(dt,Q);
    if((this.hud-=dt)<0){this.hud=.25;const o=this.in.procura(x,z,I.yaw),H=this.H;H.zoneId=Z;H.zoneLabel=ZONA[Z][0];H.tempC=this.tempo();H.holdingDrink=I.taca||"";H.isSeated=!!I.sen;H.isCrouching=this.pc.baixo;H.promptTarget=o?o.id:"";H.discoveredArtCount=this.in.vistas.size;this.emit("icebar:hudUpdate",H);if(this.aoHud)this.aoHud(H)}}
  dispose(){this.sai();this.pc.dispose();if(this.fo)this.fo.traverse(q=>{if(q.isMesh)q.geometry.dispose()})}}
