/* AW139 por dentro: cabine de comando (foto de referência) e cabine VIP de 5 lugares (planta). Luz assada nos vértices, um só desenho para os painéis.
   Metros, mesma origem do exterior. PIC no posto da direita. */
import{Obra,cor,mist}from"../../mundo/wf/kit.js";import{chapa,marco,formas,pt,sec,ty,tx}from"./casca.js";
export const PISO=.92,OLHO={P1:[.54,2.05,-1.83],P2:[-.54,2.05,-1.83],V:[[-.68,1.98,-.8],[0,1.98,-.8],[.68,1.98,-.8],[-.66,1.98,1.2],[.66,1.98,1.2]]};
const L2=c=>c.map(v=>Math.pow(v,2.2)),C=h=>cor(h);
/* ---- atlas dos painéis e dos materiais (coordenadas em 1024) ---- */
export const REG={painel:[0,0,1024,262],pedestal:[0,266,398,556],teto:[402,266,356,440],couro:[764,266,128,128],tapete:[894,266,128,128],raiz:[764,396,128,128],plastico:[894,396,128,128],forro:[764,526,128,128],la:[894,526,128,128],liso:[764,656,60,60],cinto:[830,656,60,60],metal:[896,656,60,60],lateral:[402,712,620,308],escuro:[960,656,60,60]};
const uvR=(r,u,v)=>{const g=1.5;return[(r[0]+g+(r[2]-2*g)*u)/1024,1-(r[1]+g+(r[3]-2*g)*(1-v))/1024]};
export function desenho(T,esc){const k=document.createElement("canvas");k.width=k.height=1024*esc;const x=k.getContext("2d");x.scale(esc,esc);let sd=7;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
  const cx=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)},rr=(a,b,w,h,r,c,s,l)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();if(c){x.fillStyle=c;x.fill()}if(s){x.strokeStyle=s;x.lineWidth=l||1;x.stroke()}},tx=(t,a,b,z,c,al,p)=>{x.fillStyle=c||"#d9dee2";x.font=(p||600)+" "+z+"px Arial,Helvetica,sans-serif";x.textAlign=al||"center";x.textBaseline="middle";x.fillText(t,a,b)},dot=(a,b,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
  const raspa=(R,n,a)=>{x.save();x.beginPath();x.rect(...R);x.clip();for(let i=0;i<n;i++){x.fillStyle=`rgba(${rn()>.5?"255,255,255":"0,0,0"},${a*rn()})`;x.fillRect(R[0]+rn()*R[2],R[1]+rn()*R[3],1+rn()*1.6,1+rn()*1.6)}x.restore()};
  const par=(a,b)=>{const g=x.createRadialGradient(a-.7,b-.7,.3,a,b,2.6);g.addColorStop(0,"#aeb4b9");g.addColorStop(1,"#30353a");x.fillStyle=g;x.beginPath();x.arc(a,b,2.4,0,7);x.fill();x.strokeStyle="#15181b";x.lineWidth=.6;x.beginPath();x.moveTo(a-1.6,b-1);x.lineTo(a+1.6,b+1);x.stroke()};
  const bot=(a,b,r)=>{const g=x.createLinearGradient(0,b-r,0,b+r);g.addColorStop(0,"#5e656b");g.addColorStop(.5,"#23272b");g.addColorStop(1,"#0d0f11");dot(a,b+1.2,r+1,"rgba(0,0,0,.45)");x.fillStyle=g;x.beginPath();x.arc(a,b,r,0,7);x.fill();x.strokeStyle="#e9edf0";x.lineWidth=.9;x.beginPath();x.moveTo(a,b);x.lineTo(a,b-r+1);x.stroke()};
  const tec=(a,b,w,h,t,c,z)=>{rr(a,b,w,h,1.6,c||"#30363b","#0e1113",.8);cx(a+1,b+1,w-2,1,"rgba(255,255,255,.14)");if(t)tx(t,a+w/2,b+h/2+.5,z||h*.52,"#e9edf0")};
  const plac=(a,b,w,h)=>{rr(a,b,w,h,3,"#3d4247","#1a1d20",1.2);cx(a+2,b+1.2,w-4,1,"rgba(255,255,255,.12)");par(a+5,b+5);par(a+w-5,b+5);par(a+5,b+h-5);par(a+w-5,b+h-5)};
  /* painel principal: 1,84 m = 1024; telas entram como peças vivas nos vãos */
  {const R=REG.painel;cx(...R,"#34383d");const g=x.createLinearGradient(0,0,0,R[3]);g.addColorStop(0,"rgba(0,0,0,.45)");g.addColorStop(.16,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.28)");x.fillStyle=g;x.fillRect(...R);raspa(R,5200,.05);
    const X=m=>512+m*556.5;
    for(const c of[-.7,-.49,.49,.7]){const a=X(c),w=104,h=150,b=62;rr(a-w/2-7,b-9,w+14,h+20,6,"#1d2024","#0a0c0d",1.6);cx(a-w/2-5,b-8,w+10,1,"rgba(255,255,255,.2)");rr(a-w/2,b,w,h,3,"#050607");for(const l of[-1,1])for(let i=0;i<5;i++)rr(a+l*(w/2+3.5)-1.7,b+14+i*28,3.4,12,1,"#3c4247");for(let i=0;i<4;i++)rr(a-30+i*16,b+h+3.4,11,4,1,"#3c4247");par(a-w/2-3,b-5);par(a+w/2+3,b-5)}
    /* mapa central */
    rr(X(-.05)-70,28,140,112,5,"#1d2024","#0a0c0d",1.6);rr(X(-.05)-56,36,112,92,2,"#050607");for(let i=0;i<8;i++){rr(X(-.05)-66,38+i*11.4,7,7,1.4,"#454c52");rr(X(-.05)+59,38+i*11.4,7,7,1.4,"#454c52")}for(let i=0;i<9;i++)rr(X(-.05)-52+i*11.8,131,9,5.5,1.4,"#454c52");
    rr(X(-.05)-34,150,68,66,4,"#1d2024","#0a0c0d",1.4);rr(X(-.05)-26,155,52,52,2,"#0a1230");for(let i=0;i<4;i++)rr(X(-.05)-24+i*13,209.5,9,4,1,"#454c52");
    /* rádios auxiliares e botões à esquerda do centro */
    for(let j=0;j<3;j++){plac(X(-.36),150+j*26,86,24);for(let i=0;i<4;i++)bot(X(-.36)+14+i*19.5,163+j*26,5);tx(["VHF 3","ADF","DIM"][j],X(-.36)+43,154+j*26,5,"#cfd6db")}
    /* instrumento reserva, relógio e indicador de carga no alto, à direita do centro */
    rr(X(.13)-4,24,58,54,4,"#1b1e21","#0a0c0d",1.4);rr(X(.13)+1,29,48,44,2,"#060708");rr(X(.27)-16,24,44,24,3,"#1b1e21","#0a0c0d",1);cx(X(.27)-12,28,36,15,"#0b1a12");tx("12:00",X(.27)+6,36,9,"#7dffa0","center",700);
    plac(X(.13)-4,84,58,58);dot(X(.13)+25,113,23,"#0a0b0c");for(let i=0;i<=10;i++){const t=-2.3+i*.46,c=Math.sin(t),s=-Math.cos(t);x.strokeStyle=i>7?"#d8483a":"#e6eaed";x.lineWidth=i%5?1:2;x.beginPath();x.moveTo(X(.13)+25+c*17,113+s*17);x.lineTo(X(.13)+25+c*21,113+s*21);x.stroke()}x.strokeStyle="#fff";x.lineWidth=1.6;x.beginPath();x.moveTo(X(.13)+25,113);x.lineTo(X(.13)+14,125);x.stroke();tx("kg×100",X(.13)+25,103,5);
    plac(X(.13)-4,146,72,40);for(let j=0;j<3;j++)for(let i=0;i<6;i++)tec(X(.13)+i*10.6,150+j*11,9,9,"","#c9cdd0");
    for(let j=0;j<2;j++){plac(X(.13)-4,189+j*25,72,23);for(let i=0;i<3;i++)bot(X(.13)+10+i*22,201+j*25,5.4)}
    /* alarmes, etiquetas e difusores de ar */
    for(const c of[-.595,.595]){tec(X(c)-30,30,27,15,"WARN","#7a1c16",6.5);tec(X(c)+3,30,27,15,"CAUT","#7a5a12",6.5);tx("AW139 · COCKPIT FS",X(c),228,5,"#8d959b")}
    for(const c of[-.875,.875])for(const b of[92,150]){dot(X(c),b,17,"#0b0c0e");for(let i=0;i<4;i++){x.strokeStyle="#33393e";x.lineWidth=2;x.beginPath();x.arc(X(c),b,4+i*4,0,7);x.stroke()}}
    for(let i=0;i<26;i++){par(14+i*40,8);par(14+i*40,254)}tx("LDG GEAR",X(.3)-6,205,6);tx("LIMIT 140 KIAS",X(.3)-6,213,4.6)}
  /* pedestal: 0,56 × 0,78 m, frente no alto do desenho */
  {const R=REG.pedestal,a0=R[0],b0=R[1];cx(...R,"#2b2f33");raspa(R,2600,.05);const mcdu=(a,b)=>{plac(a,b,126,176);rr(a+16,b+10,94,62,2,"#050706");for(let i=0;i<6;i++)for(const q of[5,112]){rr(a+q,b+11.6+i*10.33,9,7.2,1.2,"#4a5157","#0e1113",.6);cx(a+q+2.5,b+14.8+i*10.33,4,1,"#e9edf0")}["FPL","LEGS","DIR","PADS","PROG","NAV","FUEL","IDX","PREV","NEXT","AFCS","MSG","SP","DEL","CLR","EXEC",..."ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890./±"].forEach((t,n)=>tec(a+10.6+n%8*13.2,b+79.6+Math.floor(n/8)*13.4,12,12,t,n===15?"#2f6b3f":n<16?"#2a3440":"#3a4147",n<16?t.length>3?4.2:4.6:7.2))};
    mcdu(a0+6,b0+6);mcdu(a0+266,b0+6);
    plac(a0+136,b0+6,126,86);tx("FUEL",a0+199,b0+14,7);for(const l of[0,1]){tx("PUMP "+(l+1),a0+166+l*66,b0+80,6)}x.strokeStyle="#cfd6db";x.lineWidth=1;x.beginPath();x.moveTo(a0+166,b0+66);x.lineTo(a0+166,b0+30);x.lineTo(a0+232,b0+30);x.lineTo(a0+232,b0+66);x.stroke();
    plac(a0+136,b0+96,126,86);tx("AFCS",a0+199,b0+104,7);for(let i=0;i<5;i++)tx(["HOV","ALT","HDG","NAV","APP"][i],a0+151+i*24,b0+120,6.2);tx("MASTER",a0+199,b0+174,5.6);
    for(let j=0;j<2;j++)for(const l of[0,1]){const a=a0+6+l*260,b=b0+188+j*78;plac(a,b,126,74);cx(a+34,b+8,60,16,"#0a140c");tx(j?"118.200":"126.850",a+64,b+16.5,10,"#7dff9a","center",700);bot(a+16,b+16,6);bot(a+110,b+16,6);for(let i=0;i<10;i++)tec(a+9+i%5*22,b+31+(i>4?20:0),19,16,"1234567890"[i],"#c4c9cc");x.fillStyle="#111";for(let i=0;i<10;i++)tx("1234567890"[i],a+18.5+i%5*22,b+39.5+(i>4?20:0),9,"#15181a")}
    plac(a0+136,b0+188,126,152);tx("CABIN / LIGHTS",a0+199,b0+196,6.4);for(let i=0;i<3;i++)tx(["VIP CABIN","PANEL","DOME"][i],a0+160+i*39,b0+238,5.4);for(let j=0;j<2;j++)for(let i=0;i<4;i++)bot(a0+154+i*30,b0+270+j*36,7);
    for(const l of[0,1]){plac(a0+6+l*260,b0+346,126,96);rr(a0+24+l*260,b0+354,90,58,2,"#0b1110");x.strokeStyle="#2f7d4a";x.lineWidth=.8;for(let i=0;i<4;i++){x.beginPath();x.arc(a0+69+l*260,b0+410,14+i*13,3.5,5.93);x.stroke()}for(let i=0;i<4;i++)bot(a0+26+l*260+i*28,b0+428,6)}
    plac(a0+136,b0+346,126,96);for(let j=0;j<3;j++)for(let i=0;i<4;i++)bot(a0+154+i*30,b0+366+j*28,6.4);
    rr(a0+30,b0+458,338,84,8,"#1a1d20","#0c0e0f",1.5);for(let i=0;i<2;i++){dot(a0+110+i*180,b0+500,30,"#0c0d0f");x.strokeStyle="#3a4045";x.lineWidth=2;x.beginPath();x.arc(a0+110+i*180,b0+500,30,0,7);x.stroke()}}
  /* painel do teto: 0,5 × 0,62 m, frente no alto do desenho */
  {const R=REG.teto,a0=R[0],b0=R[1];cx(...R,"#2f3337");raspa(R,1800,.05);{const b0=R[1]+340;plac(a0+4,b0+4,348,92);tx("ENGINE CONTROL",a0+178,b0+13,7.5);for(const l of[0,1]){const c=a0+92+l*172;tx("ENG "+(l+1)+" MODE",c,b0+26,7);for(const[t,g]of[["OFF",-.9],["IDLE",0],["FLIGHT",.9]])tx(t,c+Math.sin(g)*40,b0+62-Math.cos(g)*27,6.2)}tx("ROTOR BRAKE",a0+178,b0+88,6.2)}{const b0=R[1]+164;
    plac(a0+4,b0+100,348,72);tx("ELECTRICAL",a0+178,b0+108,7);["BAT MAIN","BAT AUX","GEN 1","GEN 2","AVIONICS"].forEach((t,i)=>{tx(t,a0+42+i*68,b0+119,5.8);tx("ON",a0+42+i*68,b0+129,4.8);tx("OFF",a0+42+i*68,b0+165,4.8)});
    }{const b0=R[1]+22;plac(a0+4,b0+176,348,66);tx("LIGHTS",a0+178,b0+184,7);["LANDING","NAV","STROBE"].forEach((t,i)=>{tx(t,a0+76+i*102,b0+195,5.8);tx("OFF",a0+76+i*102,b0+236,4.8)});
    }{const b0=R[1]-242;plac(a0+4,b0+246,348,190);for(let j=0;j<6;j++)for(let i=0;i<14;i++){const a=a0+24+i*23.6,b=b0+264+j*28;dot(a,b,6.4,"#101214");dot(a-.6,b-.8,4.4,"#c9ced2");dot(a,b,2.6,"#23272a");cx(a-7,b+9,14,2,"rgba(220,226,230,.6)")}}}
  /* materiais */
  const base=(n,c)=>{cx(...REG[n],c);return REG[n]};
  {const r=base("couro","#e6ddcd");raspa(r,2600,.05);x.strokeStyle="rgba(150,128,100,.55)";x.lineWidth=1;x.setLineDash([3,2]);for(const d of[10,14]){x.strokeRect(r[0]+d,r[1]+d,r[2]-2*d,r[3]-2*d)}x.setLineDash([]);x.strokeStyle="rgba(120,100,78,.28)";x.lineWidth=2;for(let i=1;i<4;i++){x.beginPath();x.moveTo(r[0]+16,r[1]+i*32);x.lineTo(r[0]+112,r[1]+i*32);x.stroke()}}
  {const r=base("tapete","#564f49");raspa(r,9000,.16);for(let i=0;i<26;i++){x.fillStyle="rgba(214,190,150,.05)";x.fillRect(r[0],r[1]+i*5,r[2],2)}}
  {const r=base("raiz","#6e3f1f");x.save();x.beginPath();x.rect(...r);x.clip();for(let i=0;i<70;i++){const a=r[0]+rn()*128,b=r[1]+rn()*128,q=4+rn()*18,g=x.createRadialGradient(a,b,0,a,b,q);g.addColorStop(0,rn()>.5?"rgba(36,16,6,.5)":"rgba(196,124,62,.42)");g.addColorStop(1,"rgba(110,63,31,0)");x.fillStyle=g;x.fillRect(a-q,b-q,2*q,2*q)}x.strokeStyle="rgba(40,18,6,.28)";for(let i=0;i<34;i++){x.lineWidth=.5+rn();x.beginPath();let a=r[0]+rn()*128,b=r[1]+rn()*128;x.moveTo(a,b);for(let j=0;j<5;j++){a+=rn()*16-6;b+=rn()*14-7;x.lineTo(a,b)}x.stroke()}const g=x.createLinearGradient(r[0],r[1],r[0]+128,r[1]+128);g.addColorStop(.3,"rgba(255,235,210,0)");g.addColorStop(.45,"rgba(255,235,210,.2)");g.addColorStop(.6,"rgba(255,235,210,0)");x.fillStyle=g;x.fillRect(...r);x.restore()}
  {const r=base("plastico","#c9cccf");raspa(r,5000,.05)}{const r=base("forro","#ece7dd");raspa(r,2200,.035)}
  {const r=base("la","#6f7072");raspa(r,9000,.2);x.save();x.beginPath();x.rect(...r);x.clip();for(let i=0;i<500;i++){x.strokeStyle=`rgba(${rn()>.5?"210,210,208":"50,50,52"},.22)`;x.lineWidth=1.4;x.beginPath();const a=r[0]+rn()*128,b=r[1]+rn()*128;x.arc(a,b,1.5+rn()*2.5,rn()*6,rn()*6+2);x.stroke()}x.restore()}
  base("liso","#ffffff");base("escuro","#101214");{const r=base("cinto","#22262b");for(let i=0;i<15;i++)cx(r[0],r[1]+i*4,r[2],1.4,"rgba(255,255,255,.07)")}{const r=base("metal","#a9b0b6");const g=x.createLinearGradient(r[0],r[1],r[0]+60,r[1]+60);g.addColorStop(0,"#d8dde1");g.addColorStop(.5,"#8a9197");g.addColorStop(1,"#c3c9cd");x.fillStyle=g;x.fillRect(...r)}
  {const r=REG.lateral;x.save();x.beginPath();x.rect(...r);x.clip();cx(...r,"#e9e2d5");raspa(r,3000,.012);x.restore()}
  const t=new T.CanvasTexture(k);t.encoding=T.sRGBEncoding;t.anisotropy=esc>1.6?6:3;return t}
