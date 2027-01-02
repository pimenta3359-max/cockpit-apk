/* AW139 por fora: fuselagem com a pintura num só desenho, portas que correm, rotores, trem e luzes. Pintura própria, sem logotipos. */
import{Obra,cor}from"../../mundo/wf/kit.js";import{chapa,marco,formas,folga,pt,sec,ty,tx}from"./casca.js";
const S0=()=>({p:[],n:[],u:[],c:[],i:[]}),VB=.88;
export function geo(T,S,semCor){const g=new T.BufferGeometry,F=(a,n)=>new T.BufferAttribute(new Float32Array(a),n);g.setAttribute("position",F(S.p,3));g.setAttribute("normal",F(S.n,3));if(semCor)g.setAttribute("uv",F(S.u,2));else g.setAttribute("color",F(S.c,3));g.setIndex(S.p.length>196600?new T.BufferAttribute(new Uint32Array(S.i),1):new T.BufferAttribute(new Uint16Array(S.i),1));g.computeBoundingSphere();return g}
const uvZ=z=>(z+4.5)/13.2,uvC=(z,t)=>[uvZ(z),t*VB];
/* amostras de cor lisa na faixa de cima do desenho */
const AM={branco:0,grafite:1,ouro:2,escuro:3,cinza:4,vidro:5,marinho:6,aco:7},am=n=>[(AM[n]+.5)/8,.95];
/* pintura: um lado da fuselagem em (z, t); as janelas ficam escuras com reflexo do céu */
export function pintura(T,peq){const W=peq?1024:2048,H=W/2,k=document.createElement("canvas");k.width=W;k.height=H;const x=k.getContext("2d"),X=z=>uvZ(z)*W,Y=t=>(1-t*VB)*H,f=formas(),cam=P=>{x.beginPath();P.forEach((p,i)=>i?x.lineTo(X(p[0]),Y(p[1])):x.moveTo(X(p[0]),Y(p[1])));x.closePath()};
  const g=x.createLinearGradient(0,Y(1),0,Y(0));g.addColorStop(0,"#f3f4f5");g.addColorStop(.38,"#eceef0");g.addColorStop(.62,"#d5d9dd");g.addColorStop(1,"#7e858d");x.fillStyle=g;x.fillRect(0,0,W,H);
  /* barriga azul-noite com curva que sobe para a cauda e dois fios champanhe */
  const curva=(d)=>{x.beginPath();const y0=t=>Y(t+d);x.moveTo(0,y0(.4));x.bezierCurveTo(X(-3.2),y0(.36),X(-1.6),y0(.33),X(.6),y0(.345));x.bezierCurveTo(X(2),y0(.36),X(2.6),y0(.5),X(3.6),y0(.66));x.bezierCurveTo(X(4.6),y0(.8),X(6),y0(.93),X(8.7),y0(1.03))};
  curva(0);x.lineTo(W,H);x.lineTo(0,H);x.closePath();const m=x.createLinearGradient(0,Y(.9),0,Y(0));m.addColorStop(0,"#1c2c46");m.addColorStop(.55,"#16233a");m.addColorStop(1,"#0a111d");x.fillStyle=m;x.fill();
  x.lineCap="round";curva(.012);x.strokeStyle="#c9a86a";x.lineWidth=H*.0115;x.stroke();curva(.038);x.strokeStyle="#8f979f";x.lineWidth=H*.004;x.stroke();
  /* emendas e rebites discretos */
  x.strokeStyle="rgba(30,38,48,.22)";x.lineWidth=Math.max(1,W/1400);for(const z of[-3.5,-1.3,.72,1.62,2.35,3.4,4.9,6.5,8]){x.beginPath();x.moveTo(X(z),Y(0));x.lineTo(X(z),Y(1));x.stroke()}
  for(const P of[f.portaC,f.portaV,f.portaB]){cam(P);x.strokeStyle="rgba(8,12,18,.75)";x.lineWidth=W/620;x.stroke()}
  x.strokeStyle="rgba(8,12,18,.55)";x.lineWidth=W/520;x.beginPath();x.moveTo(X(.62),Y(ty(0,2.3)));x.lineTo(X(2.05),Y(ty(0,2.3)));x.stroke();
  for(const n of["para","teto","queixo","janC","janV1","janV2","jan3"]){cam(f[n]);x.lineJoin="round";x.strokeStyle="#0b0e12";x.lineWidth=W/210;x.stroke();const P=f[n],a=Math.max(...P.map(p=>p[1])),b=Math.min(...P.map(p=>p[1])),v=x.createLinearGradient(0,Y(a),0,Y(b));v.addColorStop(0,"#5d7486");v.addColorStop(.34,"#2c3a47");v.addColorStop(.36,"#121a22");v.addColorStop(1,"#080b0f");x.fillStyle=v;x.fill()}
  /* janela do queixo: aro claro e reflexo, para não sumir na barriga escura */
  cam(f.queixo);x.save();x.clip();const q=x.createLinearGradient(X(-3.8),0,X(-2.7),0);q.addColorStop(0,"#0a0e13");q.addColorStop(.3,"#1d2933");q.addColorStop(.42,"#6f8799");q.addColorStop(.56,"#31404d");q.addColorStop(.6,"#10161d");q.addColorStop(1,"#0a0e13");x.fillStyle=q;x.fillRect(X(-4),0,X(-2.5)-X(-4),H);x.restore();cam(f.queixo);x.strokeStyle="#aab2b9";x.lineWidth=W/420;x.stroke();
  /* maçanetas, tomada de ar estática, bocal de combustível */
  x.fillStyle="#30373f";for(const[z,t,w]of[[-1.62,.44,.16],[.42,.455,.18],[2.6,ty(2.64,1.72),.15]])x.fillRect(X(z),Y(t),w/13.2*W,H*.016);x.fillStyle="#9aa1a8";x.beginPath();x.arc(X(1.75),Y(.52),W/210,0,7);x.fill();
  const c=["#eceef0","#23272c","#c9a86a","#0c0e11","#8b9299","#1a232c","#16233a","#b9bec4"];c.forEach((v,i)=>{x.fillStyle=v;x.fillRect(i*W/8,0,W/8+1,H*(1-VB)-2)});
  const t=new T.CanvasTexture(k);t.anisotropy=peq?2:6;return t}
