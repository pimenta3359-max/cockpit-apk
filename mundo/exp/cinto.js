/* Fieira no cinto e cooler do iate: o que se pesca vai amarrado no mergulhador e depois para o gelo. O limite é pelo peso. */
import{Obra,junta,inst,poe}from"./base.js";
import{ESP,peso}from"./especies.js";
import{balancas}from"./balancas.js";
export const MAXKG=25,MAXN=6,SOZINHO=60,GELO=250,GUINCHO=300;
const ZG=[.02,.12,-.08,.07],nu=v=>String(Math.round(v*10)/10).replace(".",","),cl=(v,a,b)=>v<a?a:v>b?b:v;
/* cooler na popa, entre as duas escadas: [x, piso, z, largura, altura, fundo] */
export const COOL=[0,1.55,8.74,1.16,.47,.46];
export function caixa(o){const[x,y,z,w,h,d]=COOL,B=[.93,.935,.92],G=[.80,.90,.96];o.alm("c",x,y,z,w,.10,d,.04,B);for(const s of[-1,1]){o.alm("c",x+s*(w/2-.035),y+.06,z,.07,h-.06,d,.03,B,{sombra:0});o.alm("c",x,y+.06,z+s*(d/2-.035),w,h-.06,.07,.03,B,{sombra:0})}
  o.q("c",[x-w/2+.06,y+h-.17,z+d/2-.06],[x+w/2-.06,y+h-.17,z+d/2-.06],[x+w/2-.06,y+h-.17,z-d/2+.06],[x-w/2+.06,y+h-.17,z-d/2+.06],G);for(let i=0;i<16;i++)o.cx3("c",x-w/2+.12+(i*37%23)/23*(w-.24),y+h-.18,z-d/2+.11+(i*53%17)/17*(d-.22),.07,.035+(i%3)*.012,.06,[.86,.94,.99],{sombra:0});
  for(const s of[-1,1]){o.cx3("c",x+s*.36,y+h-.13,z-d/2-.012,.08,.12,.03,[.14,.15,.17],{sombra:0});o.tub("c",[[x+s*(w/2+.012),y+.27,z-.10],[x+s*(w/2+.04),y+.22,z-.06],[x+s*(w/2+.04),y+.22,z+.06],[x+s*(w/2+.012),y+.27,z+.10]],.014,5,[.14,.15,.17])}}