/* construtor que cola cada peça num pedaço do atlas (o material troca com .usa) */
class Peca extends Obra{constructor(){super();this.r=REG.liso;this.L=[]}
  usa(n,k=1){this.r=REG[n];this.kk=k;return this}
  v(S,p,n,u,w,c){const f=t=>{t=Math.abs(t*(this.kk||1))%2;return t>1?2-t:t},U=uvR(this.r,this.cru?u:f(u),this.cru?w:f(w));return super.v(S,p,n,U[0],U[1],c)}
  img(m,A,B,C2,D,n,c=[1,1,1]){const r=this.r,o=this.cru;this.r=REG[n];this.cru=1;this.q(m,A,B,C2,D,c,.12,1,{uv:[0,0,1,1]});this.r=r;this.cru=o}}
/* janelas como fontes de luz: centro, normal para dentro, área */
const JAN=[[0,2.05,-2.7,0,-.55,.83,1.3],[.93,1.85,-1.98,-1,.1,0,.6],[-.93,1.85,-1.98,1,.1,0,.6],[.55,.9,-3.1,-.45,.8,.4,.34],[-.55,.9,-3.1,.45,.8,.4,.34],[.52,2.44,-1.86,0,-1,0,.45],[-.52,2.44,-1.86,0,-1,0,.45]];for(const l of[-1,1])for(const z of[-.53,.18,1.12])JAN.push([l*1.05,1.75,z,-l,.05,0,.44]);
export function assa(S,o={}){const n=S.p.length/3,am=o.am||.3;for(let i=0;i<n;i++){const x=S.p[i*3],y=S.p[i*3+1],z=S.p[i*3+2],a=S.n[i*3],b=S.n[i*3+1],c=S.n[i*3+2];let e=am+.1*b;for(const J of JAN){if((J[2]<-1.3)!==(z<-1.12))continue;const dx=J[0]-x,dy=J[1]-y,dz=J[2]-z,d=Math.max(.05,Math.hypot(dx,dy,dz)),k=(dx*a+dy*b+dz*c)/d,h=-(dx*J[3]+dy*J[4]+dz*J[5])/d;if(k>-.25&&h>0)e+=J[6]*(.25+k)/1.25*(.35+h*.65)/(d*d+.55)*.92}
    if(z>-1.12&&b<-.2)e+=.16;/* rebatida do piso claro */ if(z>-1.12)e+=.2*Math.max(0,b)*(y<2?1:0);/* fitas de LED do teto */
    e=Math.min(1.06,e);const q=o.q||[1,1,1];for(let k=0;k<3;k++)S.c[i*3+k]=Math.pow(Math.min(1,S.c[i*3+k]*e*q[k]),2.2)}return S}