/* corpo por anéis entre seções [z, x, y, meia largura, meia altura, expoente] */
function tubo(S,L,n,uv,fecha){const b=S.p.length/3;L.forEach((s,j)=>{const a=L[Math.max(0,j-1)],d=L[Math.min(L.length-1,j+1)];for(let i=0;i<=n;i++){const th=i/n*Math.PI*2,c=Math.cos(th),q=Math.sin(th),e=2/s[5],P=s=>[s[1]+s[3]*Math.sign(c)*Math.pow(Math.abs(c),e),s[2]+s[4]*Math.sign(q)*Math.pow(Math.abs(q),e),s[0]],p=P(s),A=P(a),D=P(d),v=[D[0]-A[0],D[1]-A[1],D[2]-A[2]],e2=.02,c2=Math.cos(th+e2),q2=Math.sin(th+e2),w=[s[1]+s[3]*Math.sign(c2)*Math.pow(Math.abs(c2),e)-p[0],s[2]+s[4]*Math.sign(q2)*Math.pow(Math.abs(q2),e)-p[1],0];
    let N=[v[1]*w[2]-v[2]*w[1],v[2]*w[0]-v[0]*w[2],v[0]*w[1]-v[1]*w[0]];const l=Math.hypot(...N)||1,o=N[0]*(p[0]-s[1])+N[1]*(p[1]-s[2])<0?-1:1;S.p.push(...p);S.n.push(N[0]/l*o,N[1]/l*o,N[2]/l*o);S.c.push(1,1,1);const U=typeof uv==="function"?uv(p,th):uv;S.u.push(U[0],U[1])}});
  const v=L[L.length-1][0]>L[0][0];for(let j=0;j<L.length-1;j++)for(let i=0;i<n;i++){const a=b+j*(n+1)+i,d=a+n+1;if(v)S.i.push(a,a+1,d+1,a,d+1,d);else S.i.push(a,d+1,a+1,a,d,d+1)}
  if(fecha)for(const[j,sg]of[[0,v?-1:1],[L.length-1,v?1:-1]]){const s=L[j],k=S.p.length/3;S.p.push(s[1],s[2],s[0]);S.n.push(0,0,sg);S.c.push(1,1,1);const U=typeof fecha==="object"?fecha:typeof uv==="function"?uv([s[1],s[2],s[0]],0):uv;S.u.push(U[0],U[1]);for(let i=0;i<=n;i++){const q=(b+j*(n+1)+i)*3;S.p.push(S.p[q],S.p[q+1],S.p[q+2]);S.n.push(0,0,sg);S.c.push(1,1,1);S.u.push(U[0],U[1])}for(let i=0;i<n;i++)sg>0?S.i.push(k,k+1+i,k+2+i):S.i.push(k,k+2+i,k+1+i)}}
