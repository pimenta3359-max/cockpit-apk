import{LIMITS as L,COUNTER_EXTRA}from"./AntarcticNPCConfig.js";
/* Um funcionário. Trabalha por cima da pose que o kit já calculou no quadro (E.extra roda antes de gravar as juntas). Nada é criado por quadro. */
export class NPCAgentController{
  constructor(E,id,role,profile,emit){this.E=E;this.id=id;this.role=role;this.p=profile;this.emit=emit;this.state=profile.mode==="WAYPOINT_GUIDE"?"IDLE_AT_POST":"IDLE";this.d=99;this.prompt=false;this.k=0;this.t=0;this.troca=4+Math.random()*4;this.w=0;this.fala=0;this.g=0;this.condition=3;
    if(role==="BARTENDER"){this.antes=[E.mode,E.s.gira];E.mode="stand";E.s.gira=0}
    E.extra=()=>this.pose()}
  solta(){this.E.extra=null;if(this.antes){this.E.mode=this.antes[0];this.E.s.gira=this.antes[1]}if(this.prompt){this.prompt=false;this.emit("antarcticNpc:promptHide",{id:this.id})}}
  muda(s){if(s===this.state)return;this.state=s;if(this.p.mode==="WAYPOINT_GUIDE")this.emit("antarcticNpc:guideStateChange",{id:this.id,state:s,waypointIndex:this.E.leva?this.E.leva.i:-1})}
  update(dt,d){const p=this.p,E=this.E,car=p.mode==="SEATED_DRIVER",x=p.counter?COUNTER_EXTRA:0,en=(car?L.DRIVER_INTERACT_DIST:L.INTERACT_DIST)+x,sa=(car?L.DRIVER_EXIT_DIST:L.INTERACT_EXIT_DIST)+x;this.d=d;this.t+=dt;
    if(!this.prompt&&d<=en){this.prompt=true;this.emit("antarcticNpc:promptShow",{id:this.id,role:this.role,label:p.label,actionType:"TALK",distance:d})}else if(this.prompt&&d>sa){this.prompt=false;this.emit("antarcticNpc:promptHide",{id:this.id})}
    if(p.mode==="WAYPOINT_GUIDE"){const G=E.leva;if(this.dentro)this.muda("INDOOR_HOLD");else if(G)this.muda(G.esp&&!G.sozinho?"WAITING_PLAYER":"LEADING");else if(this.state==="LEADING"||this.state==="WAITING_PLAYER")this.muda("ARRIVED");else if(E.falando&&this.prompt)this.muda("BRIEFING");else if(this.state!=="ARRIVED"||d>12)this.muda("IDLE_AT_POST")}
    else{const perto=d<L.NOTICE_DIST+x;this.muda(E.falando?"SPEAKING":this.prompt?"INTERACT_READY":perto?"NOTICE":this.k?"ROUTINE_ACTION":"IDLE");
      if(this.t>this.troca){this.t=0;this.troca=L.ROUTINE_MIN+Math.random()*(L.ROUTINE_MAX-L.ROUTINE_MIN);this.k=(this.k+1)%p.routines.length}
      /* o bartender só larga o copo para conversar; a recepcionista para o que está fazendo quando alguém chega */
      const al=E.falando||(this.role==="BARTENDER"?this.prompt:perto)?0:1;this.w+=(al-this.w)*(1-Math.exp(-5*dt))}
    this.g+=((E.falando?1:0)-this.g)*(1-Math.exp(-5*dt))}
  /* leva o braço b para a pose (ombro x,z; cotovelo x) com peso w */
  braco(b,x,z,e,w){const p=b.p.rotation,q=b.e.rotation;p.x+=(x-p.x)*w;p.y*=1-w;p.z+=(z-p.z)*w;q.x+=(e-q.x)*w}
  pose(){const E=this.E,v=E.a.userData.av,t=performance.now()/1e3+E.ph0,l=v.arms[0],r=v.arms[1],h=v.head.rotation;
    if(this.p.mode==="FIXED_POST"&&!(E.oi&&performance.now()/1e3-E.oi<2.4)){const k=this.p.routines[this.k],w=this.w;
      if(k==="typing"){this.braco(l,.62,-.10,.98+.05*Math.sin(t*11),w);this.braco(r,.62,.10,.98+.05*Math.sin(t*13+1),w);h.x+=(-.26-h.x)*w}
      else if(k==="clipboard"){this.braco(l,.60,.16,1.15,w);this.braco(r,.72+.03*Math.sin(t*7),-.22+.05*Math.sin(t*5.3),1.12+.04*Math.sin(t*9),w);h.x+=(-.32-h.x)*w;h.y+=(-.12-h.y)*w}
      else if(k==="wipe_glass"){this.braco(l,.66,.20,1.22,w);this.braco(r,.80+.05*Math.sin(t*6),-.26+.06*Math.cos(t*6),1.22+.08*Math.sin(t*6+1),w);h.x+=(-.28-h.x)*w}
      else if(k==="pour_drink"){const c=t%4.2,q=c<.8?c/.8:c<3?1:Math.max(0,1-(c-3)/.8);this.braco(l,.75+.45*q,.18,1.05-.15*q,w);l.p.rotation.y+=-.35*q*w;this.braco(r,.78,-.05,.98,w);h.x+=(-.3-h.x)*w}}
    if(this.g>.02&&this.p.mode!=="SEATED_DRIVER"&&!E.leva){/* fala com a mão e acena com a cabeça */const g=this.g*(.5+.5*Math.sin(t*2.3))*.8;this.braco(r,.55+.12*Math.sin(t*3.1),.16,1.05+.18*Math.sin(t*2.7),g);h.x+=Math.sin(t*4.2)*.035*this.g}
    h.x=Math.max(-L.MAX_HEAD_PITCH,Math.min(L.MAX_HEAD_PITCH,h.x));h.y=Math.max(-L.MAX_HEAD_YAW,Math.min(L.MAX_HEAD_YAW,h.y))}}
