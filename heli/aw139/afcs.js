/* AW139: piloto automático de 4 eixos e piloto do jogo (transfer VIP). Só mexe nos comandos da física; nada de teleporte.
   Entrada do piloto: man={lon,lat,ped,col} (-1..1; col 0..1). Modos: ATT sempre; HOV, ALT, HDG, IAS, NAV, APP */
const G=9.80665,lim=(v,a,b)=>v<a?a:v>b?b:v,giro=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
export function criaAfcs(F){
  const{s,c}=F,a={on:true,hov:false,alt:false,hdg:false,ias:false,nav:false,app:false,altRef:0,hdgRef:0,iasRef:70,aglRef:0,usaAgl:false,velU:0,velV:0,vsMax:7,dest:null,
    man:{lon:0,lat:0,ped:0,col:0},thRef:0,phRef:0,psiRef:0,iL:0,iR:0,iP:0,iC:0,iB:0,vsR:undefined,colAnt:0,desce:0,iU:0,iV:0,iS:0,dist:0,rumo:0,fase:"",ia:false,t:0,luz:0};
  function passo(dt){
    const m=a.man,V=Math.hypot(s.u,s.v),cp=Math.cos(s.psi),sp=Math.sin(s.psi),gu=s.vn*cp+s.ve*sp,gv=-s.vn*sp+s.ve*cp;
    if(a.ia)ia(dt,gu);
    if(!a.on||s.nr<.7){c.lon=m.lon;c.lat=m.lat;c.ped=m.ped;c.col=m.col;zera();return}
    if(s.noChao&&c.col<.25&&!a.ia){zera();c.lon=m.lon*.4;c.lat=m.lat*.4;c.ped=m.ped;c.col=m.col;a.psiRef=s.psi;a.iC=c.col;a.phRef=a.thRef=0;return}
    if(a.dest){const dn=a.dest.n-s.n,de=a.dest.e-s.e;a.dist=Math.hypot(dn,de);a.rumo=Math.atan2(de,dn)}
    const lento=V<21;
    /* arfagem */
    let th=0,ph=0,r=0;
    if(a.hov){const e=lim(a.velU-gu,-12,12);a.iU=lim(a.iU+e*.0035*dt*3,-.16,.16);th=lim(-(e*.045+a.iU),-.26,.26)}
    else if(a.ias||a.nav){const e=lim(a.iasRef/1.94384-s.ias/1.94384,-7,5);a.iU=lim(a.iU+e*.0022*dt*3,-.2,.2);th=lim(-(e*.028+a.iU),-.24,.2)}
    else{a.iU*=1-dt;if(Math.abs(m.lon)>.04)a.thRef=s.theta;th=lim(-m.lon*.42+(V<8?0:-.02),-.45,.45)}
    if(Math.abs(m.lon)>.04&&(a.hov||a.ias||a.nav))th=lim(th-m.lon*.25,-.4,.4);
    /* rolagem */
    if(a.hov){const e=lim(a.velV-gv,-9,9);a.iV=lim(a.iV+e*.0035*dt*3,-.14,.14);ph=lim(e*.05+a.iV,-.24,.24)}
    else if((a.hdg||a.nav)&&!lento){const alvo=a.nav&&a.dest?a.rumo-lim(Math.asin(lim(gv/Math.max(12,gu),-.5,.5)),-.5,.5):a.hdgRef;ph=lim(giro(alvo-s.psi)*1.35,-.42,.42)}
    else ph=m.lat*.62;
    if(Math.abs(m.lat)>.04&&(a.hov||a.hdg||a.nav))ph=lim(ph+m.lat*.3,-.6,.6);
    /* em voo rápido inclina de leve para voar sem derrapar */
    if(lento)a.iB*=1-dt;else{a.iB=lim(a.iB+s.v*.006*dt,-.09,.09);if(!a.hov)ph-=a.iB+lim(s.v*.004,-.04,.04)}
    /* guinada: parado segura a proa, em voo coordena a curva */
    if(lento){if(a.hdg||a.nav||a.app||a.ia)a.psiRef=a.hdgRef;else if(Math.abs(m.ped)>.04)a.psiRef=s.psi;r=m.ped*.7+lim(giro(a.psiRef-s.psi)*.9,-.32,.32)*(Math.abs(m.ped)>.04?0:1)}
    else{a.psiRef=s.psi;r=G*Math.tan(s.phi+a.iB)/Math.max(18,s.u)+m.ped*.18}
    const eT=th-s.theta,eP=ph-s.phi,eR=r-s.r;
    a.iL=lim(a.iL+eT*.9*dt,-.85,.85);a.iR=lim(a.iR+eP*.9*dt,-.6,.6);a.iP=lim(a.iP+eR*1.1*dt,-.8,.8);
    c.lon=lim(-(eT*2.3-s.q*1.5+a.iL),-1,1);c.lat=lim(eP*1.7-s.p*.55+a.iR,-1,1);c.ped=lim(eR*1.6+a.iP,-1,1);
    /* coletivo */
    if(a.alt||a.hov||a.app||a.ia){const alvo=a.usaAgl?a.aglRef-s.agl:a.altRef-s.alt,vs=lim(alvo*.32,a.usaAgl||a.ia?-Math.min(a.vsMax,Math.max(.55,s.agl*.16+.35)):-a.vsMax,a.vsMax);a.vsR=lim(vs,(a.vsR===undefined?-s.vd:a.vsR)-1.5*dt,(a.vsR===undefined?-s.vd:a.vsR)+1.5*dt);const e=a.vsR+s.vd;
      a.iC=lim(a.iC+e*.045*dt,0,1);let k=a.iC+e*.055;const ex=s.torque-92;if(ex>0){a.iC=Math.max(0,a.iC-(ex*.012+Math.max(0,e)*.045)*dt);k-=ex*.012}c.col=lim(k,0,1);if(Math.abs(m.col-a.colAnt)>.02&&!a.ia){a.altRef=s.alt;a.aglRef=s.agl}}
    else{c.col=m.col;if(s.torque>108)c.col-=(s.torque-108)*.01;a.iC=c.col;a.vsR=undefined}
    a.colAnt=m.col;
  }
  function zera(){a.iL=a.iR=a.iP=a.iU=a.iV=a.iB=0;a.vsR=undefined}
  function pairar(on){a.hov=on===undefined?!a.hov:on;if(a.hov){a.velU=a.velV=0;a.ias=a.nav=a.app=false;a.usaAgl=s.agl<150;a.aglRef=Math.max(3,s.agl);a.altRef=s.alt;a.psiRef=a.hdgRef=s.psi;a.iC=c.col;a.iU=lim(-s.theta,-.16,.16);a.iV=lim(s.phi,-.14,.14)}}
  function modo(n){if(n==="hov")return pairar();a[n]=!a[n];if(n==="alt"&&a.alt){a.altRef=s.alt;a.usaAgl=false;a.iC=c.col}if(n==="hdg"&&a.hdg){a.hdgRef=s.psi;a.nav=false}if(n==="ias"&&a.ias){a.iasRef=Math.max(45,s.ias);a.hov=false;a.iU=-s.theta}if(n==="nav"&&a.nav){if(!a.dest)a.nav=false;else{a.hdg=a.hov=false;a.iasRef=Math.max(70,s.ias);a.iU=-s.theta}}
    if(n==="app"){if(!a.dest)a.app=false;else if(a.app)voa("DECEL_APPROACH");else{a.ia=false;pairar(true)}}}
  /* ---------- piloto do jogo ---------- */
  function voa(f){a.ia=true;a.fase=f;a.t=0;a.ias=a.nav=a.hov=a.hdg=false;a.iC=c.col}
  /* dest {n,e,alt,rumo}: heliponto em metros no plano local, altura do piso; cruz: altitude de cruzeiro (m) */
  function leva(dest,cruz,kt){a.dest=dest;a.cruz=cruz;a.kt=kt||145;a.saiN=s.n;a.saiE=s.e;a.saiAlt=s.alt;a.saiPsi=s.psi;a.app=false;voa("PREFLIGHT_AUTO")}
  function ia(dt){
    a.t+=dt;const f=a.fase,d=a.dist,dA=giro(a.rumo-s.psi);
    if(f==="PREFLIGHT_AUTO"){a.man.col=0;c.freio=1;a.hdgRef=s.psi;a.hov=true;a.velU=a.velV=0;a.usaAgl=false;a.altRef=s.alt-2;a.iC=0;if(s.nr>.985&&a.t>1.5){voa("VERTICAL_TAKEOFF");a.iC=.2}return}
    if(f==="VERTICAL_TAKEOFF"){c.freio=0;a.hov=true;a.usaAgl=false;a.vsMax=2.6;a.altRef=a.saiAlt+26;const x=(a.saiN-s.n)*.25,y=(a.saiE-s.e)*.25,cp=Math.cos(s.psi),sp=Math.sin(s.psi);a.velU=lim(x*cp+y*sp,-2,2);a.velV=lim(-x*sp+y*cp,-2,2);
      if(s.alt>a.saiAlt+15.5)s.tremCmd=0;if(s.alt>a.saiAlt+20){a.hdgRef+=lim(giro(a.rumo-a.hdgRef),-.25*dt,.25*dt);if(Math.abs(dA)<.14)voa("TRANSITION_CLIMB")}return}
    if(f==="TRANSITION_CLIMB"){a.hov=false;a.nav=a.ias=true;a.hdgRef=a.rumo;a.vsMax=6;a.iasRef=Math.min(a.kt,a.t<.1?35:Math.min(a.iasRef+2.6*dt,s.ias+14));if(a.t<.1)a.iasRef=35;a.altRef=s.ias<35?a.saiAlt+34:a.cruz;if(Math.abs(s.alt-a.cruz)<25&&s.ias>a.kt-12||d<freia(s.gs/1.944)+900)voa("CRUISE_TO_DEST");return}
    if(f==="CRUISE_TO_DEST"){a.nav=a.ias=true;a.hdgRef=a.rumo;a.vsMax=6;a.iasRef=a.kt;const rampaA=a.dest.alt+18+d*.12;a.altRef=Math.min(a.cruz,rampaA);if(d<freia(s.gs/1.944)+250)voa("DECEL_APPROACH");return}
    if(f==="DECEL_APPROACH"){s.tremCmd=1;const v=Math.sqrt(Math.max(0,2*.95*Math.max(0,d-14)))*.98;a.vsMax=5;a.altRef=Math.min(Math.max(a.cruz||0,s.alt),a.dest.alt+14+Math.max(0,d-14)*.13);
      if(d>40)a.hdgRef=a.rumo;const cp=Math.cos(s.psi),sp=Math.sin(s.psi),k=Math.min(v,90)/Math.max(d,1),x=(a.dest.n-s.n)*k,y=(a.dest.e-s.e)*k;
      if(s.u>24){a.nav=true;a.hov=false;a.ias=true;a.iasRef=Math.max(40,v*1.944+(s.ias-s.gs))}
      else{if(!a.hov){a.hov=true;a.nav=a.ias=false;a.iU=lim(-s.theta,-.16,.16);a.iV=0}a.velU=x*cp+y*sp;a.velV=lim(-x*sp+y*cp,-5,5)}
      if(d<16&&s.gs<9)voa("FINAL_HOVER");return}
    /* em cima do heliponto: centra e desce */
    const cp=Math.cos(s.psi),sp=Math.sin(s.psi),dn=a.dest.n-s.n,de=a.dest.e-s.e;
    if(f==="FINAL_HOVER"){a.hov=true;s.tremCmd=1;const x=dn*.32,y=de*.32;a.velU=lim(x*cp+y*sp,-3,3);a.velV=lim(-x*sp+y*cp,-3,3);if(a.dest.rumo!=null)a.hdgRef+=lim(giro(a.dest.rumo-a.hdgRef),-.22*dt,.22*dt);
      const ok=d<1.6&&s.gs<2.2&&s.trem>.99&&(a.dest.rumo==null||Math.abs(giro(a.dest.rumo-s.psi))<.09);if(ok)a.luz=Math.min(3,a.luz+dt);else a.luz=Math.max(0,a.luz-dt);a.vsMax=2.4;a.usaAgl=false;if(a.luz>1){a.desce=1}if(a.desce&&d>3.5)a.desce=0;a.altRef=a.desce?a.dest.alt-3:a.dest.alt+9;
      if(s.noChao){a.desce=0;voa("TOUCHDOWN_SHUTDOWN")}return}
    if(f==="TOUCHDOWN_SHUTDOWN"){a.hov=false;c.freio=1;a.iC=Math.max(0,a.iC-.45*dt);c.col=a.iC;a.altRef=s.alt-4;a.man.col=0;if(a.iC<=.02){a.ia=false;a.fase="CHEGOU";zera()}}
  }
  const freia=v=>v*v/(2*.95)+14;
  return{a,passo,pairar,modo,leva,voa};
}