/* perfil de asa: raiz e ponta [z do bordo de ataque, corda, x, y], espessura relativa */
function asa(S,a,b,e,uv,vert){const n=8,B=S.p.length/3,pf=[];for(let i=0;i<=n;i++){const u=1-Math.cos(i/n*Math.PI/2);pf.push([u,e*2.6*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u*u*u-.1036*u**4)])}
  for(const sg of[1,-1])for(const s of[a,b])for(const[u,h]of pf){const z=s[0]+u*s[1],d=h*s[1]*sg;S.p.push(vert?s[2]+d:s[2],vert?s[3]:s[3]+d,z);const N=vert?[sg,0,-(.5-u)*.5]:[0,sg,-(.5-u)*.5],l=Math.hypot(...N);S.n.push(N[0]/l,N[1]/l,N[2]/l);S.c.push(1,1,1);const U=typeof uv==="function"?uv(z,s[vert?3:2]):uv;S.u.push(U[0],U[1])}
  const m=n+1;for(let k=0;k<2;k++)for(let i=0;i<n;i++){const o=B+k*2*m+i,q=[o,o+1,o+m+1,o+m],A=S.p,ax=j=>[A[j*3],A[j*3+1],A[j*3+2]],p=ax(q[0]),r=ax(q[1]),t=ax(q[2]),u=[r[0]-p[0],r[1]-p[1],r[2]-p[2]],w=[t[0]-p[0],t[1]-p[1],t[2]-p[2]],c=vert?u[1]*w[2]-u[2]*w[1]:u[2]*w[0]-u[0]*w[2];if(c*(k?-1:1)>0)S.i.push(q[0],q[1],q[2],q[0],q[2],q[3]);else S.i.push(q[0],q[2],q[1],q[0],q[3],q[2])}
  for(let i=0;i<n;i++){const o=B+m+i,d=B+3*m+i;S.i.push(o,d,o+1,o+1,d,d+1,o,o+1,d,o+1,d+1,d)}}