function geo(T,S){const g=new T.BufferGeometry,F=(a,n)=>new T.BufferAttribute(new Float32Array(a),n);g.setAttribute("position",F(S.p,3));g.setAttribute("normal",F(S.n,3));g.setAttribute("uv",F(S.u,2));g.setAttribute("color",F(S.c,3));g.setIndex(S.p.length>196600?new T.BufferAttribute(new Uint32Array(S.i),1):new T.BufferAttribute(new Uint16Array(S.i),1));g.computeBoundingSphere();return g}
/* plano do painel principal e do pedestal, para pôr telas e comandos */
export const PAI=(x,h)=>[x,1.2+h*.455,-2.515-h*.1],PN=[0,.2147,.9767],PED=(x,d)=>[x,1.235-d*.09,-2.46+d*.77],TET=(x,d)=>[x,2.4+(1-d)*.05,-2.06+(1-d)*.6];
const TELA=(x)=>[x,.177,.271];
/* telas vivas: nome, região do atlas de telas [x,y,w,h] em 1024×768, cantos */
export const VIVAS={pfd:[0,0,320,416],mapa:[320,0,320,416],mot:[640,0,320,416],tab:[0,420,540,340],cdu:[544,420,220,160],res:[768,420,160,150]};
export function telas(T){const S={p:[],n:[],u:[],c:[],i:[]},P={},add=(nome,r,A,B,Cc,D,k)=>{const b=S.p.length/3,R=VIVAS[r],q=k||[0,0,1,1],n=[(B[1]-A[1])*(D[2]-A[2])-(B[2]-A[2])*(D[1]-A[1]),(B[2]-A[2])*(D[0]-A[0])-(B[0]-A[0])*(D[2]-A[2]),(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])],l=Math.hypot(...n)||1;
    [[A,q[0],q[1]],[B,q[2],q[1]],[Cc,q[2],q[3]],[D,q[0],q[3]]].forEach(([p,u,v])=>{S.p.push(p[0]+n[0]/l*.002,p[1]+n[1]/l*.002,p[2]+n[2]/l*.002);S.n.push(n[0]/l,n[1]/l,n[2]/l);S.u.push((R[0]+.5+(R[2]-1)*u)/1024,1-(R[1]+.5+(R[3]-1)*(1-v))/768);S.c.push(1,1,1)});S.i.push(b,b+1,b+2,b,b+2,b+3);P[nome]={r,q,cen:[(A[0]+Cc[0])/2,(A[1]+Cc[1])/2,(A[2]+Cc[2])/2],A,B,C:Cc,D}};
  const pn=(nome,r,xc,w,h0,h1,k)=>add(nome,r,PAI(xc-w/2,h0),PAI(xc+w/2,h0),PAI(xc+w/2,h1),PAI(xc-w/2,h1),k),Y=b=>1-b/262;
  pn("SCREEN_PFD_L","pfd",-.7,.184,Y(211),Y(63));pn("SCREEN_MFD_L","mapa",-.49,.184,Y(211),Y(63));pn("SCREEN_MFD_R","mot",.49,.184,Y(211),Y(63));pn("SCREEN_PFD_R","pfd",.7,.184,Y(211),Y(63));
  pn("SCREEN_CENTRO","mapa",-.05,.198,Y(127),Y(37),[.0,.30,1,.93]);pn("SCREEN_RESERVA","res",.13+25/556.5-.001,.084,Y(72),Y(30));
  for(const[l,n]of[[-1,"SCREEN_MCDU_L"],[1,"SCREEN_MCDU_R"]]){const xc=l<0?(6+63-199)/398*.46:(266+63-199)/398*.46,w=94/398*.46,d0=72/556,d1=16/556;add(n,"cdu",PED(xc-w/2,d0+.02),PED(xc+w/2,d0+.02),PED(xc+w/2,d1),PED(xc-w/2,d1))}
  /* tablet VIP: pousado inclinado na credência, virado para a frente (quem senta atrás olha para baixo e para a frente) */
  {const c=[0,1.5,.98],w=.27,h=.17,a=.95;const f=(u,v)=>[c[0]+u*w,c[1]+v*h*Math.sin(a)*1,c[2]-v*h*Math.cos(a)];add("SCREEN_VIP_TABLET","tab",f(-.5,-.5),f(.5,-.5),f(.5,.5),f(-.5,.5))}
  return{g:geo(T,S),P}}
