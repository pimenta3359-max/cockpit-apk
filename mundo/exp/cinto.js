/* Fieira no cinto e cooler do iate: o que se pesca vai amarrado no mergulhador e depois para o gelo. O limite é pelo peso. */
import{Obra,junta,inst,poe}from"./base.js";
import{ESP,peso}from"./especies.js";
export const MAXKG=25,MAXN=6,SOZINHO=60,GELO=250,GUINCHO=300;
const ZG=[.02,.12,-.08,.07],nu=v=>String(Math.round(v*10)/10).replace(".",","),cl=(v,a,b)=>v<a?a:v>b?b:v;
/* cooler na popa, entre as duas escadas: [x, piso, z, largura, altura, fundo] */
export const COOL=[0,1.55,8.74,1.16,.47,.46];
export function caixa(o){const[x,y,z,w,h,d]=COOL,B=[.93,.935,.92],G=[.80,.90,.96];o.alm("c",x,y,z,w,.10,d,.04,B);for(const s of[-1,1]){o.alm("c",x+s*(w/2-.035),y+.06,z,.07,h-.06,d,.03,B,{sombra:0});o.alm("c",x,y+.06,z+s*(d/2-.035),w,h-.06,.07,.03,B,{sombra:0})}
  o.q("c",[x-w/2+.06,y+h-.17,z+d/2-.06],[x+w/2-.06,y+h-.17,z+d/2-.06],[x+w/2-.06,y+h-.17,z-d/2+.06],[x-w/2+.06,y+h-.17,z-d/2+.06],G);for(let i=0;i<16;i++)o.cx3("c",x-w/2+.12+(i*37%23)/23*(w-.24),y+h-.18,z-d/2+.11+(i*53%17)/17*(d-.22),.07,.035+(i%3)*.012,.06,[.86,.94,.99],{sombra:0});
  for(const s of[-1,1]){o.cx3("c",x+s*.36,y+h-.13,z-d/2-.012,.08,.12,.03,[.14,.15,.17],{sombra:0});o.tub("c",[[x+s*(w/2+.012),y+.27,z-.10],[x+s*(w/2+.04),y+.22,z-.06],[x+s*(w/2+.04),y+.22,z+.06],[x+s*(w/2+.012),y+.27,z+.10]],.014,5,[.14,.15,.17])}}
