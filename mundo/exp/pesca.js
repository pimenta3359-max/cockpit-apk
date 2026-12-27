/* Pesca com vara na popa do iate: popping, jigging vertical e corrico. Junta a briga (pescabriga.js), o desenho (pescafis.js), a fauna do lugar, o sonar, o cooler e os colegas a bordo.
   Um desenho para varas, linhas, iscas e mãos; outro, só na hora do respingo. O peixe fisgado sai na malha de peixes do cooler. Nada nasce dentro do passo. */
import{TEC,VARAS,EST,RACK,PORTA,PDIR,DESCENDER,compr,mordem,sorteiaZ,pesoV,ESP}from"./pescacfg.js";
import{album}from"./especies.js";
import{apetrecho}from"./pescafis.js";
import{briga,fisgou,FASE}from"./pescabriga.js";
const cl=(v,a,b)=>v<a?a:v>b?b:v,dif=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),h6=1/60,nu=v=>String(Math.round(v*10)/10).replace(".",","),r2=v=>Math.round(v*100)/100,KE=Object.keys(ESP),NC=14,PESO=14;
export function pesca(C,c,borrifo){
  const T=C.T,{M,F,S,J,iate:I,E}=c,H=apetrecho(C,I),R=H.R,LO={x:0,y:0,z:0},W={x:0,y:0,z:0},W2={x:0,y:0,z:0},EL=new Float32Array(6),AL=album(c),rnd=Math.random;
  /* reserva marinha: nada de anzol; no naufrágio, só longe dele */
  const PARQUE=!S.arpao&&S.k!=="lib",proibe=()=>PARQUE||S.k==="lib"&&Math.hypot(F.x-J.mergulho[0][0],F.z-J.mergulho[0][1])<400;
  R.forEach((r,i)=>Object.assign(r,{st:0,loc:0,dono:null,cl:0,L:.6,x:0,y:0,z:0,vx:0,vy:0,vz:0,ten:0,drag:[.55,.55,.40][VARAS[i]],e:null,kg:0,est:1,fa:0,slip:0,rev:0,solto:0,tq:0,el:.8,az:0,at:0,j:0,bt:0,ti:0,q9:0,ux:0,uy:0,uz:0,sg:0,gm:0,tr:null,ax:0,ay:0,az2:0,novo:1,aco:TEC[VARAS[i]].aco,px:0,py:0,pz:0,ja:1,tax:0,tan:0}));
  const z={R,mao:-1,k:{rec:0,act:0,solta:0},carga:0,peixes:null,estat:null,livre:null};c.pesca=z;let tp=0,th=0,sp0="",tq0=0,mt=null,pe=null,tb=1;
  const evento=(n,d)=>{try{dispatchEvent(new CustomEvent("fishing:"+n,{detail:d}))}catch(e){}},fala=(a,b,k)=>C.aviso(a,b,k);
  /* respingo: mesmos pontos e mesmo programa do borrifo da proa */
  const ms=borrifo.material.clone();ms.uniforms.uS.value=new T.Vector4(-1,1,1,0);const ks=new T.Points(borrifo.geometry,ms);ks.name="iateRespingo";ks.frustumCulled=false;ks.renderOrder=7;ks.visible=false;c.raiz.add(ks);
  const agua=(x,zz,f,som)=>{ks.position.set(x,M.onda(x,zz,1),zz);ms.uniforms.uS.value.set(0,f,f,0);c.anel(x,zz,.5+f*.9);if(som)c.toca(som)};
  /* lugar -> barco */
  const lo=(x,y,zz,o)=>{const q=c.loc(x,zz);o.x=q[0];o.z=q[1];o.y=y-F.y+o.z*Math.sin(F.pit)+o.x*Math.sin(F.rol);return o};
  const maior=()=>{let m=0;for(const r of R)m=Math.max(m,r.cl);return Math.max(Math.round(Date.now()/100)/10,m+.1)};
  const minha=()=>z.mao>=0?R[z.mao]:null,livrePorta=()=>[2,3].find(p=>!R.some(r=>r.loc===p));
  const zera=r=>{r.L=.6;r.e=null;r.ten=0;r.slip=r.rev=0;r.solto=0;r.at=0;r.sg=0;r.tax=0;r.ja=1;r.vx=r.vy=r.vz=0;r.est=1;r.q9=0},noRack=r=>{zera(r);r.st=0;r.loc=0;r.dono=null;r.novo=1;r.gira=0};
  z.pode=p=>p.n==="plat"||p.n==="sal"&&p.z>6.05;
  z.pega=i=>{const r=R[i];if(z.mao>=0||r.loc===1)return;const de=r.loc;r.cl=maior();r.dono=1;r.loc=1;z.mao=i;r.az=E.cor||0;r.el=1;if(!de){zera(r);r.st=1;c.toca("clique");const t=TEC[r.t];
      if(proibe())fala("Capitania dos Portos","reserva marinha: em "+S.nome+" vale pescar e soltar. Nada pode ser guardado.","#ffb020");
      else fala(t.n+" · "+t.linha,r.t===0?"segure Arremessar (ou Espaço) para carregar e solte para lançar. Depois dê toques: cada estouro na água chama peixe.":r.t===1?"toque em Soltar isca (ou Espaço) para o jig descer até o fundo. Depois dê toques e recolha no ritmo.":"encaixe no porta-vara e navegue de 5 a 10 nós. Se a carretilha cantar, corra para a popa!")}
    else if(r.st===4)r.st=3;else if(r.st===5)z.fisga(r)};
  z.guarda=()=>{const r=minha();if(!r)return;if(r.st===7)z.solta(1);z.mao=-1;noRack(r);z.carga=0;c.toca("clique")};
  z.encaixa=()=>{const r=minha(),p=livrePorta();if(!r||r.t!==2||!p)return;r.loc=p;z.mao=-1;if(r.st===1||r.st===3){if(r.st===1){r.L=2;soltaIsca(r)}r.st=4}c.toca("clique");if(!z.f1){z.f1=1;fala("Corrico","a isca sai sozinha quando o barco anda. O melhor é entre 5 e 10 nós.","#7fe3ff")}};
  const soltaIsca=r=>{r.x=r.px;r.y=r.py-.6;r.z=r.pz;r.vx=r.vy=r.vz=0;r.ja=1};
  z.freio=d=>{const r=minha();if(!r)return;const v=cl(Math.round((r.drag+d)*20)/20,.1,1);if(v!==r.drag){r.drag=v;c.toca("clique")}};
  z.tecla=(k,on)=>{if(z.k[k]===on)return;z.k[k]=on;const r=minha();if(!r)return;
    if(k==="solta"&&on&&r.st===3){r.solto=r.solto?0:1;c.toca("clique");return}
    if(k!=="act")return;
    if(r.st===1){if(r.t===0){if(on)z.carga=.001;else if(z.carga>0)arremessa(r)}else if(on){if(r.t===1){soltaIsca(r);r.st=3;r.solto=1;r.L=1.4;r.fz=0;c.toca("clique")}else{soltaIsca(r);r.st=3;r.L=2;r.solto=1;c.toca("clique")}}}
    else if(on&&r.st===3)toque(r);else if(on&&r.st===5)z.fisga(r)};
  const arremessa=r=>{const q=z.carga;z.carga=0;const a=r.az,al=15+50*q,th=.60,v=Math.sqrt(al*9.81/Math.sin(2*th))*1.06,k=F.psi,fx=-Math.sin(a),fz=-Math.cos(a),X=fx*Math.cos(-k)+fz*Math.sin(-k),Z=-fx*Math.sin(-k)+fz*Math.cos(-k);soltaIsca(r);r.y=r.py;r.vx=X*v*Math.cos(th)+Math.sin(F.psi)*F.u;r.vz=Z*v*Math.cos(th)-Math.cos(F.psi)*F.u;r.vy=v*Math.sin(th);r.st=2;r.j=0;r.L=1;r.chi=.35;r.at=0;c.toca("arremesso")};
  const toque=r=>{const n=mt,d=n-r.q9;r.q9=n;r.tq=1;const bom=d>.45&&d<2.8?1:.35;if(r.t===0){if(r.d<4)return;r.L=Math.max(3,r.L-.45);agua(r.x,r.z,.42,"pop");r.at=cl(r.at+.26*bom,0,1)}else if(r.t===1&&!r.solto){r.L=Math.max(2,r.L-.6);r.at=cl(r.at+.24*bom,0,1);r.vy=Math.max(r.vy,1.2)}else if(r.t===2)r.at=cl(r.at+.1,0,1)};
  z.fisga=r=>{if(!r.e)return;r.st=6;const e=r.e;fisgou(r,e,r.kg,rnd,r.aco);r.L=Math.max(1.6,r.d);r.solto=0;/* o ladrão de peixe: quase sempre espera o peixe cansar */const p=r.kg>12?S.k==="ban"?.18:.08:0;r.tax=rnd()<p?70+rnd()*60:0;c.toca("estouro");if(r.loc===1)fala("Fisgou!",r.t===1?"segure firme: não deixe ele chegar ao fundo.":"deixe correr quando a carretilha cantar; recolha quando ele parar.","#39d98a")};
  /* fim ruim */
  const perde=(r,out,t,s)=>{const e=r.e;evento("catchResult",{outcome:out,speciesId:e?e.k:null,weightKg:r.kg||0,lengthCm:e?compr(e,r.kg):0});z.ult=out;fala(t,s,"#ff8a5a");r.e=null;r.ten=0;r.slip=0;if(out==="HOOK_SPIT"){r.st=r.loc===1?3:4;r.at=.2;r.vx=r.vy=r.vz=0;return}r.st=8;r.j=2.4;c.toca("tiro")};
  /* embarque: ficha do peixe */
  const embarca=r=>{const e=r.e,kg=Math.round(r.kg*10)/10,m=AL.mem,k="kg_"+e.k,rec=!(m[k]>=kg),xp=Math.round(e.xp*cl(kg/(e.kg||kg),.5,3));if(rec)m[k]=kg;m.xp=(m.xp||0)+xp;AL.guarda();r.st=7;r.ten=0;r.slip=0;r.j=0;r.fa=0;const ci=e.k==="F24"&&kg>6||e.k==="F15"&&kg>10,rv=proibe(),so=e.pr||rv;r.tr={k:e.k,n:e.n,ci:e.ci,kg,cm:compr(e,kg),tec:TEC[r.t].n,local:S.nome,rec,xp,so:!!so,nota:so?(e.pr?"Espécie protegida: não pode ser retida. Foto e de volta ao mar.":"Reserva marinha: não pode ser retido. Foto e de volta ao mar."):ci?"Risco de ciguatera nesse tamanho: melhor soltar.":DESCENDER[e.k]?"Veio do fundo: ao soltar, a tripulação usa o descensor.":""};z.ult="LANDED";if(c.placar)c.placar.pegou(e.k,kg,r.t);evento("catchResult",{outcome:"LANDED",speciesId:e.k,weightKg:kg,lengthCm:r.tr.cm});agua(r.x,r.z,.7,"splash");c.toca("acerto")};
  const fecha=r=>{r.tr=null;r.e=null;zera(r);r.st=1};
  z.solta=q=>{const r=minha();if(!r||r.st!==7)return;const e=r.e;z.livre={e,kg:r.kg,x:r.x,y:r.y,z:r.z,t:0,a:rnd()*6.28};agua(r.x,r.z,.5,"splash");fecha(r);if(!q)fala("Solto com vida",e.n+(DESCENDER[e.k]?" desceu com o descensor até o fundo.":" voltou nadando para o fundo."),"#7fe3ff")};
  z.foto=()=>{const r=minha();if(!r||!r.tr)return;C.clarao();c.toca("foto");fala("📷 Troféu",r.tr.n+" · "+nu(r.tr.kg)+" kg · "+r.tr.cm+" cm","#2fd4ff")};
  z.poe=ic=>{const r=minha();if(!r||!r.tr||r.tr.so)return;const q=r.tr,cn=c.cinto;if(!cn.recebe(q.k,q.kg,ic))return;fecha(r)};
  /* botões do convés e do leme */
  const perto=(p,q,d)=>(p.n==="sal"||p.n==="plat")&&Math.hypot(p.x-q[0],p.z-q[2])<d,nomeV=i=>["Vara de popping","Vara de jigging","Vara de corrico","Vara de corrico"][i],lado=r=>r.loc===2?"bombordo":"boreste";
  z.acoes=(A,p)=>{const r=minha();if(r){if(r.st===7){const q=r.tr;A.push(["Soltar com vida",()=>z.solta(0)]);if(!q.so){A.push(["Pesar no gancho",()=>z.poe(1)]);if(q.kg<=40)A.push(["Guardar no cooler",()=>z.poe(0)])}A.push(["Fotografar",z.foto]);return true}
      if(r.st===1||r.st===3||r.st===4){if(r.t===2&&livrePorta())A.push(["Encaixar",z.encaixa]);if(r.st===1)A.push([r.aco?"Líder: aço":"Líder: fluor",()=>{r.aco=r.aco?0:1;fala(r.aco?"Líder de aço":"Líder de fluorcarbono",r.aco?"segura cavala, wahoo e barracuda, mas os outros desconfiam.":"quase invisível; peixe de dente corta fácil.")}]);A.push(["Guardar",z.guarda])}
      else if(r.st===6)A.push(["Cortar a linha",()=>{perde(r,"LINE_SNAP","Linha cortada","você deixou o peixe ir.")}]);return true}
    for(const q of R)if(q.loc>1&&perto(p,PORTA[q.loc-2],2.3))A.unshift([q.st===5||q.st===6?"Pegar a vara (peixe!)":"Pegar a vara de "+lado(q),()=>z.pega(q.i)]);
    if(p.z>7.4&&perto(p,[-1.5,0,8.95],1.5)&&p.x<-.72){let co=0;for(const q of R)if(!q.loc&&!(co&&q.t===2)){if(q.t===2)co=1;A.push([nomeV(q.i),()=>z.pega(q.i)])}return A.length>0}return false};
  z.acoesLeme=A=>{const r=R.find(q=>q.loc>1&&(q.st===5||q.st===6));if(r&&F.ma>.04)A.unshift(["Peixe! Parar motores",()=>{F.alvo=null;F.ap=0;F.ma=0}])};
  /* a vara de cada um: base, direção e altura, no referencial do barco */
  const pose=(r,dt,ms1)=>{let bx,by,bz,ux,uy,uz,wx,wy,wz;const t=TEC[r.t];
    if(r.loc===0){const p=RACK[r.i];bx=p[0];by=p[1];bz=p[2];ux=0;uy=1;uz=0;wx=0;wy=0;wz=1}
    else if(r.loc>1){const k=r.loc-2,p=PORTA[k],d=PDIR[k],l=Math.hypot(d[0],d[1],d[2]);bx=p[0];by=p[1];bz=p[2];ux=d[0]/l;uy=d[1]/l;uz=d[2]/l;wx=-ux*uy;wy=1-uy*uy;wz=-uz*uy}
    else{let px,py,pz,cor,pit=0;if(ms1){px=E.p.x;py=E.p.y;pz=E.p.z;cor=E.cor||0;pit=c.olho?c.olho.pitch:0;const st=r.st;let al=r.t===1?.22:.62,v=2.2;r.tq=Math.max(0,r.tq-dt*3.2);if(st===1&&r.t===0){al=.95;if(z.carga>0){al=.95+1.35*Math.min(1,z.carga*1.6);v=4.5}}else if(st===2){r.chi-=dt;al=r.chi>0?.35:.7;v=11}else if(st===3){al+=r.tq*.55;v=7}else if(st===5){al=.45+.1*Math.sin(r.j*40);v=6}else if(st===6||st===7){const b=st===6&&z.k.act;al=st===7?.95:b?1.20:.42;v=b?1.5-cl(r.ten/t.max,0,1)*.9:2.1}al+=cl(pit,-.9,.7)*(z.carga>0?0:.32);r.el+=cl(al-r.el,-v*dt,v*dt);r.az+=dif(cor,r.az)*Math.min(1,dt*(st===6?6:11));}
      else{const g=c.gente.get(r.dono);if(!g){bx=0;return false}px=g.x;py=g.y;pz=g.z;r.az+=dif(g.yaw+F.psi,r.az)*Math.min(1,dt*8);r.el+=((r.el9===undefined?.6:r.el9)-r.el)*Math.min(1,dt*7)}
      const a=r.az,fx=-Math.sin(a),fz=-Math.cos(a),ce=Math.cos(r.el),se=Math.sin(r.el);bx=px+fx*.15+Math.cos(a)*.02;by=py+1.0;bz=pz+fz*.15-Math.sin(a)*.02;ux=fx*ce;uy=se;uz=fz*ce;wx=-fx*se;wy=ce;wz=-fz*se}
    /* para onde a linha puxa */
    let qx=0,qy=-1,qz=0;if(r.st>1&&r.st!==8){lo(r.x,r.y,r.z,LO);qx=LO.x-(r.ponta[0]||bx);qy=LO.y-(r.ponta[1]||by);qz=LO.z-(r.ponta[2]||bz);const l=Math.hypot(qx,qy,qz)||1;qx/=l;qy/=l;qz/=l}
    const fo=r.st===6||r.st===5?cl(r.ten/t.max,0,1.15):r.st===7?.35:r.st===3&&r.t===1&&!r.solto?.10+r.tq*.22:r.st===3?.05+r.tq*.2:r.st===4&&F.kt>1?cl(.06+F.kt*.011,0,.2):r.st===2&&r.chi>0?.30:.025,tr=(r.fa===4&&r.st===6?Math.sin(r.bt*31)*.10*cl(r.ten/t.max+.2,0,1):0)+(r.st===4?Math.sin(mt*9+r.i)*.012:0);
    H.enverga(r,bx,by,bz,ux,uy,uz,wx,wy,wz,fo,qx,qy,qz,tr);return true};
  /* física da isca e do peixe das varas que são minhas */
  const passo=(r,h,q)=>{const t=TEC[r.t],on=M.onda(r.x,r.z,1),ec=q.ec;q.onda=on;q.cx=ec.cx;q.cz=ec.cz;const dx=r.x-q.tx,dy=r.y-q.ty,dz=r.z-q.tz;r.d=Math.hypot(dx,dy,dz);
    if(r.st===2){r.vy-=9.81*h;const V=Math.hypot(r.vx-q.vx,r.vy,r.vz-q.vz),k=.0055*V*h;r.vx-=(r.vx-q.vx)*k;r.vz-=(r.vz-q.vz)*k;r.vy-=r.vy*k;r.x+=r.vx*h;r.y+=r.vy*h;r.z+=r.vz*h;r.L=r.d+.3;if(r.y<=on){if(M.costa(r.x,r.z)>-.5){fala("Isca em terra","arremesse para o lado do mar.","#ffb020");zera(r);r.st=1;return}r.st=3;r.y=on;r.vx=r.vy=r.vz=0;r.L=r.d+.6;agua(r.x,r.z,.45,"splash")}return}
    if(r.st===3||r.st===4){const fu=M.fundo(r.x,r.z);r.rev=0;const rec=q.rec;
      if(r.t===0){r.x+=ec.cx*.7*h;r.z+=ec.cz*.7*h;r.y=on-.02;if(rec){r.rev=t.rec*rec;r.L=Math.max(1.4,r.L-r.rev*h);r.at=cl(r.at+h*.045,0,.55)}}
      else if(r.t===1){const a=Math.min(1,h*3.4),am=r.solto?1:.7;r.vx+=(ec.cx*am-r.vx)*a;r.vz+=(ec.cz*am-r.vz)*a;r.vy+=(-2.2-r.vy)*a;r.x+=r.vx*h;r.y+=r.vy*h;r.z+=r.vz*h;if(r.solto){r.L=Math.min(t.lin,Math.max(r.L,r.d+.05))}else if(rec){r.rev=t.rec*rec;r.L=Math.max(1.4,r.L-r.rev*h);r.at=cl(r.at+h*.06,0,.7)}
        if(r.y<=-fu+.12){r.y=-fu+.12;r.vy=0;if(r.solto&&!r.fz){r.fz=1;r.solto=0;r.L=r.d+.05;c.toca("pop");fala("Jig no fundo",nu(fu)+" m. Agora toques de vara e recolhimento no ritmo.","#7fe3ff")}}else if(r.solto&&r.y>-fu+3)r.fz=0}
      else{const alvo=r.st===4?46+16*(r.loc-2):0,k=F.kt;if(r.st===4&&r.L<alvo&&k>1.2)r.L+=Math.min(3.2,k*.45)*h;if(r.st===3&&r.solto)r.L=Math.min(70,r.L+2.2*h);if(rec&&r.st===3){r.rev=t.rec*rec;r.L=Math.max(1.4,r.L-r.rev*h);r.solto=0}const pf=k>1?cl((r.loc===2?4.2:6.4)*(1.45-k*.06),1.2,8):cl(-r.y+.35*h*10,1,fu*.8);r.x+=ec.cx*h;r.z+=ec.cz*h;r.y+=(Math.max(-pf*cl(r.L/30,.1,1),-fu+.6)-r.y)*Math.min(1,h*.8)}
      /* a linha não estica: puxa a isca */
      const ex=r.x-q.tx,ey=r.y-q.ty,ez=r.z-q.tz,d=Math.hypot(ex,ey,ez);if(d>r.L){const k=r.L/d;if(r.t===1){r.x=q.tx+ex*k;r.y=q.ty+ey*k;r.z=q.tz+ez*k;if(r.vy<0)r.vy*=.86}else{const a=Math.max(0,r.L*r.L-ey*ey),b=Math.sqrt(a)/(Math.hypot(ex,ez)||1);r.x=q.tx+ex*Math.min(1,b);r.z=q.tz+ez*Math.min(1,b)}}
      r.ten=r.t===2&&F.kt>1?.03*t.max+F.kt*.12:0;r.at=Math.max(0,r.at-h*.075);if(r.y>on-.02&&r.t!==1)r.y=on-.02;
      if(r.L<=(r.t===1?q.ty-on+.8:4.2)&&rec&&r.st===3){zera(r);r.st=1;return}
      r.ti-=h;if(r.sg>0){r.sg-=h;if(r.sg<=0)ataque(r)}else if(r.ti<=0){r.ti=.25;tenta(r,fu,q)}return}
    if(r.st===5){r.j-=h;r.x+=ec.cx*h;r.z+=ec.cz*h;r.ten=t.max*(.22+.12*Math.sin(r.j*33));if(r.loc>1){r.slip=2.4;r.L+=2.4*h}if(r.j<=0){if(r.loc>1&&rnd()<.88)z.fisga(r);else{const e=r.e;r.e=null;r.slip=0;r.st=r.loc>1?4:3;r.at=.25;z.ult="MISS";fala("Escapou",r.loc>1?"bateu e não firmou no anzol.":e.n+" bateu e largou. Fisgue logo na pancada.","#ffb020")}}return}
    if(r.st===6){const f=briga(r,h,q,rnd);r.gm=r.rev;if(r.sai===1){agua(r.x,r.z,1.1,"splash");r.sai=0}else if(r.sai===2){agua(r.x,r.z,1.5,"estouro");r.sai=0}
      if(f){const e=r.e;perde(r,f==="anzol"?"HOOK_SPIT":"LINE_SNAP",f==="anzol"?"Cuspiu o anzol":f==="recife"?"Cortou no recife":f==="casco"?"Cortou no casco":f==="dentes"?"Cortou com os dentes":"A linha estourou",f==="anzol"?"a linha ficou frouxa. Mantenha sempre a vara envergada.":f==="recife"?e.n+" levou a linha para as pedras. Aperte o freio antes de ele chegar ao fundo.":f==="casco"?"o peixe passou por baixo do barco. Quem está no leme pode girar a popa para ele.":f==="dentes"?e.n+" tem dentes afiados. Use líder de aço.":"tensão demais. Alivie o freio nas corridas.");return}
      if(r.tax&&r.bt>r.tax){r.tax=0;r.tan=3.4;fala("Tubarão atrás do seu peixe!","recolha rápido antes que ele alcance.","#ff6a5a")}
      if(r.tan>0){r.tan-=h;if(r.tan<=0&&r.d>8){agua(r.x,r.z,1.3,"estouro");if(rnd()<.55){r.kg=Math.round(r.kg*5)/10;r.est=.08;r.f0*=.5;r.tm=1;fala("O tubarão mordeu","sobrou metade do peixe: "+nu(r.kg)+" kg.","#ff8a5a")}else{perde(r,"TAX_MAN","O tubarão levou","cortou o líder e foi embora com o peixe.");return}}}
      if(r.loc===1&&r.L-(q.ty-on)<=3.6&&r.d<8&&r.est<.36&&!r.ar)embarca(r);return}
    if(r.st===7){if(r.kg<=PESO){/* peixe pequeno sobe pendurado na linha, na frente de quem pescou */const fx=-Math.sin(r.az),fz=-Math.cos(r.az);c.mun(E.p.x+fx*1.5-Math.cos(r.az)*.52,E.p.y+1.50+Math.min(.45,q.alt||0),E.p.z+fz*1.5+Math.sin(r.az)*.52,W2);const a=Math.min(1,h*3.2);r.x+=(W2.x-r.x)*a;r.y+=(W2.y-r.y)*a;r.z+=(W2.z-r.z)*a;r.j+=h;r.L=r.d;return}/* os grandes ficam na flor d'água, atrás da plataforma */c.mun(cl(E.p.x+2.9+(-Math.sin(r.az))*3,-5,5),0,14.4,W2);const a=Math.min(1,h*1.8);r.x+=(W2.x-r.x)*a;r.z+=(W2.z-r.z)*a;r.y+=(M.onda(r.x,r.z,1)+.30-r.y)*Math.min(1,h*5);r.j+=h;if(r.j%2.6<h)agua(r.x,r.z,.32,r.j<8?"splash":null);r.L=r.d;return}
    if(r.st===8){r.j-=h;if(r.j<=0){if(r.loc===1){zera(r);r.st=1}else noRack(r)}}};
  /* chance de ataque: precisa da isca trabalhando, na água certa */
  const tenta=(r,fu,q)=>{if(r.t<2&&r.st!==3)return;let k=0;const prof=Math.max(0,-r.y);if(r.t===0){if(r.d<7)return;k=r.at/11}else if(r.t===1){if(prof<4||r.solto&&!r.fz&&rnd()<.6)return;let p=1;if(pe)for(let i=0;i<z.nP;i++)if(Math.abs(pe[i*2]-prof)<4)p=2.6;k=(.05+r.at)*p/16}else{const v=F.kt;if(r.L<26)return;k=(v<3||v>12.5?.04:v<5||v>10?.45:1)/30}
    const s=mordem(S,r.t,prof,fu,z.dia,r.aco);if(s<=0)return;k*=cl(s/1.9,.3,1.35)*(z.lento||1);if(rnd()<k*.25){r.zz=sorteiaZ(S,s,rnd());r.sg=r.t===0?.9+rnd()*.6:.05;if(r.t===0)c.anel(r.x,r.z,.9)}};
  const ataque=(r,f)=>{const e=f||r.zz.e;r.e=e;r.kg=pesoV(e,rnd(),rnd());r.st=5;r.j=1.8;r.sg=0;evento("strike",{rodSlot:r.i,technique:TEC[r.t].k,speciesId:e.k,isTrolling:r.t===2});if(r.t===0)agua(r.x,r.z,1.5,"estouro");else c.toca("pop");if(r.loc>1){c.toca("estouro");fala("Peixe na vara de "+lado(r)+"!","a carretilha está cantando. Corra para a popa e pegue a vara.","#ff8a5a")}};
  z.forca=k=>{const r=R.find(q=>q.dono===1&&(q.st===3||q.st===4));if(r&&ESP[k]&&ESP[k].kg){r.d=r.d||r.L;ataque(r,ESP[k]);return true}return false};
  /* um quadro: poses, passos fixos, linha e desenho */
  const Q={M,loc:c.loc,tx:0,ty:0,tz:0,rec:0,cx:0,cz:0,onda:0,ec:{cx:0,cz:0},vx:0,vz:0};let ac=0;
  z.quadro=(q,dt,db)=>{mt=q.t;z.dia=q.dia;const em=E.m,so=minha();if(ms.uniforms.uS.value.x>=0){const v=ms.uniforms.uS.value;v.x+=dt;if(v.x>1.7)v.x=-1}ks.visible=!!C.revela||ms.uniforms.uS.value.x>=0&&db<400;ms.uniforms.uD.value=q.dia;ms.uniforms.uH.value=C.r.domElement.height*.8;
    if(so&&(em!=="bordo"||!z.pode(E.p))){if(so.st===6)perde(so,"LINE_SNAP","Peixe perdido","você largou a vara.");z.mao=-1;noRack(so);z.carga=0}
    if(z.carga>0)z.carga=Math.min(1,z.carga+dt/1.35);z.k.act||(z.carga=0);
    const vk=q.vento[1]*.5144,va=(q.vento[0]+180)*Math.PI/180;Q.vx=Math.sin(va)*vk;Q.vz=-Math.cos(va)*vk;
    const ver=db<300&&I.raiz.visible;H.mesh.visible=ver||!!C.revela;ac=Math.min(.13,ac+dt);const n=Math.min(8,Math.floor(ac/h6+1e-6));ac-=n*h6;let mm=0,fr=0,rv=0,jd=-1;const pm=c.tp||em!=="bordo";
    lo(q.cx,q.cy,q.cz,W);const cx=W.x,cy=W.y,cz=W.z;
    for(const r of R){const eu=r.dono===1,na=r.loc===1&&eu;
      if(r.dono!==null&&!eu&&r.loc===1&&!c.gente.get(r.dono)){noRack(r);continue}
      if(r.loc===0){if(r.novo){r.novo=0;pose(r,dt,0);H.escreve(r);const b=r.B,p=r.ponta;H.isca(r,b[6]+.02,b[7]+.12,b[8]+.03,0,1,.01,.9);for(let i=0;i<H.NL;i++){const k=i/(H.NL-1),o=H.NO+i*3;r.F[o]=p[0]+(b[6]-p[0])*k;r.F[o+1]=p[1]+(b[7]+.22-p[1])*k;r.F[o+2]=p[2]+(b[8]+.03-p[2])*k}H.linha(r,p[0],2.6,p[2]+1.2)}continue}
      if(!pose(r,dt,na))continue;const p=r.ponta;c.mun(p[0],p[1],p[2],W);
      if(eu){if(r.st===1){r.x=W.x;r.y=W.y-.6;r.z=W.z}else{const ax=r.novo?W.x:r.px,ay=r.novo?W.y:r.py,az=r.novo?W.z:r.pz;const ec=M.estado(r.x,r.z,Math.max(0,-r.y),c.ts%86400);Q.ec.cx=ec.cx;Q.ec.cz=ec.cz;Q.rec=na&&z.k.rec?1:0;for(let i=1;i<=n;i++){const k=i/n;Q.tx=ax+(W.x-ax)*k;Q.ty=ay+(W.y-ay)*k;Q.tz=az+(W.z-az)*k;if(r.st>1)passo(r,h6,Q);if(r.loc===0)break}}if(r.loc===0)continue}
      else{const k=Math.min(1,dt*6);if(Math.hypot(r.ax-r.x,r.az2-r.z)>25){r.x=r.ax;r.y=r.ay;r.z=r.az2}r.x+=(r.ax-r.x)*k;r.y+=(r.ay-r.y)*k;r.z+=(r.az2-r.z)*k;r.bt+=dt}
      r.px=W.x;r.py=W.y;r.pz=W.z;r.novo=0;if(r.st===6||r.st===5)fr=Math.max(fr,Math.min(1,r.slip/6));if(na||r.st===3)rv=Math.max(rv,r.rev);r.gira+=(r.rev||0)*dt*9;if(r.t===1&&r.st===3&&eu)jd=-r.y;
      if(!ver)continue;H.escreve(r);
      /* linha: nós no mundo, desenhados no barco */
      const tem=r.st!==8,ga=r.st===1;let X=r.x,Y=r.y,Z=r.z;if(!tem){X=W.x+Q.vx*.03;Y=W.y-1.1;Z=W.z+Q.vz*.03}const dd=Math.hypot(X-W.x,Y-W.y,Z-W.z);H.verlet(r,W.x,W.y,W.z,X,Y,Z,ga?.62:!tem?1.3:Math.max(dd,Math.min(r.L,dd*1.12+.1)),Math.min(.05,dt),Q.vx*.5,Q.vz*.5,ga||r.ja);r.ja=0;
      const V=r.W;for(let i=0;i<H.NL;i++){const o=i*3;lo(V[o],V[o+1],V[o+2],LO);r.F[H.NO+o]=LO.x;r.F[H.NO+o+1]=LO.y;r.F[H.NO+o+2]=LO.z}H.linha(r,cx,cy,cz);
      if(tem&&!(r.st>=6)){lo(r.x,r.y,r.z,LO);const u=(H.NL-3)*3;H.isca(r,LO.x,LO.y,LO.z,r.F[H.NO+u]-LO.x,r.F[H.NO+u+1]-LO.y+1e-3,r.F[H.NO+u+2]-LO.z,r.st>1&&r.d>12?1.5:1)}else H.semIsca(r);
      if(na&&!pm){const a=r.az,sx=Math.cos(a),sz=-Math.sin(a),fx=-Math.sin(a),fz=-Math.cos(a),ex=E.p.x,ey=E.p.y+1.02,ez=E.p.z;EL[0]=ex+sx*.34-fx*.22;EL[1]=ey;EL[2]=ez+sz*.34-fz*.22;EL[3]=ex-sx*.34-fx*.22;EL[4]=ey;EL[5]=ez-sz*.34-fz*.22;H.maos(r,EL);mm=1}}
    if(!mm)H.semMaos();H.fim();z.fre=fr;z.rev=rv;c.telas.jig=jd>1?jd:null;
    if(z.livre){const l=z.livre;l.t+=dt;l.x+=Math.sin(l.a)*dt*1.4;l.z-=Math.cos(l.a)*dt*1.4;l.y-=dt*(.5+l.t*.5);if(l.t>6)z.livre=null}
    if(jd>1&&!(th&7))c.telas.eco(F,z.so);
    if((tq0+=dt)>.082){tq0=0;hud(so)}th++;publica(dt)};
  /* peixe na linha, solto ou guardado: desenhado junto com os do cooler */
  z.desenha=P=>{const f=(e,kg,x,y,zz,vx,vy,vz,ro)=>{lo(x,y,zz,LO);const k=-F.psi,lx=vx*Math.cos(k)-vz*Math.sin(k),lz=vx*Math.sin(k)+vz*Math.cos(k),h=Math.hypot(lx,lz);P(e,kg,LO.x,LO.y,LO.z,Math.atan2(-lx,-lz),cl(Math.atan2(vy,h),-1.3,1.3)+(ro||0),3.6)};
    for(const r of R){if(!r.e||r.st<6||r.st>7)continue;let vx=r.vx,vy=r.vy,vz=r.vz;if(r.dono!==1||r.st===7||Math.hypot(vx,vz)<.25){vx=r.px-r.x;vz=r.pz-r.z;vy=0}if(r.st===7&&r.kg<=PESO){const l=compr(r.e,r.kg)/200;lo(r.x,r.y,r.z,LO);P(r.e,r.kg,LO.x,LO.y-l,LO.z,r.az+1.5708+Math.sin(mt*1.3)*.25,1.45+Math.sin(mt*9)*.03,3.6);continue}if(r.st===7){lo(r.x,r.y,r.z,LO);P(r.e,r.kg,LO.x,LO.y,LO.z,r.az+1.5708+Math.sin(mt*.7)*.3,.22+Math.sin(mt*7)*.07,3.6);continue}const a=r.tan>0;f(r.e,r.kg,r.x,r.y,r.z,vx,vy,vz,0);if(a&&ESP.M07){const l=3+r.tan*4,h=Math.hypot(r.x-r.px,r.z-r.pz)||1;f(ESP.M07,ESP.M07.kg||40,r.x+(r.x-r.px)/h*l,Math.min(-.35,r.y),r.z+(r.z-r.pz)/h*l,r.px-r.x,0,r.pz-r.z)}}
    const l=z.livre;if(l)f(l.e,l.kg,l.x,l.y,l.z,Math.sin(l.a),-.45,-Math.cos(l.a))};
  /* painel, no máximo 12 vezes por segundo */
  const hud=r=>{if(!C.pescaHud)return;const L=[];for(const q of R)if(q.loc>1&&(q.dono===1||q.st>=5))L.push({slot:q.loc===2?"PORT":"STBD",state:EST[q.st],lineOutM:Math.round(q.L),fish:q.st===5||q.st===6,tensionPct:Math.round(q.ten/TEC[q.t].max*100)});
    if(!r&&!L.length){if(z.hd){z.hd=0;C.pescaHud(null)}return}z.hd=1;const o={state:r?EST[r.st]:"TROLLING_IN_HOLDER",technique:r?TEC[r.t].k:"TROLLING",trollingRods:L,vara:!!r};
    if(r){const t=TEC[r.t],fu=r.st>1?M.fundo(r.x,r.z):M.fundo(F.x,F.z);o.dragPct=Math.round(r.drag*100);o.tensionPct=Math.round(r.ten/t.max*100);o.lineOutM=r.st>1?Math.round(r.L):0;o.lureDepthM=r.st>2?Math.max(0,Math.round(-r.y*10)/10):0;o.seabedDepthM=Math.round(Math.max(0,fu));o.hookedSpecies=r.st===7?r.e.k:null;o.fishStaminaPct=r.st===6?Math.round(r.est*100):0;o.nome=t.n;o.t=r.t;o.peixe=r.e?r.e.n:"";o.ja=r.j;o.carga=z.carga;o.solto=r.solto;o.atra=r.at;o.fase=r.st===6?FASE[r.fa]:"";o.canta=r.slip>.05;o.cartao=r.st===7?r.tr:null;o.raspa=r.st===6&&r.raspa>.6?r.onde:0;o.folga=r.st===6&&r.folga>.8;o.dragKg=nu(r.drag*t.max);o.treino=proibe();o.sonar=r.t===1&&r.st===3&&c.telas.sd||null;o.tan=r.tan>0;o.linPct=r.L/t.lin}
    C.pescaHud(o);evento("hudUpdate",o)};
  /* rede: só as varas que são minhas; quem pegou por último manda */
  const publica=dt=>{tp+=dt;tb+=dt;if(tp<.15)return;tp=0;let a=null;for(const r of R)if(r.dono===1){a=a||[S.sem,1];a.push(r.i,r2(r.cl),r.loc,r.st,r2(r.L),r2(r.x),r2(r.y),r2(r.z),r2(r.ten/TEC[r.t].max),r.e?KE.indexOf(r.e.k):-1,r2(r.kg),r2(r.est)+(r.fa===4?10:0),r2(r.slip),r2(r.el))}const s=a?a.join():"";if(s!==sp0||a&&tb>2.5){sp0=s;tb=0;C.publica({xp:a})}};
  z.rede=(L,voo,eu)=>{const vi=[0,0,0,0];for(const q of L||[]){const id=String(q.peer||q.by||""),p=q.presence||{},d=p.xp;if(q.isMe||q.kind!=="viewer"||!id||voo!==undefined&&p.flt!==undefined&&p.flt!==voo||!Array.isArray(d)||d[0]!==S.sem||(d.length-2)%NC||d.length>2+NC*4||!d.every(v=>typeof v==="number"&&isFinite(v)))continue;
      for(let o=2;o<d.length;o+=NC){const i=d[o]|0,r=R[i];if(!r||d[o+2]<1||d[o+2]>3||d[o+3]<0||d[o+3]>8||Math.abs(d[o+5])>3e4||Math.abs(d[o+7])>3e4)continue;const k=d[o+1];if(r.dono===1){if(k<r.cl||k===r.cl&&eu<id)continue;if(z.mao===i){z.mao=-1;z.carga=0}}else if(r.dono&&r.dono!==id&&k<=r.cl){continue}
        const nv=r.dono!==id;r.dono=id;r.cl=k;vi[i]=1;r.loc=d[o+2]|0;const st=d[o+3]|0;if(r.st!==st||nv){r.ja=1;if(!nv&&st===5&&r.loc>1)fala("Peixe na vara de "+lado(r)+"!","a carretilha está cantando.","#ff8a5a")}r.st=st;r.L=cl(d[o+4],.5,500);r.ax=d[o+5];r.ay=cl(d[o+6],-300,60);r.az2=d[o+7];if(nv){r.x=r.ax;r.y=r.ay;r.z=r.az2}r.ten=cl(d[o+8],0,1.3)*TEC[r.t].max;const e=ESP[KE[d[o+9]|0]];r.e=d[o+9]>=0&&e?e:null;r.kg=cl(d[o+10],.1,900);r.fa=d[o+11]>5?4:1;r.est=cl(d[o+11]%10,0,1);r.slip=cl(d[o+12],0,30);r.el9=cl(d[o+13],-1,2.6);if((st===5||st===6||st===7)&&!r.e)r.st=3;if(nv&&r.e&&r.st===6){const s=r.est;fisgou(r,r.e,r.kg,rnd,1);r.est=s}}}
    for(let i=0;i<4;i++){const r=R[i];if(r.dono&&r.dono!==1&&!vi[i])noRack(r)}};
  z.segura=id=>{for(const r of R)if(r.dono===id&&r.loc===1)return r;return null};
  z.eco=(p,n,o)=>{pe=p;z.nP=n;z.so=o};
  z.limpa=()=>{z.mao=-1;for(const r of R)if(r.dono===1)noRack(r)};
  z.debug=()=>({varas:R.map(r=>({i:r.i,estado:EST[r.st],loc:r.loc,dono:r.dono,L:+r.L.toFixed(1),ten:+(r.ten/TEC[r.t].max).toFixed(2),est:+r.est.toFixed(2),kg:r.kg,esp:r.e&&r.e.n,fase:FASE[r.fa],prof:+(-r.y).toFixed(1)})),tri:H.tri,mao:z.mao,ult:z.ult});
  z.dispose=()=>{H.dispose();ms.dispose();if(ks.parent)ks.parent.remove(ks);if(C.pescaHud)C.pescaHud(null);c.pesca=null;if(sp0)C.publica({xp:null})};return z}