/* visto de fora, pela porta aberta: sai o que encosta na chapa externa (aparecia furando a pintura do nariz) e o que ficava suspenso no vão das portas */
function porFora(S,vip){const D=[],n=S.p.length/3;for(let i=0;i<n;i++){const s=sec(S.p[i*3+2]),y=S.p[i*3+1]-s[3],u=Math.abs(S.p[i*3])/s[0],q=Math.abs(y)/(y>0?s[2]-s[3]:s[3]-s[1]);D.push((1-Math.pow(Math.pow(u,s[4])+Math.pow(q,s[4]),1/s[4]))*Math.min(s[0],y>0?s[2]-s[3]:s[3]-s[1]))}
  const O=[],I=S.i,L=S.casca||[];for(let i=0;i<I.length;i+=3){const cas=L.some(q=>i>=q[0]&&i<q[1]);const a=I[i],b=I[i+1],c=I[i+2],d=Math.min(D[a],D[b],D[c]),z=(S.p[a*3+2]+S.p[b*3+2]+S.p[c*3+2])/3,y=(S.p[a*3+1]+S.p[b*3+1]+S.p[c*3+1])/3,m=(D[a]+D[b]+D[c])/3;
    if(d<(z<(vip?-2.2:-1.3)&&(z<-2.2||y>2.2)?.034:.012))continue;if(!cas&&y>.93&&y<2.29&&m<.17&&(vip?z>-.97&&z<.61:z>-2.49&&z<-1.43&&m<.11))continue;O.push(a,b,c)}S.i=O}
