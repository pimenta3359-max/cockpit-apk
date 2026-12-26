import{K,LAMP,NOME,superficie,fundo}from"./ArcticCaveConfig.js";
import{CaveIce,cristais}from"./CaveGeometryAndIceUpgrade.js";
import{CaveFirstPersonController}from"./CaveFirstPersonController.js";
import{CavePOIs}from"./CaveInspectionAndPOIs.js";
import{CaveGuide}from"./CaveGuideUpgrade.js";
import{CaveAcoustic}from"./CaveAcousticEngine.js";
/* Junta tudo. Criado com a caverna, atrás da tela de carregamento; entra() e sai() a cada visita. */
export class ArcticCaveManager{
  constructor(T,o){this.o=o;this.ev=new EventTarget;const I=this.ice=new CaveIce(T,o.mesh,o.bvh),al=cristais(T,I,o.mat,o.group,o.rnd);this.pc=new CaveFirstPersonController(T,I,o.group);this.poi=new CavePOIs(al);this.guide=new CaveGuide(o.guide,I,this.poi,id=>this.diz(id));this.au=new CaveAcoustic;this.on=0;this.t=0;this.hud=0;this.w={kt:0,g:0,tempC:-12,neve:0};this.vx=this.vz=0;this.sx=this.sz=0;this.ph=0;this.E={x:0,z:0,vx:0,vz:0,yaw:0,pitch:0,olho:1.7,frio:true,corre:false,sentado:false,fora:false};this.Q={fundo:0,umido:0,vento:0,x:0,t:0};this.H={depthPct:0,tempC:0,surfaceType:"",surfaceName:"",isCrouching:false,headlampMode:"",activePoi:"",guideState:"",discoveredCount:0,totalPois:5}}
  emit(n,d){this.ev.dispatchEvent(new CustomEvent(n,{detail:d}))}
  addEventListener(n,f){this.ev.addEventListener(n,f)}
  setWeatherState(w){Object.assign(this.w,w);this.E.frio=true}
  diz(id){const w=this.w,k=Math.round(this.fv===undefined?w.kt:this.fv),g=Math.round(w.g||0);let c=[],t="";if(id==="mouth"){c=["C1"];t=w.neve?"Nevasca lá fora, "+k+" nós de vento. Aqui dentro a geleira nos protege.":k>=20?"Lá fora o vento está em "+k+" nós"+(g>k?", com rajadas de "+g:"")+". Mais alguns passos e a geleira segura tudo.":"Hoje está calmo lá fora, "+k+" nós. Aqui dentro a temperatura quase não muda o ano inteiro."}
    else if(id==="bubbles"){c=["C2"];t="Ilumine a parede: cada bolha guarda um pouco do ar de milhares de anos atrás, preso quando a neve virou gelo."}
    else if(id==="moulin")t="Olhem para cima. Este poço se chama moulin: a água do degelo abriu caminho no teto, e é por ele que a luz entra."
    else if(id==="squeeze"){c=["C3"];t="O teto baixa aqui na frente. Agache e venha devagar, eu vou primeiro."}
    else if(id==="echo"){c=["C4"];t="Agora grite, e escute a geleira responder."}
    else if(id==="black")t="Cuidado, gelo preto no chão. Passos curtos.";else if(id==="wait")t="Sem pressa. Eu espero aqui.";else if(id==="glare")t="Ei, a lanterna nos meus olhos! Mire para a parede.";
    this.emit("cave:guideSpeech",{text:t,poiId:id,gravadas:c,metarContext:id==="mouth"})}
  entra(ctx,out){if(this.on)return;this.on=1;this.guide.reset();this.pc.c=this.pc.quer=this.pc.forca=0;this.px=undefined;this.sx=this.sz=0;this.au.liga(ctx,out)}
  sai(){if(!this.on)return;this.on=0;this.au.desliga();this.pc.apaga()}
  cycleHeadlampMode(){return this.pc.cicla()}
  noEco(x,z){return Math.hypot(x-K.ECO[0],z-K.ECO[1])<K.ECO[2]}
  triggerEchoPing(){this.au.playEchoPing();setTimeout(()=>{if(this.on)this.au.estalo()},2600)}
  interactWithGuide(){this.guide.segue()}
  bate(x,z){return this.px!==undefined&&this.pc.bate(x,z,this.px,this.pz)}
  /* passo: agachado anda à metade; corrida não cabe na passagem baixa */
  get passo(){return 1-.52*this.pc.c}
  get desce(){return (K.STAND-K.CROUCH)*this.pc.c}
  /* escorregão: depois de soltar o comando no gelo, devolve quanto o corpo ainda desliza */
  desliza(dt,anda,out){const s=superficie(this.px,this.pz),k=s==="BLACK_ICE"?.42:s==="BLUE_ICE"?.16:0;if(anda){this.sx=this.vx;this.sz=this.vz;return false}if(!k||Math.hypot(this.sx,this.sz)<.05){this.sx=this.sz=0;return false}const q=Math.exp(-dt/k);this.sx*=q;this.sz*=q;out[0]=this.px+this.sx*dt;out[1]=this.pz+this.sz*dt;return true}
  update(dt,x,z,I){if(!this.on)return;dt=Math.min(.05,dt);this.t+=dt;const E=this.E,k=1-Math.exp(-10*dt);if(this.px===undefined||Math.hypot(x-this.px,z-this.pz)>3){this.px=x;this.pz=z;this.vx=this.vz=0;this.ph=I.ph}const vx=(x-this.px)/dt,vz=(z-this.pz)/dt;this.vx+=(vx-this.vx)*k;this.vz+=(vz-this.vz)*k;this.px=x;this.pz=z;E.x=x;E.z=z;E.vx=this.vx;E.vz=this.vz;E.yaw=I.yaw;E.pitch=I.pitch;E.sentado=I.sen;E.fora=I.tp;E.corre=I.spd>2;E.olho=I.olho-this.desce;this.pc.update(dt,E);
    const s=superficie(x,z),f=fundo(x,z),P=this.pc;if(Math.abs(I.ph-this.ph)>=Math.PI){this.ph=I.ph;if(I.spd>.2)this.au.passo(s,P.baixo,0)}
    this.poi.update(dt,x,z,P.h,(n,d)=>this.emit(n,d));this.guide.update(dt,x,z,P.d,P,I.fala);
    const Q=this.Q;Q.fundo=f;Q.x=x;Q.t=this.t;Q.vento=this.fv===undefined?Math.max(this.w.kt,this.w.g*.8):this.fv;Q.umido=Math.max(0,1-Math.hypot(x-95,z+16)/26);this.au.update(dt,Q);
    if((this.hud+=dt)>.066){this.hud=0;const H=this.H;H.depthPct=Math.max(0,Math.min(100,Math.round((x+1)/1.62)));H.tempC=Math.round(this.w.tempC+(-6-this.w.tempC)*Math.min(1,x/40));H.surfaceType=s;H.surfaceName=NOME[s];H.isCrouching=P.baixo;H.headlampMode=LAMP[P.modo].nome;H.activePoi=this.poi.at?this.poi.at.p.t:"";H.guideState=this.guide.state;H.discoveredCount=this.poi.n;if(this.aoHud)this.aoHud(H)}}
  dumpStats(){const i=this.o.renderer.info;return{programs:i.programs.length,calls:i.render.calls,geometries:i.memory.geometries,textures:i.memory.textures,bvhMs:+this.ice.ms.toFixed(1),bvhMsPorConsulta:+this.ice.media().toFixed(4),consultas:this.ice.n,triangulos:this.ice.tri,caveDepth:+fundo(this.px||0,this.pz||0).toFixed(2),guia:this.guide.state,superficie:superficie(this.px||0,this.pz||0),teto:+this.pc.teto.toFixed(2),agachado:+this.pc.c.toFixed(2),descobertas:this.poi.n}}
  marco(m){if(this.dbg)console.info("["+m+"]",JSON.stringify(this.dumpStats()))}
  disposeAll(){this.sai();this.guide.dispose();this.pc.dispose();this.ice.dispose();this.aoHud=null}}