export function cinto(C,c){
  const T=C.T,I=c.iate,D=()=>c.D,NP=14,raiz=new T.Group,lixo=[];raiz.name="expCooler";I.raiz.add(raiz);const[cx,cy,cz,cw,ch,cd]=COOL;
  const o=new Obra;o.alm("c",0,0,-cd/2,cw+.02,.075,cd+.02,.035,[.95,.955,.94]);o.cx3("c",0,.07,-cd/2,cw-.24,.012,cd-.14,[.80,.83,.84],{sombra:0});const g0=junta(C,o,[.55,.62]),tampa=new T.Mesh(g0,I.mt);tampa.name="iateCoolerTampa";tampa.position.set(cx,cy+ch,cz+cd/2);raiz.add(tampa);lixo.push(g0);
  /* peixe de convés: corpo, nadadeiras e olho, 1 m de comprimento, cabeça em -z */
  const p=new Obra,S=[[-.5,.006,.0,-.01],[-.44,.03,.05,-.045],[-.32,.055,.10,-.09],[-.1,.06,.125,-.12],[.12,.04,.08,-.08],[.3,.015,.025,-.025],[.36,.01,.018,-.018]],E=(s,k)=>{const t=k/8*Math.PI*2,q=Math.cos(t),m=q>0?s[2]:-s[3];return[Math.sin(t)*s[1],q*m,s[0]]};
  for(let i=1;i<S.length;i++)for(let k=0;k<8;k++){const v=.62+.42*cl(.5-Math.cos((k+.5)/8*Math.PI*2)*.8,0,1);p.q("c",E(S[i-1],k),E(S[i],k),E(S[i],k+1),E(S[i-1],k+1),[v,v,v])}
  const F=(a,b,q,d,v)=>{p.q("c",a,b,q,d,[v,v,v]);p.q("c",d,q,b,a,[v,v,v])};F([0,0,.33],[0,.19,.52],[0,.02,.43],[0,-.01,.4],.6);F([0,0,.33],[0,-.01,.4],[0,-.02,.43],[0,-.19,.52],.6);F([0,.12,-.12],[0,.21,.02],[0,.10,.14],[0,.09,.05],.6);F([0,-.12,-.02],[0,-.19,.08],[0,-.08,.18],[0,-.09,.08],.6);for(const l of[-1,1]){p.cx3("c",l*.047,.012,-.41,.006,.032,.032,[.96,.96,.9],{sombra:0});p.cx3("c",l*.0505,.020,-.41,.005,.017,.017,[.03,.03,.04],{sombra:0})}
  const g1=junta(C,p,[.55,.62]),kp=inst(C,g1,I.mt,NP,"iatePescado");kp.frustumCulled=false;raiz.add(kp);lixo.push(g1,kp);const A=kp.instanceMatrix.array;
  /* guincho de popa: poste ao lado do cooler, lança que gira, carrinho que corre na lança, cabo, balança e gancho */
  const PX=1.05,PZ=8.98,PY=1.55,AH=3.25,mi=[.84,.86,.88],gu=new Obra;gu.cil("c",0,0,0,.11,.09,.10,10,mi);gu.cil("c",0,.08,0,.055,.05,AH,9,mi);gu.alm("c",0,AH-.05,1.36,.09,.11,3.0,.02,mi,{sombra:0});gu.tub("c",[[0,AH-.55,0],[0,AH-.04,.85]],.028,6,mi);gu.alm("c",0,1.0,.10,.20,.26,.16,.03,[.90,.55,.12],{sombra:0});gu.alm("c",0,AH+.03,-.16,.12,.12,.30,.03,[.2,.22,.25],{sombra:0});
  const g2=junta(C,gu,[.55,.62]),lanca=new T.Mesh(g2,I.mt);lanca.name="iateGuincho";lanca.position.set(PX,PY,PZ);raiz.add(lanca);lixo.push(g2);
  const ba=new Obra;ba.cil("c",0,0,0,.010,.010,1,5,[.25,.27,.3],{tampa:0});const g3=junta(C,ba,[.55,.62]),cabo=new T.Mesh(g3,I.mt);cabo.name="iateCaboGuincho";raiz.add(cabo);lixo.push(g3);
  const bl=new Obra;bl.alm("c",0,-.02,0,.17,.22,.08,.02,[.92,.62,.12]);bl.cx3("c",0,.05,.045,.12,.08,.012,[.05,.10,.07],{sombra:0});bl.cx3("c",0,.05,-.045,.12,.08,.012,[.05,.10,.07],{sombra:0});bl.tub("c",[[0,-.02,0],[0,-.10,0],[.045,-.15,0],[0,-.20,0],[-.05,-.16,0]],.012,5,mi);const g4=junta(C,bl,[.55,.62]),gan=new T.Mesh(g4,I.mt);gan.name="iateBalanca";raiz.add(gan);lixo.push(g4);
  let gelo=[];try{gelo=JSON.parse(localStorage.getItem("ex139c")||"[]").filter(q=>Array.isArray(q)&&ESP[q[0]]&&q[1]>0&&q[1]<600).slice(0,60)}catch(e){gelo=[]}const guarda=()=>{try{localStorage.setItem("ex139c",JSON.stringify(gelo))}catch(e){}};
  const z={raiz,fio:[],mao:null,gelo,ab:0,al:0,ica:null},G9={a:Math.PI*1.5,r:.98,y:3.6};c.cinto=z;const soma=L=>{let s=0;for(const q of L)s+=q[1];return s},tam=(e,kg)=>e.kg?cl(Math.cbrt(kg/e.kg),.6,1.7):1;
  z.total=()=>soma(z.fio);z.cabe=kg=>!z.fio.length?kg<=SOZINHO:z.fio.length<MAXN&&z.total()+kg<=MAXKG;
  /* chamado pelo arpão (e pela vara): o peixe fica na mão até decidir */
  z.pega=(k,kg)=>{z.mao=[k,kg]};
  z.amarra=()=>{const q=z.mao;if(!q)return;const e=ESP[q[0]];if(!z.cabe(q[1])){C.aviso("Não cabe no cinto",q[1]>SOZINHO?"pesado demais para o cinto. Nade com ele até a popa do iate e ice no guincho.":"o cinto leva até "+MAXKG+" kg ou "+MAXN+" peixes, ou um só peixe maior. Leve estes ao cooler primeiro.","#ffb020");return}z.fio.push(q);z.mao=null;c.toca("chave");C.aviso("Amarrado no cinto",e.n+" · "+nu(q[1])+" kg. No cinto: "+z.fio.length+" · "+nu(z.total())+" kg.","#39d98a")};
  /* içar: o mergulhador prende o peixe no gancho, ele sobe pingando, passa por cima do cooler e a balança mostra o peso */
  z.naPopa=()=>{const u=D();if(!u||!z.mao||z.ica||u.y<-3.5)return false;const l=c.loc(u.x,u.z);return Math.abs(l[0])<5.5&&l[1]>8&&l[1]<17};
  z.icar=()=>{const q=z.mao;if(!q||z.ica)return;if(q[1]>GUINCHO){C.aviso("Pesado demais para o guincho","ele aguenta "+GUINCHO+" kg. Fotografe e solte.","#ffb020");return}z.mao=null;z.ica={q,f:0,t:0};c.toca("chave");C.aviso("Içando","o guincho está subindo "+ESP[q[0]].n+". Suba no iate para ver a balança.","#7fe3ff")};
  z.iceFio=()=>{if(z.ica||!z.fio.length)return;let k=0;for(let i=1;i<z.fio.length;i++)if(z.fio[i][1]>z.fio[k][1])k=i;const q=z.fio.splice(k,1)[0];z.ica={q,f:1,t:0,deck:1};c.toca("chave")};
  z.baixa=()=>{const h=z.ica;if(!h||h.f!==3)return;if(soma(gelo)+h.q[1]>GELO||gelo.length>=60){C.aviso("Não cabe no cooler","ele leva até "+GELO+" kg. Devolva ao mar ou esvazie primeiro.","#ffb020");return}h.f=4;h.t=0;z.al=1;z.fecha=0;c.toca("porta")};
  z.devolve=()=>{const h=z.ica;if(!h||h.f!==3)return;h.f=6;h.t=0;c.toca("chave")};
  z.solta=()=>{const q=z.mao;if(!q)return;z.mao=null;C.aviso("Peixe solto",ESP[q[0]].n+" voltou para o recife.","#7fe3ff")};
  /* carga no nado: até 40% mais lento com 45 kg */
  z.lastro=()=>1-.4*Math.min(1,(z.total()+(z.mao?z.mao[1]:0))/45);
  const lista=()=>{const m={};let v=0;for(const q of gelo){const e=ESP[q[0]];(m[e.n]=m[e.n]||[0,0])[0]++;m[e.n][1]+=q[1];v+=q[1]*e.preco*((q[0]==="F24"&&q[1]>6||q[0]==="F15"&&q[1]>10)?.2:1)}return[Object.keys(m).map(n=>m[n][0]+" "+n+" ("+nu(m[n][1])+" kg)").join(", "),v]};
  z.dentro=()=>{if(!z.fio.length)return;if(soma(gelo)+z.total()>GELO||gelo.length+z.fio.length>60){C.aviso("Cooler cheio","ele leva até "+GELO+" kg.","#ffb020");return}const n=z.fio.length,k=z.total();for(const q of z.fio)gelo.push(q);z.fio.length=0;guarda();z.al=1;z.fecha=performance.now()+6e3;c.toca("porta");C.aviso("No gelo",n+(n>1?" peixes":" peixe")+" · "+nu(k)+" kg guardados. Total no cooler: "+gelo.length+" · "+nu(soma(gelo))+" kg.","#39d98a")};
  z.abre=()=>{z.al^=1;z.fecha=0;c.toca("porta");if(z.al){const l=lista();C.aviso("Cooler: "+gelo.length+(gelo.length===1?" peixe":" peixes")+" · "+nu(soma(gelo))+" kg",gelo.length?l[0]+". Valor no mercado: US$ "+Math.round(l[1])+".":"só gelo por enquanto.","#7fe3ff")}};
  z.esvazia=()=>{gelo.length=0;guarda();C.aviso("Cooler vazio","gelo novo e pronto para a próxima saída.")};
  z.perto=p=>(p.n==="sal"||p.n==="plat")&&Math.hypot(p.x-cx,p.z-cz)<(z.ica&&z.ica.f===3?4.6:p.n==="plat"?2.3:1.7);
  z.acoes=(L,p)=>{if(!z.perto(p))return;if(z.ica){if(z.ica.f===3)L.push(["Baixar no gelo ("+nu(z.ica.q[1])+" kg)",z.baixa],["Fotografar troféu",()=>{C.clarao();c.toca("foto");C.aviso("📷 Troféu",ESP[z.ica.q[0]].n+" · "+nu(z.ica.q[1])+" kg na balança do iate.","#2fd4ff")}],["Devolver ao mar",z.devolve]);return}if(z.fio.length&&z.fio.some(q=>q[1]>=12))L.push(["Içar e pesar",z.iceFio]);if(z.fio.length)L.push(["Guardar no cooler ("+z.fio.length+" · "+nu(z.total())+" kg)",z.dentro]);L.push([z.al?"Fechar cooler":"Abrir cooler",z.abre]);if(z.al&&gelo.length&&!z.fio.length)L.push(["Esvaziar cooler",z.esvazia])};
  z.txt=()=>z.fio.length?"Cinto: "+z.fio.length+" · "+nu(z.total())+" kg":"";
  /* debaixo d'água: na mão, à frente; no cinto, pendurados dos dois lados e arrastados para trás quando se nada */
  c.leva=f=>{const u=D();if(!u||!u.on)return;const cy=Math.cos(u.yaw),sy=Math.sin(u.yaw),ar=cl(u.kt/2.2,0,1);let n=0;for(const q of z.fio){const e=ESP[q[0]],s=tam(e,q[1]),l=e.t*s,la=n%2?1:-1,i=n>>1,pi=(1-ar)*1.25+(u.vp||0)*ar+Math.sin((c.tt||0)*1.7+n)*.10,cp=Math.cos(pi),bx=la*(.21+i*.05),tz=.12+i*.09+l*.46*cp;f(e,u.x+cy*bx+sy*tz,u.y-.20-i*.03-Math.sin(pi)*l*.46+(1-ar)*0,u.z-sy*bx+cy*tz,u.yaw+la*.10,pi,la*.25*(1-ar),s);n++}
    if(z.mao){const e=ESP[z.mao[0]],s=tam(e,z.mao[1]),d=.55+e.t*s*.28,cp=Math.cos(u.pit),b=-.30;f(e,u.x-sy*d*cp,u.y+.05+Math.sin(u.pit)*d+b,u.z-cy*d*cp,u.yaw+1.45,0,.15,s)}};
  /* no convés: tampa, peixes no gelo e a fieira pendurada em quem anda a bordo */
  z.quadro=(dt,longe)=>{const em=c.E&&c.E.m;if(z.mao&&(em==="bordo"||em==="bote"||!em)){const q=z.mao;z.mao=null;if(z.cabe(q[1])&&q[1]<=MAXKG)z.fio.push(q);else if(em==="bordo"&&q[1]<=GUINCHO&&!z.ica)z.ica={q,f:0,t:0};else C.aviso("O peixe ficou na água",ESP[q[0]].n+" era grande demais para levar por aqui.","#ffb020")}
    const h=z.ica,cl2=(v,d)=>cl(v,-d,d);let ta=Math.PI*1.5,tr=.98,ty=3.55;if(h){h.t+=dt;const e=ESP[h.q[0]],l=Math.min(2.45,e.t*tam(e,h.q[1]));
      if(h.f===0){ta=0;tr=2.72;ty=G9.a>6.1||G9.a<.15?.35:3.55;if(G9.y<.45){h.f=1;h.t=0;c.toca("splash")}}
      else if(h.f===1){ta=h.deck?Math.PI*1.5:0;tr=h.deck?1.02:2.72;ty=Math.max(3.72,2.35+l);if(ty>4.55)ty=4.55;if(G9.y>ty-.06){h.f=2;h.t=0}}
      else if(h.f===2){ty=Math.min(4.55,Math.max(3.72,2.35+l));tr=1.02;if(Math.abs(G9.a-ta)<.03&&Math.abs(G9.r-tr)<.05){h.f=3;h.t=0;C.aviso("⚖ "+nu(h.q[1])+" kg",e.n+" pendurado em cima do cooler. Baixe no gelo ou devolva ao mar.","#39d98a")}}
      else if(h.f===3)ty=Math.min(4.55,Math.max(3.72,2.35+l));
      else if(h.f===4){ty=cy+ch+Math.min(.55,l*.4);if(G9.y<ty+.05){gelo.push(h.q);guarda();C.aviso("No gelo",e.n+" · "+nu(h.q[1])+" kg. Total no cooler: "+gelo.length+" · "+nu(soma(gelo))+" kg.","#39d98a");z.ica=null;z.fecha=performance.now()+6e3}}
      else if(h.f===6){ta=0;tr=2.72;ty=G9.a>6.1||G9.a<.15?.2:4.55;if(G9.y<.3){C.aviso("Peixe solto",e.n+" voltou para o mar.","#7fe3ff");c.toca("splash");z.ica=null}}}
    /* a lança gira pelo lado de fora: 270° em cima do cooler, 360° para a água */
    {const g=ta===0?Math.PI*2:ta;G9.a+=cl2(g-G9.a,dt*.75);G9.r+=cl2(tr-G9.r,dt*.8);const lv=h?h.q[1]:0;G9.y+=cl2(ty-G9.y,dt*(h&&h.f===0?1.7:1.25-.7*Math.min(1,lv/200)));lanca.rotation.y=G9.a;const x=PX+Math.sin(G9.a)*G9.r,zz=PZ+Math.cos(G9.a)*G9.r,to=PY+AH-.05,ba=h&&h.f>0?Math.sin((h.t+3)*1.5)*.035*Math.exp(-h.t*.25):0;G9.x=x+ba;G9.z=zz;cabo.position.set(x,G9.y+.2,zz);cabo.scale.set(1,Math.max(.05,to-G9.y-.2),1);gan.position.set(x+ba,G9.y,zz);gan.rotation.y=G9.a;cabo.visible=gan.visible=lanca.visible}
    if(z.fecha&&performance.now()>z.fecha){z.fecha=0;z.al=0;c.toca("porta")}z.ab+=cl(z.al-z.ab,-dt*2.2,dt*2.2);tampa.rotation.x=Math.sin(z.ab*1.5708)*1.75;raiz.visible=!longe||!!C.revela;let n=0;const ic=kp.instanceColor.array,P=(e,kg,x,y,zz,a,pit,max)=>{if(n>=NP)return;const s=Math.min(max,e.t*tam(e,kg)),i=n*16,ca=Math.cos(a),sa=Math.sin(a),cp=Math.cos(pit),sp=Math.sin(pit);A[i]=ca*s;A[i+1]=0;A[i+2]=-sa*s;A[i+3]=0;A[i+4]=sa*sp*s;A[i+5]=cp*s;A[i+6]=ca*sp*s;A[i+7]=0;A[i+8]=sa*cp*s;A[i+9]=-sp*s;A[i+10]=ca*cp*s;A[i+11]=0;A[i+12]=x;A[i+13]=y;A[i+14]=zz;A[i+15]=1;ic[n*3]=e.c[0];ic[n*3+1]=e.c[1];ic[n*3+2]=e.c[2];n++};
    if(z.ab>.02)for(let k=0;k<Math.min(8,gelo.length);k++){const q=gelo[gelo.length-1-k];const g=q[1]>25;P(ESP[q[0]],q[1],g?cx:cx-.17+(k%2)*.34+(k%3-1)*.03,cy+ch-(g?.055:.10)+(k>>2)*.03,cz+ZG[(k>>1)%4],1.5708+(k%2?3.1416:0)+(k*37%10-5)*.02,0,g?.94:.62)}
    if(z.ica&&z.ica.f>0){const q=z.ica.q,e=ESP[q[0]],l=Math.min(2.45,e.t*tam(e,q[1]));P(e,q[1],G9.x,G9.y-.18-l*.5,G9.z,G9.a+.6+Math.sin(z.ica.t*.7)*.12,1.52,2.45)}
    const m=c.E&&c.E.m;if(m==="bordo"&&z.fio.length){const p=c.E.p,a=c.E.cor||0;for(let k=0;k<z.fio.length;k++){const q=z.fio[k],e=ESP[q[0]],l=Math.min(1.1,e.t*tam(e,q[1])),la=k%2?1:-1,r=.27+(k>>1)*.05,tz=.02+(k>>1)*.10;P(e,q[1],p.x+Math.cos(a)*la*r+Math.sin(a)*tz,p.y+.98-l*.5,p.z-Math.sin(a)*la*r+Math.cos(a)*tz,a+la*.4,1.45,1.1)}}
    kp.count=C.revela?NP:n;kp.visible=n>0||!!C.revela;if(n){kp.instanceMatrix.needsUpdate=true;kp.instanceColor.needsUpdate=true}};
  z.dispose=()=>{for(const q of lixo)q.dispose();if(raiz.parent)raiz.parent.remove(raiz);c.cinto=null;c.leva=null};void poe;void peso;return z}