export function interno(T,leve,ext){const f=formas(),O={},g=leve?.34:.24,G1=C(0x4a4f55),PR=C(0x26292d),BR=[1,1,1];
  /* ---- cabine de comando ---- */
  const o=new Peca,S=o.k("a"),um=()=>[1,1,1],rg=n=>(z,t)=>uvR(REG[n],Math.abs((z*1.3)%2)>1?2-Math.abs((z*1.3)%2):Math.abs((z*1.3)%2),Math.min(1,t));
  const cz=[];/* contorno da casca interna: do painel ao anteparo */const zA=-3.95,zB=-1.16,tp=ty(-1.5,PISO);
  const cont=(a,b,n)=>{const P=[];for(let i=0;i<=n;i++)P.push([a+(b-a)*i/n,0]);for(let i=1;i<9;i++)P.push([b,i/9]);for(let i=n;i>=0;i--)P.push([a+(b-a)*i/n,1]);for(let i=8;i>0;i--)P.push([a,i/9]);return P};
  S.casca=[];for(const l of[1,-1]){const i0=S.i.length;chapa(T,S,cont(zA,zB,12),[f.para,ext?f.portaC:f.janC,f.queixo,f.teto],l,{g,f:.045,dentro:1,uv:rg("plastico"),cor:(p,z,t)=>t>.72&&z>-2.05?C(0xb9b6ae):z<-2.05&&t>.6?C(0x6a6e73):C(0x8b8f94)});S.casca.push([i0,S.i.length]);for(const n of ext?["para","queixo","teto"]:["para","janC","queixo","teto"])marco(S,f[n],l,-.004,.047,C(0x3a3e43),uvR(REG.plastico,.5,.5))}
  /* montante central e quadro das portas */
  o.usa("plastico");const mC=[];for(const z of[-3.12,-2.9,-2.6,-2.3,-2.04]){const p=pt(z,1,1,.05);mC.push([0,p[1],p[2]])}o.tub("a",mC,.032,6,C(0x5b6066));
  for(const l of[1,-1]){const Q=[];for(const t of[.36,.5,.6,.68,.76,.84])Q.push(pt(-1.36,t,l,.075));o.tub("a",Q,.03,6,C(0x5b6066));}
  /* piso, pedais em cima, consoles laterais */
  o.usa("plastico",.8);o.q("a",[-.95,PISO,-1.14],[.95,PISO,-1.14],[.9,PISO,-2.44],[-.9,PISO,-2.44],C(0x6b7075),.3,1);
  /* à frente dos pés o piso acaba: pelo vão se vê o chão através da janela do queixo; lábio do piso, calço dos calcanhares e fundo do nariz */
  for(const l of[1,-1]){const a=l>0?.23:-.9,b=l>0?.9:-.23;o.q("a",[b,PISO,-2.44],[a,PISO,-2.44],[a,.7,-2.5],[b,.7,-2.5],C(0x3a3e42),.3,1);o.cx3("a",l*.54,PISO-.02,-2.53,.3,.022,.2,C(0x5b6065),{sombra:0})}
  {const n=10,z=-3.9;for(let i=0;i<n;i++){const A=pt(z,i/n,1,.04),B=pt(z,(i+1)/n,1,.04);o.q("a",[-A[0],A[1],z],[A[0],A[1],z],[B[0],B[1],z],[-B[0],B[1],z],C(0x2e3236),.3,1)}}
  o.q("a",[-.29,PISO,-3.05],[.29,PISO,-3.05],[.29,1.5,-3.05],[-.29,1.5,-3.05],C(0x3a3e42),.3,1);
  /* painel principal com cobertura (aba) curva */
  const nx=16,W=.92,bx=u=>-W+2*W*u,top=x=>1.655+.035*(1-(x/W)**2);
  {const A=PAI(-W,0),B=PAI(W,0),Cc=PAI(W,1),D=PAI(-W,1);const S2=O.paineis=new Peca;S2.img("a",A,B,Cc,D,"painel")}
  const pel=x=>pt(-3.09,tx(-3.09,Math.min(.89,Math.abs(x)+.001)),1,.03)[1];
  for(let i=0;i<nx;i++){const a=bx(i/nx),b=bx((i+1)/nx),r=x=>1-.35*Math.pow(Math.abs(x)/W,4),P=x=>[[x,top(x)-.012,-2.52],[x,top(x)+.028,-2.56],[x,top(x)+.036*r(x),-2.7],[x*.965,Math.max(top(x)+.02*r(x)-.03,pel(x*.93)-.03),-2.9],[x*.93,pel(x*.93)+.004,-3.09]],p=P(a),q=P(b);for(let j=0;j<4;j++)o.q("a",p[j],q[j],q[j+1],p[j+1],C(0x3d4145),.3,1);o.q("a",[a,top(a)-.05,-2.612],[b,top(b)-.05,-2.612],q[0],p[0],C(0x15171a),.4,1);
    o.q("a",[a,1.2,-2.515],[a*.96,1.16,-2.7],[b*.96,1.16,-2.7],[b,1.2,-2.515].slice(),C(0x2a2d30),.4,1)}
  for(const l of[1,-1])o.q("a",...(l>0?[[W,1.2,-2.515],[W,1.16,-2.9],[W,1.66,-2.95],[W,1.655,-2.6]]:[[-W,1.16,-2.9],[-W,1.2,-2.515],[-W,1.655,-2.6],[-W,1.66,-2.95]]),C(0x33373b),.4,1);
  /* arremates: do canto do painel e da aba até a parede, sem fresta */
  for(const l of[1,-1]){const pw=(z,y)=>pt(z,ty(z,y),l,.025),v2=(A,B,Cc,D,c)=>{o.q("a",A,B,Cc,D,c,.3,1);o.q("a",D,Cc,B,A,c,.3,1)};
    for(let i=0;i<5;i++){const a=PAI(l*W*.985,i/5),b=PAI(l*W*.985,(i+1)/5);a[2]-=.004;b[2]-=.004;const c=pw(a[2],a[1]),d=pw(b[2],b[1]);if(l>0)o.q("a",a,c,d,b,C(0x4c5156),.3,1);else o.q("a",c,a,b,d,C(0x4c5156),.3,1)}
    const zs=[-2.53,-2.68,-2.82,-2.96,-3.09],yy=[1.67,1.665,1.64,1.6,1.56];for(let i=0;i<4;i++)v2([l*W*.92,yy[i],zs[i]],pw(zs[i],yy[i]),pw(zs[i+1],yy[i+1]),[l*W*.88,yy[i+1],zs[i+1]],C(0x3d4145))}
  /* pedestal */
  {const a=.23,A=PED(-a,1),B=PED(a,1),Cc=PED(a,0),D=PED(-a,0);O.paineis.img("a",A,B,Cc,D,"pedestal");o.usa("plastico");o.q("a",[a,PISO,-1.69],[a,PISO,-2.7],[a,1.235,-2.6],B,C(0x54595e),.2,1);o.q("a",[a,1.235,-2.6],[a,1.235,-2.6],Cc,B,C(0x54595e),.4,1);o.q("a",[-a,PISO,-2.7],[-a,PISO,-1.69],A,[-a,1.235,-2.6],C(0x54595e),.2,1);o.q("a",[-a,PISO,-1.69],[a,PISO,-1.69],B,A,C(0x4b5055),.3,1);
    for(let i=0;i<5;i++)for(const l of[1,-1]){o.usa("metal");o.cil("a",l*.231,.98+i*.05,-2.5+i*.16,.004,.004,.002,4,C(0x999999),{tampa:0})}}
  /* painel do teto (visto de baixo) */
  {const a=.25,A=TET(-a,0),B=TET(a,0),Cc=TET(a,1),D=TET(-a,1);const p=O.paineis,S3=p.k("a");/* normal para baixo: A' B' trocados */const b=S3.p.length/3;p.cru=1;p.r=REG.teto;p.q("a",[-a,D[1],D[2]],[a,Cc[1],Cc[2]],[a,B[1],B[2]],[-a,A[1],A[2]],[1,1,1],.12,1,{uv:[0,0,1,1]});p.cru=0;
    o.usa("plastico");for(const l of[1,-1])l>0?o.q("a",[a,D[1],D[2]],[a+.05,2.52,D[2]-.0],[a+.05,2.56,A[2]],[a,A[1],A[2]],C(0x565b60),.3,1):o.q("a",[-a-.05,2.52,D[2]],[-a,D[1],D[2]],[-a,A[1],A[2]],[-a-.05,2.56,A[2]],C(0x565b60),.3,1);o.q("a",[-a,D[1]+.001,D[2]],[-a-.04,2.5,D[2]-.06],[a+.04,2.5,D[2]-.06],[a,D[1]+.001,D[2]],C(0x565b60),.3,1)}
  /* bancos dos pilotos com pele de carneiro e cintos */
  for(const l of[1,-1])o.em(l*.54,-1.72,0,()=>{o.usa("plastico");o.cx3("a",0,PISO,.02,.36,.2,.34,C(0x4a4e53),{sombra:0});o.cx3("a",-.2,PISO,.02,.03,.06,.5,C(0x777777),{sombra:0});o.cx3("a",.2,PISO,.02,.03,.06,.5,C(0x777777),{sombra:0});
      o.usa("la",1.6);o.alm("a",0,1.17,-.02,.48,.14,.48,.05,[1,1,1],{fofo:.015,sombra:0});o.alm("a",0,1.27,.27,.47,.66,.13,.05,[1,1,1],{fino:1,sombra:0});o.alm("a",0,1.93,.27,.26,.2,.1,.04,C(0x55585c),{sombra:0});
      o.usa("plastico");o.alm("a",0,1.2,.35,.5,.86,.06,.03,C(0x5b6066),{sombra:0});o.usa("cinto");for(const q of[-.11,.11]){o.cx3("a",q,1.5,.19,.05,.4,.012,[1,1,1],{sem:"",sombra:0})}o.usa("metal");o.cil("a",0,1.31,-.05,.022,.02,.014,10,[.8,.8,.8])});
  /* anteparo entre as cabines, com passagem de luz alta */
  o.usa("couro",.6);const an=(z,s,c)=>{const N=12,P=[];for(let i=0;i<=N;i++)P.push(PISO+(sec(z)[2]-.05-PISO)*Math.sin(i/N*Math.PI/2));for(let i=0;i<N;i++){const a=pt(z,ty(z,P[i]),1,.05)[0],b=pt(z,ty(z,P[i+1]),1,.05)[0];s>0?o.q("a",[-a,P[i],z],[a,P[i],z],[b,P[i+1],z],[-b,P[i+1],z],c,.4,1):o.q("a",[a,P[i],z],[-a,P[i],z],[-b,P[i+1],z],[b,P[i+1],z],c,.4,1)}};an(-1.17,-1,C(0x6a6d70));
  /* extintor e lanterna atrás, quebra-luz e bússola no montante */
  o.usa("liso");o.cil("a",-.82,PISO,-1.3,.055,.055,.3,12,C(0xb3261c));o.usa("plastico");o.alm("a",0,2.27,-2.33,.1,.08,.08,.02,C(0x26292c),{sombra:0});o.usa("escuro");o.cx3("a",0,2.285,-2.287,.06,.045,.004,[1.0,1.0,1.0],{sombra:0});
  O.cok=o;
  /* ---- cabine VIP ---- */
  const v=new Peca,Sv=v.k("a"),z0=-1.14,z1=1.74;
  const creme=C(0xf3ede1),areia=C(0xd9cdb9);
  Sv.casca=[];for(const l of[1,-1]){const i0=Sv.i.length;chapa(T,Sv,cont(z0,z1,14),ext?[f.portaV,f.jan3]:[f.janV1,f.janV2,f.jan3],l,{g,f:.055,dentro:1,uv:(z,t)=>uvR(REG.lateral,Math.min(1,Math.max(0,(z+1.2)/3)),t),cor:(p,z,t)=>p[1]<1.27?areia:creme});Sv.casca.push([i0,Sv.i.length]);for(const n of ext?["jan3"]:["janV1","janV2","jan3"])marco(Sv,f[n],l,-.004,.057,C(0xf7f3ea),uvR(REG.liso,.5,.5));
    /* moldura cromada, peitoril em raiz de nogueira e porta-copos */
    for(const n of ext?["jan3"]:["janV1","janV2","jan3"])marco(Sv,f[n],l,.05,.068,C(0xcfc4ae),uvR(REG.metal,.5,.5));
    v.usa("raiz",.9);const fz=(y0,y1,d0,d1,c)=>{const N=9;for(let i=0;i<N;i++){const a=z0+(z1-z0)*i/N,b=z0+(z1-z0)*(i+1)/N,P=(z,y,d)=>{const p=pt(z,ty(z,y),l,.055);return[p[0]-l*d,y,z]},A=P(l>0?b:a,y0,d0),B=P(l>0?a:b,y0,d0),Cq=P(l>0?a:b,y1,d1),D=P(l>0?b:a,y1,d1);l>0?v.q("a",B,A,D,Cq,c,.5,1):v.q("a",B,A,D,Cq,c,.5,1)}};fz(1.19,1.27,.035,.045,BR);v.usa("metal");fz(1.27,1.276,.045,.045,C(0xe9dcbf));v.usa("raiz",.9);fz(1.277,1.278,.046,.0,BR);
    /* fita de LED no encontro com o teto */
    v.usa("liso");for(let i=0;i<8;i++){const a=z0+(z1-z0)*i/8,b=z0+(z1-z0)*(i+1)/8,x=.62;const y=q=>pt(q,tx(q,x),1,.075)[1];l>0?v.q("a",[x-.02,y(a),a],[x+.02,y(a)-.012,a],[x+.02,y(b)-.012,b],[x-.02,y(b),b],[9,8.4,7.2],1,1):v.q("a",[-x-.02,y(a)-.012,a],[-x+.02,y(a),a],[-x+.02,y(b),b],[-x-.02,y(b)-.012,b],[9,8.4,7.2],1,1)}}
  v.usa("tapete",1);v.q("a",[-1.0,PISO,z1],[1.0,PISO,z1],[1.0,PISO,z0],[-1.0,PISO,z0],BR,.5,1,{uv:[0,0,4,6]});
  /* paredes da frente e de trás: couro com faixa de nogueira */
  const par=(z,s)=>{const N=16,F=.055,YT=sec(z)[2]-F-.002,yy=i=>PISO+(YT-PISO)*Math.sin(i/N*Math.PI/2);for(let i=0;i<N;i++){const y0=yy(i),y1=yy(i+1),a=pt(z,ty(z,y0),1,F*.6)[0],b=pt(z,ty(z,y1),1,F*.6)[0];v.usa(i===7?"raiz":"forro",.5);s>0?v.q("a",[-a,y0,z],[a,y0,z],[b,y1,z],[-b,y1,z],i===7?BR:creme,.5,1):v.q("a",[a,y0,z],[-a,y0,z],[-b,y1,z],[b,y1,z],i===7?BR:creme,.5,1)}};par(z0+.005,1);par(z1-.005,-1);
  /* luzes de leitura e difusores no teto */
  for(const[x,z]of[[-.45,-.6],[0,-.6],[.45,-.6],[-.45,1.05],[.45,1.05]]){const y=pt(z,tx(z,Math.abs(x)+.001),1,.06)[1];v.usa("metal");v.tor("a",x,y-.02,z,[[.001,0],[.03,.001],[.042,.012],[.045,.024]],12,C(0xdddddd));v.usa("liso");v.tor("a",x,y-.024,z,[[.001,0],[.018,.0005],[.02,.004]],10,[7,6.6,5.8])}
  /* poltronas: 3 na frente viradas para trás, 2 atrás viradas para a frente */
  const pol=(x,z,a)=>v.em(x,z,a,()=>{v.usa("couro",1);const c=C(0xf6f0e4),d=C(0xe6dccb);v.usa("plastico");v.cx3("a",0,PISO,.03,.4,.16,.4,C(0x8d857a),{sombra:0});v.usa("couro",1.7);v.alm("a",0,1.08,-.02,.5,.16,.5,.055,c,{fofo:.022,fino:1,sombra:0});v.alm("a",0,1.02,.25,.52,.88,.15,.055,d,{fino:1,sombra:0});v.alm("a",0,1.27,.185,.4,.5,.07,.032,c,{fino:1,sombra:0});v.alm("a",0,1.8,.21,.34,.2,.11,.05,c,{fino:1,sombra:0});
      for(const q of[-.29,.29]){v.usa("couro",1.7);v.alm("a",q,1.1,.0,.075,.27,.44,.034,d,{sombra:0});v.usa("raiz",2);v.cx3("a",q,1.371,-.01,.05,.008,.34,BR,{sombra:0})}v.usa("liso");for(const q of[-.12,.12])v.cx3("a",q,1.3,.143,.045,.52,.006,C(0xb9ad98),{sem:"",sombra:0});v.usa("metal");v.cil("a",0,1.262,-.06,.018,.016,.01,10,BR);v.senta(0,-.02,0,1.24)});
  pol(-.68,-.78,Math.PI);pol(0,-.78,Math.PI);pol(.68,-.78,Math.PI);pol(-.66,1.3,0);pol(.66,1.3,0);
  /* credência em nogueira com bar, taças e apoio do tablet */
  v.usa("raiz",1.2);v.alm("a",0,PISO,1.3,.52,.5,.72,.03,BR,{sombra:0});v.usa("metal");v.cx3("a",0,1.36,.937,.46,.008,.006,C(0xe9dcbf),{sem:"",sombra:0});v.cx3("a",0,1.15,.937,.46,.006,.006,C(0xe9dcbf),{sem:"",sombra:0});v.usa("escuro");v.cx3("a",0,1.422,1.36,.2,.006,.36,C(0xffffff),{sombra:0});
  v.usa("metal");for(const q of[-.05,.05]){v.tor("a",q,1.428,1.27,[[.024,0],[.004,.004],[.004,.07],[.02,.09],[.026,.14],[.022,.17]],10,C(0xdfe8ee))}v.usa("liso");v.tor("a",0,1.428,1.44,[[.03,0],[.034,.02],[.034,.14],[.012,.19],[.012,.25],[.014,.255],[.001,.256]],12,C(0x1d3a26));v.usa("cinto");v.cx3("a",0,1.5,1.474,.05,.05,.002,C(0xe9dcbf),{sombra:0});
  /* corpo do tablet e pé */
  v.usa("escuro");{const c=[0,1.5,.98],w=.292,h=.192,a=.95,n=[0,Math.cos(a),Math.sin(a)],f2=(u,q,e)=>[c[0]+u*w,c[1]+q*h*Math.sin(a)+n[1]*e,c[2]-q*h*Math.cos(a)+n[2]*e];const F=[f2(-.5,-.5,0),f2(.5,-.5,0),f2(.5,.5,0),f2(-.5,.5,0)],B=[f2(-.5,-.5,-.009),f2(.5,-.5,-.009),f2(.5,.5,-.009),f2(-.5,.5,-.009)];v.q("a",...F,BR);v.q("a",B[1],B[0],B[3],B[2],BR);for(let i=0;i<4;i++){const j=(i+1)%4;v.q("a",B[i],B[j],F[j],F[i],BR)}v.usa("metal");v.tub("a",[[0,1.43,1.02],[0,1.46,.99],[0,1.49,.975]],.012,6,BR)}
  O.vip=v;
  assa(o.s.a,{am:.36});
  /* nariz visto por cima, através do para-brisa */
  if(!ext){const P=[];for(let i=0;i<=8;i++)P.push([-4.4+1.42*i/8,.52]);for(let i=8;i>=0;i--)P.push([-4.4+1.42*i/8,1]);for(const l of[1,-1])chapa(T,o.s.a,P,[],l,{g:.2,f:.004,uv:()=>uvR(REG.liso,.5,.5),cor:(p,z,t,n)=>{const k=Math.pow(.34+.56*Math.max(0,n[1]),2.2);return[k,k*1.005,k*1.02]}})}assa(O.paineis.s.a,{am:.52});assa(v.s.a,{am:.42});
  if(ext){porFora(o.s.a,0);porFora(v.s.a,1)}
  return{cok:geo(T,o.s.a),paineis:geo(T,O.paineis.s.a),vip:geo(T,v.s.a),assentos:v.as}}
