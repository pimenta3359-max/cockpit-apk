import{ROLE_PROFILES}from"./AntarcticNPCConfig.js";
import{evaluateAntarcticCondition}from"./AntarcticWeatherState.js";
import{sanitizeAntarcticNPC}from"./NPCAssetSanitizer.js";
import{NPCAgentController}from"./NPCAgentController.js";
import{dialogue,answer,ROTULO}from"./AntarcticDialogueBridge.js";
const IDS=["rec","bar","mot","gui"],ROLE={rec:"RECEPTIONIST",bar:"BARTENDER",mot:"DRIVER",gui:"GUIDE"};
/* Os bonecos pertencem às cabanas, ao pátio e ao 6x6, que os criam e descartam. Aqui eles só ganham comportamento: por isso
   disposeAll() devolve tudo como estava, sem tocar em geometria nem textura. */
export class AntarcticNPCManager extends EventTarget{
  constructor(){super();this.c={rec:null,bar:null,mot:null,gui:null};this.rep=[];this.ref=new Set;this.W=evaluateAntarcticCondition(null);this.forca=0;this.ativo=null;this.acoes=null;this.emit=(n,d)=>this.dispatchEvent(new CustomEvent(n,{detail:d}))}
  init(o){this.r=o.renderer;this.falar=o.speak;this.setWeatherState(o.metarState,o.hour,o.night);this.marco("ANTES_LOAD");return this}
  marco(n){const i=this.r&&this.r.info;if(i)console.info("[wf-npc] ["+n+"]",JSON.stringify({programs:i.programs.length,geometries:i.memory.geometries,textures:i.memory.textures,condition:this.W.condition}))}
  setWeatherState(M,hora,noite){const a=this.W.condition;this.W=evaluateAntarcticCondition(M,hora,noite);if(this.forca){this.W.condition=this.forca;this.W.reason="teste";this.W.label=["","Condição 1 · nevasca","Condição 2 · alerta","Condição 3 · tempo bom"][this.forca]}if(this.W.condition!==a){for(const k of IDS)if(this.c[k])this.c[k].condition=this.W.condition;this.acoes=null;this.emit("antarcticNpc:weatherConditionChange",{prevCondition:a,condition:this.W.condition,reason:this.W.reason});this.marco("EM_OPERACAO_COND_"+this.W.condition)}}
  /* o boneco deste papel agora é E (ou nenhum): cabanas entram e saem da memória durante o passeio */
  liga(id,E){const a=this.c[id];if(a?a.E===E:!E)return;if(a){a.solta();this.c[id]=null;if(this.ativo===id){this.ativo=null;this.acoes=null}}if(!E)return;const n=this.c[id]=new NPCAgentController(E,id,ROLE[id],ROLE_PROFILES[ROLE[id]],this.emit);n.condition=this.W.condition;if(!E.visto){E.visto=1;const r=sanitizeAntarcticNPC(E,this.ref);this.rep.push(r);if(!r.ok)console.warn("[wf-npc]",JSON.stringify(r))}}
  /* D = distâncias em metros por papel (99 = não está à vista) */
  update(dt,D){let q=null,m=99;for(let i=0;i<4;i++){const k=IDS[i],c=this.c[k];if(!c)continue;c.update(dt,D[k]);if(c.prompt&&c.d<m){m=c.d;q=k}}if(q!==this.ativo){this.ativo=q;this.acoes=null;return true}return false}
  /* botões do momento: [[texto, função]…] */
  botoes(out,faz){const k=this.ativo;if(!k)return;const c=this.c[k];if(!this.acoes)out.push([c.p.label,()=>this.triggerInteraction(k)]);else for(const a of this.acoes)out.push([a==="START_TOUR"&&this.W.condition===2?"Passeio curto pelas cabanas":ROTULO[a],()=>{const t=answer(a,this.W);if(t)this.diz(k,t);faz(a,k)}])}
  diz(id,t){const r=ROLE[id],L=ROLE_PROFILES[r].letter;this.falar(L+"_n",t);this.emit("antarcticNpc:speechStart",{id,role:r,text:t,condition:this.W.condition,actions:this.acoes||[]})}
  triggerInteraction(id){const c=this.c[id];if(!c)return false;const d=dialogue(ROLE[id],this.W);this.acoes=d.actions;this.diz(id,d.text);return true}
  endInteraction(id){if(this.ativo===id)this.acoes=null;this.emit("antarcticNpc:speechEnd",{id,role:ROLE[id]})}
  dumpStats(){const o={condition:this.W,shaders:this.ref.size,report:this.rep,npc:{}};for(const k of IDS)if(this.c[k])o.npc[k]=[this.c[k].state,+this.c[k].d.toFixed(1)];const i=this.r.info;o.programs=i.programs.length;o.geometries=i.memory.geometries;o.textures=i.memory.textures;return o}
  disposeAll(){for(const k of IDS)if(this.c[k]){this.c[k].solta();this.c[k]=null}this.ativo=null;this.acoes=null;this.ref.clear();this.rep.length=0}}
