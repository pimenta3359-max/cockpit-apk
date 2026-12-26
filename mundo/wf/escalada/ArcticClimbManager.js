import{K,ST}from"./ArcticClimbConfig.js";
import{MountainSurface,pelicula}from"./MountainSurfaceUpgrade.js";
import{ClimbingRopeSolver}from"./ClimbingRopeSolver.js";
import{ClimbingPhysicsController}from"./ClimbingPhysicsController.js";
import{ClimbingFirstPersonRig}from"./ClimbingFirstPersonRig.js";
import{ClimbingAudioEngine}from"./ClimbingAudioEngine.js";
import*as bvh from"./bvh.js";
export class ArcticClimbManager extends EventTarget{
  /* o: T, renderer, mountain{p,i}, group (raiz da parede), rope e inst (materiais que o jogo já compilou), ctx, out, burst */
  init(o){const T=o.T;this.r=o.renderer;this.marco("ANTES_LOAD");this.S=new MountainSurface(T,o.mountain,bvh);this.R=new ClimbingRopeSolver(T,this.S,o.rope);o.group.add(this.R.m);this.rig=new ClimbingFirstPersonRig(T,o.group,o.inst);if(o.ice){this.pe=pelicula(T,o.mountain,o.ice,o.group);/* sobe para a placa agora, escondido, e não no primeiro golpe */o.renderer.initTexture&&o.renderer.initTexture(this.pe.material.map)}this.o=o;this.cam={fov:70,dx:0,dy:0,roll:0};this.dir=new T.Vector3;this.th=0;this.hud={};this.ce={n:-1};
    this.c=new ClimbingPhysicsController(T,this.S,this.R,(n,d)=>this.evento(n,d));this.on=false;console.info("[wf-escalada] parede",JSON.stringify({triangles:this.S.tri,bvhMs:+this.S.ms.toFixed(1),mix:this.S.mistura()}));this.marco("POS_COMPILE");return this}
  marco(n){const i=this.r&&this.r.info;if(i)console.info("[wf-escalada] ["+n+"]",JSON.stringify({programs:i.programs.length,geometries:i.memory.geometries,textures:i.memory.textures}))}
  evento(n,d){const A=this.A;if(n==="climb:holdFeedback"){this.rig.golpe(d);if(A)A.golpe(d)}else if(n==="climb:screw"){this.rig.parafuso(this.c.ns-1,d);if(A)A.parafuso()}else if(n==="climb:fall"){if(A)A.tranco()}else if(n==="climb:bump"){if(A)A.grampon()}
    this.dispatchEvent(new CustomEvent(n,{detail:n==="climb:holdFeedback"?{hand:d.s<0?"LEFT":"RIGHT",surfaceType:d.type,result:d.res,gripQuality:d.grip}:n==="climb:fall"?{fallDistanceM:d.fallDistanceM,arrestedByScrewIndex:this.c.ns-1}:n==="climb:ground"?{fallDistanceM:d.fallDistanceM}:{}}))}
  /* y = altura do peito, chao = altura da neve no pé da parede */
  start(y,z,chao){if(!this.A)this.A=new ClimbingAudioEngine(this.o.ctx,this.o.out,this.o.burst);this.rig.limpa();this.S.quebra.fill(0);this.c.comeca(y,z,chao);this.on=true;this.meio=0;if(this.pe)this.pe.visible=true}
  stop(){this.on=false;if(this.pe)this.pe.visible=false;this.R.m.visible=false;this.rig.limpa();if(this.A){this.A.dispose();this.A=null}}
  setWeatherState(w){this.c.setWind(this.fv===undefined?w.windKt:this.fv,this.fv===undefined?w.gustKt:0);const a=w.windDir;this.c.dv=a===undefined?1:Math.cos(a*Math.PI/180)>=0?-1:1}
  olha(yaw,pitch){const c=Math.cos(pitch);return this.dir.set(-Math.sin(yaw)*c,Math.sin(pitch),-Math.cos(yaw)*c)}
  swingAxe(h,yaw,pitch){return this.c.swingAxe(h==="LEFT"?this.c.L:this.c.D,this.olha(yaw,pitch))}
  placeIceScrew(){return this.c.placeIceScrew()}
  update(dt,I){if(!this.on)return;const c=this.c;c.update(dt,I);if(c.rosca){const n=Math.floor(c.rosca*7);if(n!==this.ce.n){this.ce.n=n;if(this.A)this.A.rosca()}}const A=c.ns?c.screws[c.ns-1].p:c.ancora,L=c.state===ST.FALL||c.state===ST.ARREST?c.livreL:c.p.distanceTo(A)*1.03+.25;this.dir.copy(c.p);this.dir.y-=.35;this.dir.x-=.06;this.R.update(dt,this.dir,L,c.lado*9);this.rig.update(dt,c);this.rig.camera(dt,c,I.pitch,this.cam);if(this.A){this.A.update(dt,c);const p=Math.floor(c.p.y/.42);if(p!==this.pp){this.pp=p;if(c.state!==ST.FALL)this.A.grampon()}}if(!this.meio&&c.p.y>50){this.meio=1;this.marco("ESCALANDO_50M_100M")}
    if(c.state===ST.TOP){this.dispatchEvent(new CustomEvent("climb:summit",{detail:{elapsedSec:c.t,fallsCount:c.quedas,screwsUsed:c.ns,maxWindKt:Math.round(c.maxVento)}}));return}
    this.th+=dt;if(this.th>.066){this.th=0;const h=this.hud;h.altitudeM=Math.max(0,c.p.y-K.CHEST_M);h.progressPct=h.altitudeM;h.slopeDeg=c.slope;h.surfaceType=c.tipoAgora;h.stamina=c.stamina;h.leftAxeState=c.L.sw?"SWING":c.L.on?"SET":"FREE";h.rightAxeState=c.D.sw?"SWING":c.D.on?"SET":"FREE";h.screwsLeft=K.MAX_ICE_SCREWS-c.ns;h.lastScrewAltM=c.ns?c.screws[c.ns-1].p.y:0;h.effectiveWindKt=c.vento;h.state=c.state;h.screwing=c.rosca;h.clipped=c.preso;if(this.aoHud)this.aoHud(h)}}
  teleportAltitude(y){this.c.cola(y+K.CHEST_M+.2,this.c.p.z)}
  dumpStats(){const i=this.r.info,c=this.c;return{programs:i.programs.length,geometries:i.memory.geometries,textures:i.memory.textures,bvhMsPorConsulta:+this.S.media().toFixed(4),consultas:this.S.n,bvhBuildMs:+this.S.ms.toFixed(1),state:c.state,altitudeM:+(c.p.y-K.CHEST_M).toFixed(1),stamina:+c.stamina.toFixed(2),parafusos:c.ns,quedas:c.quedas,vento:Math.round(c.vento)}}
  disposeAll(){this.stop();this.R.dispose();this.rig.dispose();if(this.pe){this.pe.tira();this.pe=null}this.S.dispose();this.aoHud=null;this.marco("POS_DISPOSE")}}