/* vidros: levemente tingidos, com reflexo fraco */
export function vidros(T,vip){const f=formas(),S={p:[],n:[],u:[],c:[],i:[]};for(const l of[1,-1])for(const n of vip?["janV1","janV2","jan3"]:["para","janC","queixo","teto"])chapa(T,S,f[n],[],l,{g:.5,f:.012,dentro:1,cor:(p,z,t)=>{const k=.0016+.007*Math.pow(Math.max(0,Math.sin(t*9+z*2.2)),6);return[k,k*1.08,k*1.16]}});const g=geo(T,S);return g}
/* ---- comandos que se mexem: uma malha só, com as posições refeitas quando algo muda ---- */
export const COMANDOS=[];
export function comandos(T){const o=new Peca,S=o.k("a"),P={},faz=(nome,pivo,fn)=>{const b=S.p.length/3;o.em(0,0,0,fn);const e=S.p.length/3;P[nome]={b,e,pivo,ang:[0,0,0],des:[0,0,0],cen:pivo.slice(),raio:.03}},pre=C(0x1a1c1f),cin=C(0x6d747a),bra=C(0xe8ebed),ver=C(0xc8372a),lar=C(0xe07a2c);
  const PQ=(x,b)=>PED((x-199)/398*.46,b/556),TQ=(x,b)=>TET((x-178)/356*.5,b/440),PP=(x,b)=>PAI((x-512)/556.5,1-b/262);
  for(const[l,n]of[[1,"P1"],[-1,"P2"]]){const x=l*.54;
    /* cíclico: haste que sai do piso, curva e punho com botões */
    faz("CTRL_CYCLIC_"+n,[x,.96,-2.12],()=>{o.usa("plastico");o.tub("a",[[x,.95,-2.12],[x,1.1,-2.14],[x,1.24,-2.2],[x,1.33,-2.2],[x,1.4,-2.17]],.017,8,cin);o.tub("a",[[x,1.38,-2.18],[x,1.46,-2.155],[x,1.535,-2.15]],t=>.026-.004*t,10,pre);o.alm("a",x,1.52,-2.155,.062,.055,.06,.018,pre,{sombra:0});o.usa("liso");o.cil("a",x-.016,1.573,-2.15,.008,.007,.008,8,ver);o.cil("a",x+.014,1.573,-2.16,.007,.006,.007,8,bra);o.cx3("a",x+.02,1.54,-2.122,.016,.016,.006,lar,{sem:"",sombra:0});o.cx3("a",x,1.47,-2.19,.012,.03,.014,ver,{sem:"",sombra:0})});
    /* coletivo: à esquerda do piloto, com punho e caixa de botões */
    const xc=x-.265;faz("CTRL_COLLECTIVE_"+n,[xc,1.0,-1.55],()=>{o.usa("plastico");o.tub("a",[[xc,1.0,-1.55],[xc,1.08,-1.75],[xc,1.17,-1.95]],.018,8,cin);o.tub("a",[[xc,1.155,-1.915],[xc,1.215,-2.045]],.026,10,pre);o.alm("a",xc,1.2,-2.075,.07,.05,.075,.016,pre,{sombra:0});o.usa("liso");o.cil("a",xc-.015,1.249,-2.07,.008,.007,.008,8,bra);o.cil("a",xc+.015,1.249,-2.085,.007,.006,.007,8,ver)});
    for(const[q,m]of[[-1,"L"],[1,"R"]]){const xp=x+q*.1;faz("CTRL_PEDALS_"+n+"_"+m,[xp,1.24,-2.78],()=>{o.usa("plastico");o.tub("a",[[xp,1.24,-2.78],[xp,1.08,-2.74]],.012,6,cin);o.alm("a",xp,.99,-2.735,.1,.13,.022,.01,C(0x3a3e43),{sombra:0});for(let i=0;i<4;i++)o.cx3("a",xp,1.01+i*.028,-2.722,.084,.006,.004,cin,{sem:"",sombra:0})})}}
  const alav=(nome,p,teto,c=bra)=>faz(nome,p,()=>{const s=teto?-1:1;o.usa("metal");o.tor("a",p[0],p[1]-(teto?.004:0),p[2],[[.0085,0],[.0085,.004]],8,C(0x999fa4));o.usa("liso");o.tub("a",[p,[p[0],p[1]+s*.012,p[2]],[p[0],p[1]+s*.026,p[2]]],t=>.0032+.0022*t,6,c)});
  const nosT=[["SW_BAT_MAIN",42],["SW_BAT_AUX",110],["SW_GEN_1",178],["SW_GEN_2",246],["SW_AVIONICS_MASTER",314]];for(const[n,x]of nosT)alav(n,TQ(x,311),1);for(const[n,x]of[["SW_LDG_LIGHT",76],["SW_NAV_LIGHT",178],["SW_STROBE_LIGHT",280]])alav(n,TQ(x,238),1);
  for(const[n,x]of[["SW_ENG1_MODE",92],["SW_ENG2_MODE",264]]){const p=TQ(x,402);faz(n,p,()=>{o.usa("plastico");o.cil("a",p[0],p[1]-.022,p[2],.0165,.018,.022,14,pre);o.usa("liso");o.cx3("a",p[0],p[1]-.034,p[2],.009,.014,.036,bra,{sem:"",sombra:0})})}
  {const p=TQ(178,410);faz("LV_ROTOR_BRAKE",p,()=>{o.usa("metal");o.tub("a",[p,[p[0],p[1]-.05,p[2]+.012],[p[0],p[1]-.085,p[2]+.02]],.0055,6,cin);o.usa("liso");o.bola("a",p[0],p[1]-.09,p[2]+.021,.0135,10,ver)})}
  for(const[n,x]of[["SW_FUEL_PUMP_1",166],["SW_FUEL_PUMP_2",232]])alav(n,PQ(x,58),0);alav("SW_AFCS_MASTER",PQ(199,160),0,lar);alav("SW_VIP_CABIN_LIGHT",PQ(160,222),0);alav("SW_PANEL_LIGHT",PQ(199,222),0);alav("SW_DOME_LIGHT",PQ(238,222),0);
  ["HOV","ALT","HDG","NAV","APP"].forEach((n,i)=>{const p=PQ(151+i*24,137);faz("BTN_AFCS_"+n,p,()=>{o.usa("liso");o.alm("a",p[0],p[1]-.003,p[2],.026,.012,.026,.004,C(0x3c4349),{sombra:0});o.cx3("a",p[0],p[1]+.0092,p[2],.018,.0008,.018,C(0x59646c),{sombra:0})})});
  {const p=PP(653,240);faz("LV_GEAR",p,()=>{o.usa("metal");o.tub("a",[p,[p[0],p[1]+.008,p[2]+.06]],.006,6,cin);o.usa("liso");o.em(p[0],p[2]+.066,0,()=>{o.tub("a",[[-.013,p[1]+.009,0],[.013,p[1]+.009,0]],.0175,12,C(0xf0f0f0))})})}
  assa(S,{am:.6});const g=geo(T,S),p0=new Float32Array(S.p);g.attributes.position.setUsage(T.DynamicDrawUsage);
  for(const k in P){const q=P[k];let r=0,c=[0,0,0];for(let i=q.b;i<q.e;i++)for(let j=0;j<3;j++)c[j]+=p0[i*3+j]/(q.e-q.b);for(let i=q.b;i<q.e;i++)r=Math.max(r,Math.hypot(p0[i*3]-c[0],p0[i*3+1]-c[1],p0[i*3+2]-c[2]));q.cen=c;q.raio=r}
  /* gira a peça (x, y, z em rad, nessa ordem) em volta do pivô e desloca */
  const move=(nome,ax,ay,az,dx=0,dy=0,dz=0)=>{const q=P[nome];if(!q)return;const a=q.ang,d=q.des;if(Math.abs(a[0]-ax)+Math.abs(a[1]-ay)+Math.abs(a[2]-az)+Math.abs(d[0]-dx)+Math.abs(d[1]-dy)+Math.abs(d[2]-dz)<6e-4)return;a[0]=ax;a[1]=ay;a[2]=az;d[0]=dx;d[1]=dy;d[2]=dz;
    const A=g.attributes.position.array,cx=Math.cos(ax),sx=Math.sin(ax),cy=Math.cos(ay),sy=Math.sin(ay),cz=Math.cos(az),sz=Math.sin(az),v=q.pivo;for(let i=q.b*3;i<q.e*3;i+=3){let x=p0[i]-v[0],y=p0[i+1]-v[1],z=p0[i+2]-v[2],t=y*cx-z*sx;z=y*sx+z*cx;y=t;t=x*cy+z*sy;z=-x*sy+z*cy;x=t;t=x*cz-y*sz;y=x*sz+y*cz;x=t;A[i]=x+v[0]+dx;A[i+1]=y+v[1]+dy;A[i+2]=z+v[2]+dz}g.attributes.position.needsUpdate=true};
  const cc=g.attributes.color.array.slice(),acende=(nome,r,gg,b)=>{const q=P[nome],A=g.attributes.color.array,k=r+gg*2+b*4;if(!q||q.lz===k)return;q.lz=k;for(let i=q.e-20;i<q.e;i++){A[i*3]=r<0?cc[i*3]:r;A[i*3+1]=r<0?cc[i*3+1]:gg;A[i*3+2]=r<0?cc[i*3+2]:b}g.attributes.color.needsUpdate=true};
  return{g,P,move,acende}}