/* devolve {corpo, partes}: corpo e portas usam a pintura; o resto usa cor por vértice */
export function externo(T,leve){const f=formas(),B=S0(),g=leve?.3:.21,P={},anel=[],N=leve?14:22;
  /* contorno inteiro de um lado, com os vãos das portas */
  const z0=-4.455,z1=8.55,cont=[];for(let i=0;i<=30;i++)cont.push([z0+(z1-z0)*i/30,0]);for(let i=1;i<10;i++)cont.push([z1,i/10]);for(let i=30;i>=0;i--)cont.push([z0+(z1-z0)*i/30,1]);for(let i=9;i>0;i--)cont.push([z0,i/10]);
  /* vidros da frente em malha própria e fina: a moldura pintada sai lisa */
  const VP=folga(f.para,.04),VQ=folga(f.queixo,.04),VT=folga(f.teto,.04);
  for(const l of[1,-1]){chapa(T,B,cont,[f.portaC,f.portaV,f.portaB,VP,VQ,VT],l,{g,uv:uvC});chapa(T,B,VP,[],l,{g:leve?.22:.17,uv:uvC});chapa(T,B,VQ,[],l,{g:.2,uv:uvC});chapa(T,B,VT,[],l,{g:.2,uv:uvC});marco(B,f.portaB,l,0,.07,[1,1,1],am("escuro"));marco(B,f.portaV,l,0,.09,[1,1,1],am("escuro"));marco(B,f.portaC,l,0,.07,[1,1,1],am("escuro"))}
  /* ponta do nariz fechada */
  tubo(B,[[-4.452,0,1.2,.05,.05,2],[-4.475,0,1.2,.03,.03,2]],12,am("branco"),1);
  /* capota dos motores e da transmissão */
  const uvK=(p,th)=>[uvZ(p[2])*.0+.012+.04*Math.max(0,p[2]+1.6)/5,.87-.1*Math.max(0,Math.sin(th))*0];
  const cp=[[-1.75,0,2.5,.12,.06,2.2],[-1.45,0,2.56,.46,.2,2.4],[-1,0,2.66,.66,.36,2.6],[-.4,0,2.72,.78,.5,2.8],[.5,0,2.72,.82,.56,3],[1.5,0,2.68,.78,.52,3],[2.3,0,2.62,.6,.4,2.7],[3,0,2.52,.36,.24,2.3],[3.7,0,2.45,.16,.1,2]],b0=B.p.length;tubo(B,cp,N,am("branco"),0);
  /* a capota assenta no teto: nada dela desce para dentro da cabine */
  for(let i=b0;i<B.p.length;i+=3){const x=Math.abs(B.p[i]),z=B.p[i+2],y=pt(z,tx(z,x),1,.012)[1];if(B.p[i+1]<y)B.p[i+1]=y}
  /* faixa grafite no alto da capota (saída de calor) */
  tubo(B,[[.55,0,3.05,.3,.245,2.4],[1.5,0,3.0,.3,.225,2.4],[2.25,0,2.84,.2,.19,2.2]],10,am("grafite"),1);
  for(const l of[1,-1]){/* entradas de ar e escapamentos das turbinas */
    tubo(B,[[-.62,l*.66,2.86,.13,.15,2.6],[-.5,l*.67,2.86,.16,.18,2.6],[.2,l*.66,2.86,.17,.19,2.6],[.8,l*.6,2.84,.1,.12,2.4]],12,am("branco"),0);tubo(B,[[-.6,l*.66,2.86,.115,.135,2.6],[-.2,l*.6,2.86,.05,.06,2.6]],10,am("escuro"),1);
    tubo(B,[[1.25,l*.52,2.9,.16,.17,2],[1.75,l*.64,2.92,.17,.18,2],[2.12,l*.78,2.94,.18,.19,2]],14,am("aco"),0);tubo(B,[[2.12,l*.78,2.94,.165,.175,2],[1.85,l*.68,2.93,.13,.14,2]],14,am("escuro"),1);
    /* carenagens do trem nos lados */
    tubo(B,[[-.25,l*1.02,.98,.06,.1,2],[.05,l*1.18,.95,.2,.24,2.3],[.5,l*1.3,.93,.29,.29,2.7],[1.3,l*1.32,.95,.3,.3,2.8],[1.9,l*1.2,1.06,.24,.27,2.5],[2.5,l*.92,1.28,.12,.16,2.1],[2.8,l*.72,1.42,.03,.05,2]],14,(p)=>[uvZ(1),.2],0);
    asa(B,[7.35,.86,l*.1,2.36],[7.6,.62,l*1.72,2.36],.12,am("branco"),0);tubo(B,[[7.5,l*1.74,2.36,.02,.06,2],[7.7,l*1.74,2.36,.03,.16,2],[8.15,l*1.74,2.36,.03,.18,2],[8.34,l*1.74,2.36,.012,.12,2]],8,am("marinho"),1)}
  /* deriva: base, corpo inclinado e ponta */
  asa(B,[7.0,1.85,0,2.3],[8.35,.98,0,3.62],.13,am("marinho"),1);asa(B,[8.35,.98,0,3.62],[8.78,.52,0,4.16],.13,am("marinho"),1);asa(B,[7.35,1.1,0,2.1],[7.9,.6,0,1.72],.1,am("marinho"),1);
  tubo(B,[[8.3,.1,3.62,.05,.05,2],[8.5,.12,3.62,.12,.13,2],[8.95,.12,3.62,.12,.13,2],[9.15,.1,3.62,.05,.06,2]],10,am("marinho"),1);
  P.corpo=geo(T,B,1);P.nCorpo=B.i.length/3;
  /* portas: do motorista/copiloto giram na dobradiça da frente; as VIP correm para trás */
  for(const[l,n]of[[1,"R"],[-1,"L"]]){const c=S0(),h=pt(-2.5,ty(-2.5,1.3),l);chapa(T,c,f.portaC,[],l,{g,uv:uvC,dx:h[0],dz:h[2]});chapa(T,c,f.portaC,[f.janC],l,{g:.2,uv:()=>am("cinza"),f:.03,dentro:1,dx:h[0],dz:h[2]});P["DOOR_COCKPIT_"+n]={g:geo(T,c,1),pos:[h[0],0,h[2]]};
    const v=S0();chapa(T,v,f.portaV,[],l,{g,uv:uvC});chapa(T,v,f.portaV,[f.janV1,f.janV2],l,{g:.2,uv:()=>am("branco"),f:.03,dentro:1});for(const q of[f.janV1,f.janV2])marco(v,q,l,.028,.05,[1,1,1],am("aco"));P["DOOR_VIP_"+n]={g:geo(T,v,1),pos:[0,0,0]};
    /* bagageiro: porta presa em cima, sobe com amortecedor; o eixo acompanha o afinamento da fuselagem */
    const a=pt(2.24,ty(2.24,2.29),l),d=pt(3.04,ty(3.04,2.29),l),b=S0(),o={dx:a[0],dy:a[1],dz:a[2]},e=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]);chapa(T,b,f.portaB,[],l,{g,uv:uvC,...o});chapa(T,b,f.portaB,[],l,{g:.4,uv:()=>am("cinza"),f:.05,dentro:1,...o});P["DOOR_BAG_"+n]={g:geo(T,b,1),pos:a,eixo:[(d[0]-a[0])/e,(d[1]-a[1])/e,(d[2]-a[2])/e]}}
  P.BAGAGEIRO=bagageiro(T,f)
  /* ---- peças de cor lisa ---- */
  const peca=(fn,pos)=>{const o=new Obra;fn(o);const S=o.s.a;return{g:geo(T,S),pos}},aco=cor(0x8f969d),esc=cor(0x17191c),pre=cor(0x0b0c0e),bor=cor(0x101113),bra=cor(0xd9dcdf),ama=cor(0xc9a227),cin=cor(0x5b6269);
  const pas=(o,n,r0,r1,ch,cone,e,pt1,pt2)=>{for(let i=0;i<n;i++)o.em(0,0,i/n*Math.PI*2,()=>{const y=r=>Math.sin(cone)*r,W=ch/2,t=e/2;for(const[a,b,c]of[[r0,r0+(r1-r0)*.16,esc],[r0+(r1-r0)*.16,r1*.9,pt1],[r1*.9,r1*.955,pt2],[r1*.955,r1,pt1]]){const w0=a<r0+.05?W*.45:W,w1=b>r1-.01?W*.6:W,z=b>r1-.01?.12:0;
      o.q("a",[-w0*.5,y(a)+t,-a],[-w1*.5+z*.0,y(b)+t,-b],[w1*1.5*.5,y(b)+t*.3,-b],[w0*1.5*.5,y(a)+t*.3,-a],c.map(v=>v));/* extradorso (vira abaixo) */
      o.q("a",[w0*.75,y(a)-t*.2,-a],[w1*.75,y(b)-t*.2,-b],[-w1*.5,y(b)-t*.5,-b],[-w0*.5,y(a)-t*.5,-a],c.map(v=>v*.6));
      o.q("a",[-w1*.5,y(b)+t,-b],[-w0*.5,y(a)+t,-a],[-w0*.5,y(a)-t*.5,-a],[-w1*.5,y(b)-t*.5,-b],aco)}})};
  P.ROTOR_MAIN_HUB=peca(o=>{o.cil("a",0,-.62,0,.17,.14,.5,14,aco);o.cil("a",0,-.14,0,.3,.34,.16,16,cin);o.cil("a",0,.02,0,.26,.12,.14,16,bra);for(let i=0;i<5;i++)o.em(0,0,i/5*Math.PI*2,()=>{o.cx3("a",0,-.09,-.52,.15,.11,.62,esc);o.cx3("a",.13,-.1,-.42,.04,.05,.34,aco);o.cil("a",.15,-.42,-.3,.018,.018,.34,6,aco)});o.tor("a",0,-.4,0,[[.16,0],[.36,.02],[.36,.06],[.16,.08]],18,cin)},[0,3.9,0]);
  {const o=new Obra;pas(o,5,.8,6.9,.4,.026,.045,cor(0x3a3f45),ama);arr2(o.s.a);P.ROTOR_MAIN_BLADES={g:geo(T,o.s.a),pos:[0,3.9,0]}}
  {const o=new Obra;pas(o,4,.14,1.35,.21,0,.03,cor(0x43484e),cor(0xb03a2e));o.cil("a",0,-.08,0,.15,.12,.16,12,esc);arr2(o.s.a);P.ROTOR_TAIL_HUB={g:geo(T,o.s.a),pos:[.34,3.62,8.72]}}
  const roda=(o,x,y,z,r,w)=>{const S=o.k("a"),n=16;/* pneu de lado: torneado em volta do eixo x */const pf=[[r*.55,-w/2],[r*.93,-w/2],[r,-w*.28],[r,w*.28],[r*.93,w/2],[r*.55,w/2],[r*.5,w*.2],[.001,w*.2]],b=S.p.length/3,m=pf.length;for(let j=0;j<m;j++){const a=pf[Math.max(0,j-1)],d=pf[Math.min(m-1,j+1)],ty=d[1]-a[1],tr=d[0]-a[0],l=Math.hypot(ty,tr)||1;for(let i=0;i<=n;i++){const t=i/n*6.28318,C=Math.cos(t),s=Math.sin(t);o.v(S,[x+pf[j][1],y+pf[j][0]*C,z+pf[j][0]*s],[-tr/l,C*ty/l,s*ty/l],0,0,j>4?aco:bor)}}for(let j=0;j<m-1;j++)for(let i=0;i<n;i++){const a=b+j*(n+1)+i,d=a+n+1;S.i.push(a,a+1,d+1,a,d+1,d)}
    o.tor("a",x,y,z,[[.001,0]],3,aco)};
  P.GEAR_NOSE=peca(o=>{o.cil("a",0,-.62,0,.045,.05,.62,10,aco);o.cil("a",0,-.3,0,.07,.075,.34,10,bra);o.cx3("a",0,-.72,0,.3,.06,.06,aco,{sem:""});roda(o,-.15,-.69,0,.2,.13);roda(o,.15,-.69,0,.2,.13)},[0,.89,-3.55]);
  for(const[l,n]of[[1,"R"],[-1,"L"]])P["GEAR_MAIN_"+n]=peca(o=>{o.cil("a",0,-.5,0,.055,.06,.5,10,aco);o.cil("a",0,-.22,0,.085,.09,.26,10,bra);o.cx3("a",l*.08,-.56,0,.2,.07,.07,aco,{sem:""});roda(o,l*.16,-.53,0,.3,.21)},[l*1.36,.83,.78]);
  P.antenas=peca(o=>{o.cx3("a",0,.56,-2.6,.05,.24,.26,bra,{sem:""});o.cx3("a",0,1.4,3.4,.04,.24,.24,bra,{sem:""});o.em(0,0,0,()=>{o.cx3("a",0,2.58,-1.62,.14,.05,.3,esc)});for(const l of[1,-1]){o.cil("a",l*.62,.98,-3.95,.012,.012,.02,6,aco);{const p=pt(-3.72,ty(-3.72,1.27),l,.03);o.tub("a",[p,[p[0]+l*.1,p[1]-.02,p[2]-.03],[p[0]+l*.1,p[1]-.02,p[2]-.3]],.013,6,aco)}/* limpador do para-brisa */o.tub("a",[[-3.12,.28],[-3.02,.34],[-2.9,.4],[-2.79,.45],[-2.68,.48]].map(([z,x])=>pt(z,tx(z,x),l,-.014)),.011,5,pre);/* estribos de embarque: piloto e cabine, cada um com dois braços presos na barriga */for(const[z,w0,x0]of[[-1.62,.4,1.22],[-.18,.86,1.28]]){o.cx3("a",l*x0,.42,z,.26,.035,w0,esc,{sem:""});o.cx3("a",l*(x0+.12),.445,z,.02,.03,w0,aco,{sem:""});for(const q of[-1,1])o.tub("a",[[l*(x0-.02),.41,z+q*w0*.36],[l*(x0-.2),.5,z+q*w0*.36],[l*(x0-.44),.78,z+q*w0*.36]],.017,6,aco)}}},[0,0,0]);
  return P}