/* corpo por família (altura) e largura pelo peso real para o comprimento da espécie: barracuda fina, xaréu alto e chato, atum roliço */
const ALT={F05:.80,F06:.85,F07:.92,F08:.92,F09:1,F10:.88,F11:.88,F12:.62,F13:.52,F14:.95,F15:.52,F16:.36,F17:.62,F18:.72,F19:.75,F20:.68,F21:.85,F22:.78,F23:.88,F35:.82,F36:.42},corpo=e=>{if(!e.al){e.al=ALT[e.k]||1.14;e.la=cl((e.kg?e.kg/(e.t*e.t*e.t):8)/(13.6*e.al),.5,1.25)}return e};
export function cinto(C,c){
  const T=C.T,I=c.iate,D=()=>c.D,NP=28,raiz=new T.Group,lixo=[];raiz.name="expCooler";I.raiz.add(raiz);const[cx,cy,cz,cw,ch,cd]=COOL;
  const o=new Obra;o.alm("c",0,0,-cd/2,cw+.02,.075,cd+.02,.035,[.95,.955,.94]);o.cx3("c",0,.07,-cd/2,cw-.24,.012,cd-.14,[.80,.83,.84],{sombra:0});const g0=junta(C,o,[.55,.62]),tampa=new T.Mesh(g0,I.mt);tampa.name="iateCoolerTampa";tampa.position.set(cx,cy+ch,cz+cd/2);raiz.add(tampa);lixo.push(g0);
  /* peixe de convés: corpo liso com dorso escuro e ventre claro, nadadeiras e olho, 1 m de comprimento, cabeça em -z */
  const p=new Obra,S=[[-.5,.004,.006,-.008],[-.485,.018,.022,-.024],[-.45,.032,.046,-.046],[-.39,.046,.078,-.074],[-.30,.057,.104,-.096],[-.18,.062,.121,-.116],[-.05,.060,.121,-.118],[.08,.048,.096,-.094],[.19,.033,.062,-.062],[.28,.019,.034,-.034],[.34,.012,.020,-.020],[.37,.010,.019,-.019]],NK=14;
  {const Q=p.k("c"),b=Q.p.length/3;for(let i=0;i<S.length;i++){const s=S[i],a=S[Math.max(0,i-1)],d=S[Math.min(S.length-1,i+1)],dz=d[0]-a[0]||1;for(let k=0;k<=NK;k++){const t=k/NK*Math.PI*2,sn=Math.sin(t),cs=Math.cos(t),h=cs>0?s[2]:-s[3],sl=((cs>0?d[2]-a[2]:a[3]-d[3])*Math.abs(cs)+(d[1]-a[1])*Math.abs(sn))/dz,nx=sn/s[1],ny=cs/h,l=Math.hypot(nx,ny)||1,L=Math.hypot(1,sl),q=cl(.5-cs*.75,0,1),gu=s[0]>-.345&&s[0]<-.29?.80:1,v=(.46+1.02*q*q*(3-2*q))*gu;p.v(Q,[sn*s[1],cs*h,s[0]],[nx/l/L,ny/l/L,-sl/L],0,0,[v,v,v*1.02])}}
    const w=NK+1;for(let i=0;i<S.length-1;i++)for(let k=0;k<NK;k++){const a=b+i*w+k;Q.i.push(a,a+w,a+1,a+1,a+w,a+w+1)}}
  /* cada nadadeira tem dois lados afastados, com a cor escurecendo para a ponta */
  const F=(a,b,q,d,v)=>{const e=.0035,o=(u,s)=>[u[0]+s*e,u[1],u[2]];p.q("c",o(a,1),o(b,1),o(q,1),o(d,1),[v,v,v]);p.q("c",o(d,-1),o(q,-1),o(b,-1),o(a,-1),[v,v,v])};
  for(const s of[1,-1]){F([0,s*.012,.35],[0,s*.10,.445],[0,s*.195,.52],[0,s*.055,.425],.62);F([0,s*.012,.35],[0,s*.055,.425],[0,0,.41],[0,0,.35],.7)}
  F([0,.112,-.13],[0,.175,-.07],[0,.118,.03],[0,.10,.06],.55);F([0,.09,.06],[0,.205,.13],[0,.095,.13],[0,.058,.19],.6);F([0,-.088,.07],[0,-.195,.15],[0,-.09,.14],[0,-.056,.20],.72);for(let i=0;i<4;i++)for(const s of[1,-1])F([0,s*(.050-i*.008),.21+i*.032],[0,s*(.066-i*.009),.235+i*.032],[0,s*(.047-i*.008),.238+i*.032],[0,s*(.046-i*.008),.225+i*.032],.75);
  for(const l of[-1,1]){const x=u=>[l*(u[0]+.0),u[1],u[2]],A1=[[.058,.004,-.27],[.074,-.012,-.16],[.066,-.030,-.17],[.058,-.022,-.27]].map(x);p.q("c",...(l>0?A1:A1.slice().reverse()),[.5,.5,.5]);p.q("c",...(l>0?A1.slice().reverse():A1).map(u=>[u[0]-l*.004,u[1],u[2]]),[.5,.5,.5]);p.bola("c",l*.037,.018,-.418,.0145,7,[1.1,1.1,1.0]);p.bola("c",l*.0435,.018,-.420,.0105,6,[.03,.03,.04])}
  F([0,-.052,-.40],[0,-.030,-.495],[0,-.036,-.495],[0,-.060,-.40],.35);
  const g1=junta(C,p,[.55,.62]),kp=inst(C,g1,I.mt,NP,"iatePescado");kp.frustumCulled=false;raiz.add(kp);lixo.push(g1,kp);const A=kp.instanceMatrix.array;
  /* guincho de popa: poste ao lado do cooler, lança que gira, carrinho que corre na lança, cabo, balança e gancho */
  const PX=1.05,PZ=8.98,PY=1.55,AH=3.25,mi=[.84,.86,.88],gu=new Obra;gu.cil("c",0,0,0,.11,.09,.10,10,mi);gu.cil("c",0,.08,0,.055,.05,AH,9,mi);gu.alm("c",0,AH-.05,1.36,.09,.11,3.0,.02,mi,{sombra:0});gu.tub("c",[[0,AH-.55,0],[0,AH-.04,.85]],.028,6,mi);gu.alm("c",0,1.0,.10,.20,.26,.16,.03,[.90,.55,.12],{sombra:0});gu.alm("c",0,AH+.03,-.16,.12,.12,.30,.03,[.2,.22,.25],{sombra:0});
  const g2=junta(C,gu,[.55,.62]),lanca=new T.Mesh(g2,I.mt);lanca.name="iateGuincho";lanca.position.set(PX,PY,PZ);raiz.add(lanca);lixo.push(g2);
  const ba=new Obra;ba.cil("c",0,0,0,.010,.010,1,5,[.25,.27,.3],{tampa:0});const g3=junta(C,ba,[.55,.62]),cabo=new T.Mesh(g3,I.mt);cabo.name="iateCaboGuincho";raiz.add(cabo);lixo.push(g3);
  const bl=new Obra;bl.alm("c",0,-.02,0,.17,.22,.08,.02,[.92,.62,.12]);bl.cx3("c",0,.05,.045,.12,.08,.012,[.05,.10,.07],{sombra:0});bl.cx3("c",0,.05,-.045,.12,.08,.012,[.05,.10,.07],{sombra:0});bl.tub("c",[[0,-.02,0],[0,-.10,0],[.045,-.15,0],[0,-.20,0],[-.05,-.16,0]],.012,5,mi);const g4=junta(C,bl,[.55,.62]),gan=new T.Mesh(g4,I.mt);gan.name="iateBalanca";raiz.add(gan);lixo.push(g4);
  let gelo=[];try{gelo=JSON.parse(localStorage.getItem("ex139c")||"[]").filter(q=>Array.isArray(q)&&ESP[q[0]]&&q[1]>0&&q[1]<600).slice(0,60)}catch(e){gelo=[]}const guarda=()=>{try{localStorage.setItem("ex139c",JSON.stringify(gelo))}catch(e){}if(c.placar)c.placar.gelo(gelo)};if(c.placar)c.placar.gelo(gelo);
  const z={raiz,fio:[],mao:null,gelo,ab:0,al:0};c.cinto=z;const soma=L=>{let s=0;for(const q of L)s+=q[1];return s},tam=(e,kg)=>e.kg?cl(Math.cbrt(kg/e.kg),.6,1.7):1;
  z.total=()=>soma(z.fio);z.cabe=kg=>!z.fio.length?kg<=SOZINHO:z.fio.length<MAXN&&z.total()+kg<=MAXKG;
  /* chamado pelo arpão (e pela vara): o peixe fica na mão até decidir */
  z.pega=(k,kg)=>{z.mao=[k,kg]};
  z.amarra=()=>{const q=z.mao;if(!q)return;const e=ESP[q[0]];if(!z.cabe(q[1])){C.aviso("Não cabe no cinto",q[1]>SOZINHO?"pesado demais para o cinto. Nade com ele até a popa do iate e pese em um dos três ganchos.":"o cinto leva até "+MAXKG+" kg ou "+MAXN+" peixes, ou um só peixe maior. Leve estes ao cooler primeiro.","#ffb020");return}z.fio.push(q);z.mao=null;c.toca("chave");C.aviso("Amarrado no cinto",e.n+" · "+nu(q[1])+" kg. No cinto: "+z.fio.length+" · "+nu(z.total())+" kg.","#39d98a")};
  /* içar: o mergulhador prende o peixe no gancho, ele sobe pingando, passa por cima do cooler e a balança mostra o peso */
  z.naPopa=()=>{const u=D();if(!u||!z.mao||u.y<-3.5)return false;const l=c.loc(u.x,u.z);return Math.abs(l[0])<5.5&&l[1]>8&&l[1]<17};
  z.icar=()=>{const q=z.mao;if(q&&z.pendura(q[0],q[1],"mar"))z.mao=null};
  z.iceFio=()=>{if(!z.fio.length)return;let k=0;for(let i=1;i<z.fio.length;i++)if(z.fio[i][1]>z.fio[k][1])k=i;if(z.pendura(z.fio[k][0],z.fio[k][1],"conves"))z.fio.splice(k,1)};
  const noGelo=(k,kg,q)=>{gelo.push([k,kg]);guarda();if(q)return;z.al=1;z.fecha=performance.now()+6e3;C.aviso("No gelo",ESP[k].n+" · "+nu(kg)+" kg. Total no cooler: "+gelo.length+" · "+nu(soma(gelo))+" kg.","#39d98a")};
  /* da vara: direto para o gelo (0) ou para um gancho com balança (1). O peixe vem encostado na plataforma */
  z.recebe=(k,kg,ic)=>{if(ic)return z.pendura(k,kg,"mar");if(soma(gelo)+kg>GELO||gelo.length>=60){C.aviso("Cooler cheio","ele leva até "+GELO+" kg.","#ffb020");return false}c.toca("porta");noGelo(k,kg);return true};
  balancas(C,c,z,{lanca,cabo,gan,PX,PZ,PY,AH,MAX:GUINCHO,topo:cy+ch,comp:(e,kg)=>Math.min(2.45,e.t*tam(e,kg)),cabeGelo:kg=>soma(gelo)+kg<=GELO&&gelo.length<60,poeGelo:noGelo});
  z.solta=()=>{const q=z.mao;if(!q)return;z.mao=null;C.aviso("Peixe solto",ESP[q[0]].n+" voltou para o recife.","#7fe3ff")};
  /* carga no nado: até 40% mais lento com 45 kg */
  z.lastro=()=>1-.4*Math.min(1,(z.total()+(z.mao?z.mao[1]:0))/45);
  const lista=()=>{const m={};let v=0;for(const q of gelo){const e=ESP[q[0]];(m[e.n]=m[e.n]||[0,0])[0]++;m[e.n][1]+=q[1];v+=q[1]*e.preco*((q[0]==="F24"&&q[1]>6||q[0]==="F15"&&q[1]>10)?.2:1)}return[Object.keys(m).map(n=>m[n][0]+" "+n+" ("+nu(m[n][1])+" kg)").join(", "),v]};
  z.dentro=()=>{if(!z.fio.length)return;if(soma(gelo)+z.total()>GELO||gelo.length+z.fio.length>60){C.aviso("Cooler cheio","ele leva até "+GELO+" kg.","#ffb020");return}const n=z.fio.length,k=z.total();for(const q of z.fio)gelo.push(q);z.fio.length=0;guarda();z.al=1;z.fecha=performance.now()+6e3;c.toca("porta");C.aviso("No gelo",n+(n>1?" peixes":" peixe")+" · "+nu(k)+" kg guardados. Total no cooler: "+gelo.length+" · "+nu(soma(gelo))+" kg.","#39d98a")};
  z.abre=()=>{z.al^=1;z.fecha=0;c.toca("porta");if(z.al){const l=lista();C.aviso("Cooler: "+gelo.length+(gelo.length===1?" peixe":" peixes")+" · "+nu(soma(gelo))+" kg",gelo.length?l[0]+". Valor no mercado: US$ "+Math.round(l[1])+".":"só gelo por enquanto.","#7fe3ff")}};
  z.esvazia=()=>{gelo.length=0;guarda();C.aviso("Cooler vazio","gelo novo e pronto para a próxima saída.")};
  z.perto=p=>(p.n==="sal"||p.n==="plat")&&Math.hypot(p.x-cx,p.z-cz)<(z.noGancho()?4.6:p.n==="plat"?2.3:1.7);
  z.acoes=(L,p)=>{if(!z.perto(p))return;const g=z.pertoG(p.x);if(z.fio.length&&z.livre()>=0)L.push(["Içar e pesar",z.iceFio]);if(g>=0)L.push(["Gancho "+(g+1)+": no gelo ("+nu(z.ganchos[g].kg)+" kg)",()=>z.baixaG(g)]);if(z.noGancho()&&z.fio.length)L.push(["Ganchos e balanças",()=>C.placar(1)]);if(z.fio.length)L.push(["Guardar no cooler ("+z.fio.length+" · "+nu(z.total())+" kg)",z.dentro]);L.push([z.al?"Fechar cooler":"Abrir cooler",z.abre]);if(!z.fio.length)L.push([z.noGancho()?"Ganchos e registro":"Registro do cooler",()=>C.placar(1)]);if(z.al&&gelo.length&&!z.fio.length)L.push(["Esvaziar cooler",z.esvazia])};
  z.txt=()=>z.fio.length?"Cinto: "+z.fio.length+" · "+nu(z.total())+" kg":"";
  /* debaixo d'água: na mão, à frente; no cinto, pendurados dos dois lados e arrastados para trás quando se nada */
  c.leva=f=>{const u=D();if(!u||!u.on)return;const cy=Math.cos(u.yaw),sy=Math.sin(u.yaw),ar=cl(u.kt/2.2,0,1);let n=0;for(const q of z.fio){const e=ESP[q[0]],s=tam(e,q[1]),l=e.t*s,la=n%2?1:-1,i=n>>1,pi=(1-ar)*1.25+(u.vp||0)*ar+Math.sin((c.tt||0)*1.7+n)*.10,cp=Math.cos(pi),bx=la*(.21+i*.05),tz=.12+i*.09+l*.46*cp;f(e,u.x+cy*bx+sy*tz,u.y-.20-i*.03-Math.sin(pi)*l*.46+(1-ar)*0,u.z-sy*bx+cy*tz,u.yaw+la*.10,pi,la*.25*(1-ar),s);n++}
    if(z.mao){const e=ESP[z.mao[0]],s=tam(e,z.mao[1]),d=.55+e.t*s*.28,cp=Math.cos(u.pit),b=-.30;f(e,u.x-sy*d*cp,u.y+.05+Math.sin(u.pit)*d+b,u.z-cy*d*cp,u.yaw+1.45,0,.15,s)}};
  /* no convés: tampa, peixes no gelo e a fieira pendurada em quem anda a bordo */
  z.quadro=(dt,longe)=>{const em=c.E&&c.E.m;if(z.mao&&(em==="bordo"||em==="bote"||!em)){const q=z.mao;z.mao=null;if(z.cabe(q[1])&&q[1]<=MAXKG)z.fio.push(q);else if(em==="bordo"&&q[1]<=GUINCHO&&z.livre()>=0)z.pendura(q[0],q[1],"mar");else C.aviso("O peixe ficou na água",ESP[q[0]].n+" era grande demais para levar por aqui.","#ffb020")}
    z.gira(dt);
    if(z.fecha&&performance.now()>z.fecha){z.fecha=0;z.al=0;c.toca("porta")}z.ab+=cl(z.al-z.ab,-dt*2.2,dt*2.2);tampa.rotation.x=Math.sin(z.ab*1.5708)*1.75;raiz.visible=!longe||!!C.revela;let n=0;const ic=kp.instanceColor.array,P=(e,kg,x,y,zz,a,pit,max)=>{if(n>=NP)return;const s=Math.min(max,corpo(e).t*tam(e,kg)),X=s*e.la,Y=s*e.al,i=n*16,ca=Math.cos(a),sa=Math.sin(a),cp=Math.cos(pit),sp=Math.sin(pit);A[i]=ca*X;A[i+1]=0;A[i+2]=-sa*X;A[i+3]=0;A[i+4]=sa*sp*Y;A[i+5]=cp*Y;A[i+6]=ca*sp*Y;A[i+7]=0;A[i+8]=sa*cp*s;A[i+9]=-sp*s;A[i+10]=ca*cp*s;A[i+11]=0;A[i+12]=x;A[i+13]=y;A[i+14]=zz;A[i+15]=1;ic[n*3]=e.c[0];ic[n*3+1]=e.c[1];ic[n*3+2]=e.c[2];n++};
    if(z.ab>.02)for(let k=0;k<Math.min(8,gelo.length);k++){const q=gelo[gelo.length-1-k];const g=q[1]>25;P(ESP[q[0]],q[1],g?cx:cx-.17+(k%2)*.34+(k%3-1)*.03,cy+ch-(g?.055:.10)+(k>>2)*.03,cz+ZG[(k>>1)%4],1.5708+(k%2?3.1416:0)+(k*37%10-5)*.02,0,g?.94:.62)}
    z.pinta(P);
    const m=c.E&&c.E.m;if(m==="bordo"&&z.fio.length){const p=c.E.p,a=c.E.cor||0;for(let k=0;k<z.fio.length;k++){const q=z.fio[k],e=ESP[q[0]],l=Math.min(1.1,e.t*tam(e,q[1])),la=k%2?1:-1,r=.27+(k>>1)*.05,tz=.02+(k>>1)*.10;P(e,q[1],p.x+Math.cos(a)*la*r+Math.sin(a)*tz,p.y+.98-l*.5,p.z-Math.sin(a)*la*r+Math.cos(a)*tz,a+la*.4,1.45,1.1)}}
    if(c.pesca)c.pesca.desenha(P);kp.count=C.revela?NP:n;kp.visible=n>0||!!C.revela;if(n){kp.instanceMatrix.needsUpdate=true;kp.instanceColor.needsUpdate=true}};
  z.dispose=()=>{z.recolhe();for(const q of lixo)q.dispose();if(raiz.parent)raiz.parent.remove(raiz);c.cinto=null;c.leva=null};void poe;void peso;return z}
