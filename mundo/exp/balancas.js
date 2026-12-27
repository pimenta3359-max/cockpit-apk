/* Três ganchos na popa do iate, cada um com a sua balança. O guincho pega o peixe na água (ou no convés), pendura no gancho livre e depois leva ao gelo ou devolve ao mar.
   Todos a bordo veem os mesmos ganchos: cada um publica só os peixes que pendurou. */
import{Obra,junta}from"./base.js";
import{ESP}from"./especies.js";
const KE=Object.keys(ESP),cl=(v,a,b)=>v<a?a:v>b?b:v,nu=v=>String(Math.round(v*10)/10).replace(".",","),DP=Math.PI*2;
export const GX=[-1.45,-.6,.25],GZ=9.42,GY=3.56;
export function balancas(C,c,z,o){
  const T=C.T,I=c.iate,{lanca,cabo,gan,PX,PZ,PY,AH,MAX,comp,cabeGelo,poeGelo,topo}=o,S=[null,null,null],fila=[],lixo=[],MI=[.84,.86,.88],LA=[.92,.62,.12],PR=[.10,.11,.13];let j=null,volta=0,sg="",tp=0,meu="";
  /* turcos, caixas das balanças e ganchos: uma malha só, no material do iate */
  const b=new Obra;for(const x of GX){const p=x+.36;b.cil("c",p,1.30,9.12,.075,.06,.06,10,MI);b.tub("c",[[p,1.3,9.12],[p,3.92,9.12],[p-.03,4.08,9.15],[p-.14,4.17,9.25],[x,4.18,GZ]],.032,8,MI);b.cil("c",x,3.98,GZ,.012,.012,.20,5,PR,{tampa:0});b.alm("c",x,3.78,GZ,.40,.20,.11,.03,LA);for(const s of[-1,1])b.cx3("c",x,3.805,GZ+s*.056,.365,.15,.006,PR,{sombra:0});b.tub("c",[[x,3.79,GZ],[x,3.70,GZ],[x+.05,3.64,GZ],[x,3.575,GZ],[x-.055,3.62,GZ]],.013,6,MI)}
  const g=junta(C,b,[.55,.62]),m=new T.Mesh(g,I.mt);m.name="iateGanchos";z.raiz.add(m);lixo.push(g);
  /* mostradores: o quarto pedaço do desenho das telas do passadiço */
  const gm=new T.BufferGeometry,A=[],V=[],X=[],w=.17;GX.forEach((x,i)=>{for(const s of[1,-1]){const n=A.length/3,zz=GZ+s*.0605,v1=.5-i*.166,v0=v1-.1655;A.push(x-s*w,3.822,zz,x+s*w,3.822,zz,x+s*w,3.938,zz,x-s*w,3.938,zz);V.push(.502,v0,.998,v0,.998,v1,.502,v1);X.push(n,n+1,n+2,n,n+2,n+3)}});
  gm.setAttribute("position",new T.Float32BufferAttribute(A,3));gm.setAttribute("uv",new T.Float32BufferAttribute(V,2));gm.setIndex(X);const mo=new T.Mesh(gm,I.mm);mo.name="iateMostradores";z.raiz.add(mo);lixo.push(gm);const tx=["","",""];
  /* lança em ângulo e alcance; W é a passagem entre dois turcos */
  const pol=(x,zz)=>{const dx=x-PX,dz=zz-PZ;let a=Math.atan2(dx,dz);if(a<=.001)a+=DP;return[a,Math.hypot(dx,dz)]},MAR=[DP,2.72],GEL=[Math.PI*1.5,1.05],W=pol(0,9.9),SL=GX.map(x=>pol(x,GZ+.24)),G={a:GEL[0],r:GEL[1],y:3.6,x:0,z:0};
  const passos=q=>{const L=[],l=comp(ESP[q.k],q.kg),H=q.para==="gelo"?cl(2.35+l,3.95,4.55):3.95;if(q.w)L.push([W,4.1]);
    if(q.de==="mar")L.push([MAR,4.1],[MAR,.35,1]);else if(q.de==="conves")L.push([GEL,2.6,1]);else L.push([SL[q.de],3.95],[SL[q.de],GY+.18,1]);
    if(q.para==="gelo"){L.push([q.de==="mar"?MAR:SL[q.de]||GEL,H],[W,H],[GEL,H],[GEL,topo+Math.min(.55,l*.4),2])}else if(q.para==="mar")L.push([SL[q.de],H],[MAR,H],[MAR,.2,2]);else{L.push([q.de==="mar"?MAR:GEL,H]);if(q.de==="conves")L.push([W,H]);L.push([SL[q.para],H],[SL[q.para],GY+.18,2])}return L};
  const livre=()=>S.findIndex(q=>!q);z.ganchos=S;z.livre=livre;z.noGancho=()=>S.filter(q=>q&&q.st===1).length;
  Object.defineProperty(z,"ica",{get:()=>j,configurable:true});
  z.pendura=(k,kg,de)=>{if(kg>MAX){C.aviso("Pesado demais para o guincho","ele aguenta "+MAX+" kg. Fotografe e solte.","#ffb020");return false}const i=livre();if(i<0){C.aviso("Os três ganchos estão ocupados","baixe um peixe no gelo ou devolva ao mar primeiro.","#ffb020");return false}
    S[i]={k,kg,dono:1,nome:"Você",st:0,ck:Math.round(Date.now()/100)/10,t:0};fila.push({k,kg,de,para:i});c.toca("chave");C.aviso("Içando",ESP[k].n+" vai para o gancho "+(i+1)+".","#7fe3ff");return true};
  const meuG=i=>S[i]&&S[i].dono===1&&S[i].st===1;z.meuG=meuG;
  z.baixaG=i=>{if(!meuG(i))return;const q=S[i];let v=q.kg;for(const f of fila)if(f.para==="gelo"&&!f.fan)v+=f.kg;if(j&&j.para==="gelo"&&!j.fan)v+=j.kg;if(!cabeGelo(v)){C.aviso("Não cabe no cooler","devolva ao mar ou esvazie primeiro.","#ffb020");return}q.st=2;fila.push({k:q.k,kg:q.kg,de:i,para:"gelo"});c.toca("chave")};
  z.soltaG=i=>{if(!meuG(i))return;const q=S[i];q.st=3;fila.push({k:q.k,kg:q.kg,de:i,para:"mar"});c.toca("chave")};
  z.fotoG=i=>{const q=S[i];if(!q||q.st!==1)return;C.clarao();c.toca("foto");C.aviso("📷 Troféu",ESP[q.k].n+" · "+nu(q.kg)+" kg na balança do iate.","#2fd4ff")};
  /* o gancho que é meu e está mais perto de quem anda */
  z.pertoG=x=>{let k=-1,d=9;for(let i=0;i<3;i++)if(meuG(i)&&Math.abs(GX[i]-x)<d){d=Math.abs(GX[i]-x);k=i}return k};
  const fim=()=>{const q=j,e=ESP[q.k];j=null;volta=2;
    if(q.para==="gelo"){S[q.de]=null;c.toca("porta");if(!q.fan)poeGelo(q.k,q.kg)}
    else if(q.para==="mar"){S[q.de]=null;c.toca("splash");if(!q.fan)C.aviso("Peixe solto",e.n+" voltou para o mar.","#7fe3ff")}
    else{const s=S[q.para];if(s){s.st=1;s.t=0;c.toca("chave");if(!q.fan)C.aviso("⚖ Gancho "+(q.para+1)+": "+nu(q.kg)+" kg",e.n+" na balança. Baixe no gelo ou devolva ao mar.","#39d98a")}}};
  const vai=(v,d)=>cl(v,-d,d);
  z.gira=dt=>{if(!j&&fila.length){j=fila.shift();j.i=0;j.t=0;j.tem=0;j.w=G.a<4.95&&j.de!=="conves"?1:0;volta=0}
    let P0=null;if(j){j.t+=dt;P0=passos(j)[j.i]}else if(volta)P0=volta===2?[W,4.1]:[GEL,3.6];else P0=[GEL,3.6];
    const[ta,tr]=P0[0],ty=P0[1],pe=j&&j.tem?j.kg:0,sobe=G.y<ty-.5&&ty>3;
    /* com o peixe baixo, primeiro sobe; depois gira */
    const k=sobe&&G.y<3.4?.12:1;G.a+=vai(ta-G.a,dt*.8*k);G.r+=vai(tr-G.r,dt*1.0*k);const perto=Math.abs(ta-G.a)<.04&&Math.abs(tr-G.r)<.06;if(ty>=3||perto)G.y+=vai(ty-G.y,dt*(pe?1.35-.7*Math.min(1,pe/200):1.8));
    if(perto&&Math.abs(ty-G.y)<.05){if(j){if(P0[2]===1){j.tem=1;if(j.de==="mar")c.toca("splash");if(typeof j.de==="number"&&S[j.de])S[j.de].fora=1}if(P0[2]===2)fim();else j.i++}else if(volta)volta--}
    lanca.rotation.y=G.a;const x=PX+Math.sin(G.a)*G.r,zz=PZ+Math.cos(G.a)*G.r,to=PY+AH-.05,ba=j&&j.tem?Math.sin(j.t*1.5)*.03:0;G.x=x+ba;G.z=zz;cabo.position.set(x,G.y+.2,zz);cabo.scale.set(1,Math.max(.05,to-G.y-.2),1);gan.position.set(x+ba,G.y,zz);gan.rotation.y=G.a;
    /* balança: o número oscila e assenta */
    for(let i=0;i<3;i++){const q=S[i];let t="·";if(q&&q.st===1){q.t+=dt;const f=Math.exp(-q.t*1.9)*Math.cos(q.t*9)*.35;t=nu(Math.max(0,q.kg*(q.t<2.6?1+f:1)))+"|"+ESP[q.k].n+"|"+(q.dono===1?"":q.nome)}if(t!==tx[i]&&(z.td=(z.td||0)-dt)<=0){tx[i]=t;z.td=.12;c.telas.balanca(i,t==="·"?null:t.split("|"))}}
    tp+=dt;if(tp>.3){const a=[c.S.sem];S.forEach((q,i)=>{if(q&&q.dono===1)a.push(i,KE.indexOf(q.k),Math.round(q.kg*10)/10,q.st,q.ck)});const s=a.length>1?a.join():"";if(s!==sg||s&&tp>4){sg=s;tp=0;C.publica({xg:s?a:null})}else if(!s)tp=0}};
  const meio=(e,l)=>l*(e.f===8?.37:.5),giro=e=>e.f===4?-.96:1.5708;
  z.pinta=P=>{if(j&&j.tem){const e=ESP[j.k],l=comp(e,j.kg);P(e,j.kg,G.x,G.y-.18-meio(e,l),G.z,giro(e)+Math.sin(j.t*.7)*.15,e.f===8?-1.52:1.52,l)}
    for(let i=0;i<3;i++){const q=S[i];if(!q||!q.st||q.fora)continue;const e=ESP[q.k],l=comp(e,q.kg),k=.05+.3*Math.exp(-q.t*.5);P(e,q.kg,GX[i]-.01,GY+.04-meio(e,l),GZ,giro(e)+Math.sin(q.t*1.1+i*2)*k,e.f===8?-1.52:1.52,l)}};
  /* ganchos dos colegas: quem pendurou primeiro fica; o guincho repete o movimento aqui */
  z.rede=(L,voo,eu,nome)=>{meu=eu;const R=[null,null,null];for(const q of L||[]){const id=String(q.peer||q.by||""),p=q.presence||{},d=p.xg;if(q.isMe||q.kind!=="viewer"||!id||voo!==undefined&&p.flt!==undefined&&p.flt!==voo||!Array.isArray(d)||d[0]!==c.S.sem||(d.length-1)%5||d.length>16||!d.every(v=>typeof v==="number"&&isFinite(v)))continue;
      for(let n=1;n<d.length;n+=5){const i=d[n],k=KE[d[n+1]],kg=d[n+2],st=d[n+3],ck=d[n+4];if(!(i===0||i===1||i===2)||!k||!(kg>0&&kg<=MAX)||!(st>=0&&st<=3))continue;const r=R[i];if(!r||ck<r.ck||ck===r.ck&&id<r.id)R[i]={id,k,kg,st:st|0,ck,nome:nome(q)}}}
    for(let i=0;i<3;i++){const r=R[i];let q=S[i];
      if(q&&q.dono===1){if(!r||r.ck>q.ck||r.ck===q.ck&&r.id>meu)continue;/* dois no mesmo gancho: o meu muda para um livre, ou vai para o gelo */const n=[0,1,2].find(k=>!S[k]&&!R[k]),J=j&&!j.fan?[...fila,j]:fila;S[i]=null;if(n!==undefined){S[n]=q;for(const f of J)if(!f.fan){if(f.para===i)f.para=n;if(f.de===i)f.de=n}}else{for(let k=fila.length;k--;)if(!fila[k].fan&&(fila[k].para===i||fila[k].de===i))fila.splice(k,1);if(j&&!j.fan&&(j.para===i||j.de===i)){j=null;volta=2}if(q.st!==3)poeGelo(q.k,q.kg)}q=null}
      const tem=()=>j&&j.fan&&(j.para===i||j.de===i)||fila.some(f=>f.fan&&(f.para===i||f.de===i)),larga=()=>{for(let k=fila.length;k--;)if(fila[k].fan&&(fila[k].para===i||fila[k].de===i))fila.splice(k,1);if(j&&j.fan&&(j.para===i||j.de===i)){j=null;volta=2}S[i]=null};
      if(!r){if(q&&!(q.st>=2&&tem()))larga();continue}
      if(!q||q.dono!==r.id||q.ck!==r.ck){if(q)larga();if(r.st>=2)continue;S[i]={k:r.k,kg:r.kg,dono:r.id,nome:r.nome,st:r.st,ck:r.ck,t:r.st?9:0};if(!r.st)fila.push({k:r.k,kg:r.kg,de:"mar",para:i,fan:1});continue}
      if(r.st===1&&!q.st&&!tem())q.st=1;if(r.st>=2&&q.st<2){q.st=r.st;if(!tem()||j&&j.para===i)fila.push({k:q.k,kg:q.kg,de:i,para:r.st===2?"gelo":"mar",fan:1})}}};
  /* saindo do porto com peixe pendurado: a tripulação guarda no gelo */
  z.recolhe=()=>{for(let i=0;i<3;i++){const q=S[i];if(q&&q.dono===1&&q.st!==3&&cabeGelo(q.kg))poeGelo(q.k,q.kg,1);S[i]=null}if(sg)C.publica({xg:null});for(const q of lixo)q.dispose()};
  z.debugG=()=>({s:S.map(q=>q&&[q.k,q.kg,q.dono,q.st]),fila:fila.length,j:j&&[j.de,j.para,j.i,j.tem],G:[+(G.a*57.3).toFixed(0),+G.r.toFixed(2),+G.y.toFixed(2)]});
  return z}