/* bagageiro atrás da cabine: forro, piso com trilhos, rede, malas e luz; só aparece com uma porta aberta */
function bagageiro(T,f){const o=new Obra,S=o.k("a"),fo=cor(0xb9b5aa),pi=cor(0x4a4e53),za=2.06,zb=3.26,y0=1.47;
  const L=[];for(let i=0;i<=6;i++)L.push([za+(zb-za)*i/6,0]);for(let i=6;i>=0;i--)L.push([za+(zb-za)*i/6,1]);
  for(const l of[1,-1])chapa(T,S,L,[f.portaB],l,{g:.22,f:.05,dentro:1,cor:(p,z,t)=>{const k=.55+.45*t;return fo.map(v=>v*k)}});
  const w=z=>pt(z,ty(z,y0+.02),1,.05)[0],A=w(za),B=w(zb);o.q("a",[-A,y0,za],[A,y0,za],[B,y0,zb],[-B,y0,zb],pi);o.q("a",[-A,y0,za],[-B,y0,zb],[B,y0,zb],[A,y0,za],pi);
  for(const x of[-.26,.26])o.cx3("a",x,y0+.002,2.62,.03,.012,1.05,cor(0x9aa1a8),{sem:"",sombra:0});
  /* anteparas no contorno exato da fuselagem */
  for(const[z,sg]of[[za+.02,1],[zb-.02,-1]]){const c=cor(0x8f8b82),n=9,P=k=>{const q=pt(z,ty(z,y0)+(1-ty(z,y0))*k/n,1,.055);return[q[0],q[1]]};for(let k=0;k<n;k++){const u=P(k),v=P(k+1),A=[-u[0],u[1],z],B=[u[0],u[1],z],C=[v[0],v[1],z],D=[-v[0],v[1],z];o.q("a",A,B,C,D,c);o.q("a",D,C,B,A,c)}}
  /* malas de dois tamanhos, bolsa de couro e capa das pás */
  const mala=(x,z,y,a,b,h,c)=>{o.alm("a",x,y,z,a,h,b,.03,c,{sombra:0});for(const k of[-.3,0,.3])o.cx3("a",x+k*a,y+h*.08,z,.012,h*.84,b+.012,c.map(v=>v*.7),{sem:"",sombra:0});o.cx3("a",x,y+h,z,a*.34,.018,.03,cor(0x15171a),{sem:"",sombra:0})};
  mala(-.34,2.38,y0+.005,.5,.3,.36,cor(0x1f2a3c));mala(.3,2.36,y0+.005,.5,.3,.4,cor(0x7b2f2a));mala(-.16,2.78,y0+.005,.46,.28,.3,cor(0xa7abb0));mala(.24,2.8,y0+.005,.34,.24,.46,cor(0x30343a));o.alm("a",-.34,y0+.375,2.38,.42,.2,.24,.07,cor(0x6b4a2c),{sombra:0});
  /* rede de carga */
  const re=cor(0xc9772c);for(let i=0;i<=6;i++){const x=-.72+i*.24;o.tub("a",[[x*.98,y0,2.6],[x*.96,y0+.42,2.585],[x*.9,y0+.86,2.57]],.006,4,re)}for(let j=1;j<=4;j++)o.tub("a",[[-.74,y0+j*.18,2.59],[0,y0+j*.18,2.575],[.74,y0+j*.18,2.59]],.006,4,re);
  o.cx3("a",0,2.4,2.6,.26,.02,.07,[1.6,1.55,1.4],{sem:"",sombra:0});
  return{g:geo(T,S),pos:[0,0,0]}}
/* endireita triângulos e normais das pás (o construtor não sabe qual face é a de cima) */
function arr2(S){const q=S.p;for(let v=0;v<S.n.length/3;v++){}
  for(let k=0;k<S.i.length;k+=3){const a=S.i[k],b=S.i[k+1],c=S.i[k+2],u=[q[b*3]-q[a*3],q[b*3+1]-q[a*3+1],q[b*3+2]-q[a*3+2]],w=[q[c*3]-q[a*3],q[c*3+1]-q[a*3+1],q[c*3+2]-q[a*3+2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];if(n[0]*S.n[a*3]+n[1]*S.n[a*3+1]+n[2]*S.n[a*3+2]<0){S.i[k+1]=c;S.i[k+2]=b}}}
/* disco do rotor em rotação alta: um desenho só, já com as faixas das pontas */
export function disco(T,n,r){const k=document.createElement("canvas");k.width=k.height=256;const x=k.getContext("2d"),g=x.createRadialGradient(128,128,8,128,128,127);g.addColorStop(0,"rgba(30,33,37,.5)");g.addColorStop(.12,"rgba(30,33,37,.46)");g.addColorStop(.88,"rgba(38,42,47,.33)");g.addColorStop(.905,"rgba(200,162,45,.42)");g.addColorStop(.955,"rgba(200,162,45,.42)");g.addColorStop(.965,"rgba(38,42,47,.36)");g.addColorStop(1,"rgba(52,56,61,0)");x.fillStyle=g;x.fillRect(0,0,256,256);
  x.globalCompositeOperation="destination-out";for(let i=0;i<n;i++){const a=i/n*6.28318;const c=x.createConicGradient?x.createConicGradient(a,128,128):null;if(c){c.addColorStop(0,"rgba(0,0,0,.35)");c.addColorStop(.5/n,"rgba(0,0,0,0)");c.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=c;x.fillRect(0,0,256,256)}}
  const t=new T.CanvasTexture(k),q=new T.CircleGeometry(r,40);q.rotateX(-Math.PI/2);return{t,q}}
