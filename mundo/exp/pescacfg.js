/* Pesca com vara: os três conjuntos, a força de cada peixe e os suportes na popa do iate. A lista de espécies sai de catalogo.js; aqui só se escolhe quem morde o quê. */
import{PEIXES}from"./catalogo.js";
import{ESP,VARA,EXTRA,chance,peso}from"./especies.js";
/* max = freio máximo (kg); lin = linha no carretel (m); comp = vara (m); zr = onde fica o carretel; lado = carretel embaixo (-1) ou em cima (1); rec = recolhimento (m/s) */
export const TEC=[
  {k:"POPPING",n:"Popping",isca:"popper",linha:"PE8 · molinete 14000",max:18,lin:300,comp:2.35,zr:.56,lado:-1,rec:1.75,aco:0,re:/popp|stick|colher/i},
  {k:"VERTICAL_JIGGING",n:"Jigging vertical",isca:"jig de 200 g",linha:"PE6 · carretilha",max:15,lin:350,comp:1.75,zr:.50,lado:1,rec:1.5,aco:0,re:/jig/i},
  {k:"TROLLING",n:"Corrico",isca:"lula de corrico",linha:"PE10 · carretilha 50W",max:24,lin:450,comp:1.75,zr:.52,lado:1,rec:1.45,aco:1,re:/corrico|plug|penas/i}];
/* quatro varas a bordo: índice do conjunto de cada uma */
export const VARAS=[0,1,2,2];
export const EST=["IDLE_STOWED","AIMING_CAST","CAST_IN_FLIGHT","WORKING_LURE","TROLLING_IN_HOLDER","STRIKE_HOOKSET","FIGHTING_FISH","LANDING_TRANSOM","LINE_BROKEN_OR_LOST"];
/* lugares no barco: suporte vertical ao lado do cooler e um porta-varas em cada canto da popa */
export const RACK=[-1.18,-1.40,-1.62,-1.84].map(x=>[x,1.62,8.95]),PORTA=[[-3.62,1.40,9.02],[3.62,1.40,9.02]],PDIR=[[-.40,.66,.64],[.40,.66,.64]];
export const SALTA={F05:1,F12:1,F13:1,F14:1,F15:1,F16:1,F17:1,F18:1,F19:1},FUNDEIA={F01:1,F07:1,F21:1,F24:1,F25:1,F26:1,F28:1,F30:1,F33:1},DESCENDER={F21:1,F23:1,F27:1};
/* quanto puxa descansado (kg), a que velocidade corre (m/s) e quanto aguenta (s) */
/* os gigantes liberados cansam mais depressa do que o peso sugere: briga longa, mas possível com o equipamento de bordo */
const gig=k=>k==="F17"||k==="F18"||k==="F19"||!!EXTRA[k],pe=(e,kg)=>gig(e.k)&&kg>30?30*Math.pow(kg/30,.22):kg;
export const forca=(e,kg)=>1.25*Math.pow(pe(e,kg),.78)*(.55+.45*e.forca),corre=e=>2.2+((PEIXES[e.k]||EXTRA[e.k]||{ve:6}).ve)*.62,folego=(e,kg)=>7*Math.pow(pe(e,kg),.72)*(.6+.4*e.forca);
/* tamanho dos que valem a viagem: a vara de alto-mar pega os maiores do cardume */
const FX={F01:[12,48],F02:[3,14],F12:[6,28],F13:[10,35],F15:[5,24],F24:[4,14],F17:[18,55],F18:[70,260],F19:[70,240],M11:[120,340],M12:[10,70]};for(const k in ESP)if(/dente-de-c/i.test(ESP[k].n))FX[k]=[15,65];
export const pesoV=(e,a,b)=>{const f=FX[e.k];return Math.round(10*(f?f[0]+(f[1]-f[0])*Math.pow(a,2.1)*(.75+.25*b):Math.max(.6,peso(e,a,b))))/10};
export const compr=(e,kg)=>Math.round(e.t*100*Math.cbrt(kg/(e.kg||kg)));
/* quem pode morder: espécie do lugar, na isca certa, na profundidade da isca, com hora e corrente do roteiro. Devolve a soma e deixa o peso em z.w9 */
export function mordem(S,t,prof,fundo,dia,aco){let s=0;for(const z of VARA[S.zona[0]]){const d=PEIXES[z.k]||EXTRA[z.k];z.w9=0;if(!d||!TEC[t].re.test(d.isca))continue;const[a,b]=d.p;let p=0;if(t===0)p=a<=16&&fundo>Math.min(2.2,a*.5+.6)?1:0;else if(t===1)p=prof>a-3&&prof<b+3?1:0;else p=a<=60&&fundo>8?a<=16?1:.45:0;if(!p)continue;z.w9=chance(z,S.corr.kt,dia)*p*(aco&&!d.aco?.62:1)*(z.k==="F17"||z.k==="F18"?2.4:d.ps?.7:1);s+=z.w9}return s}
export function sorteiaZ(S,s,r){let k=r*s;for(const z of VARA[S.zona[0]])if(z.w9){if((k-=z.w9)<=0)return z}for(const z of VARA[S.zona[0]])if(z.w9)return z;return null}
export{ESP};
/* parte fixa, desenhada junto com o iate: base do suporte e os dois porta-varas inclinados */
export function suportes(o){const I=[.80,.82,.85],P=[.12,.13,.15];o.alm("c",(RACK[0][0]+RACK[3][0])/2,1.55,8.95,.92,.07,.15,.02,[.93,.935,.92]);for(const y of[1.90,2.16])o.cx3("c",(RACK[0][0]+RACK[3][0])/2,y,8.95,.90,.035,.05,P,{sombra:0});for(const x of[RACK[0][0]+.12,RACK[3][0]-.12])o.cil("c",x,1.55,8.95,.018,.018,.66,6,I);for(const r of RACK){o.cil("c",r[0],1.60,8.95,.034,.034,.14,9,P,{tampa:0});for(const y of[1.89,2.15])o.tor("c",r[0],y,8.95,[[.030,0],[.036,.0],[.036,.05],[.030,.05]],9,P)}
  PORTA.forEach((p,i)=>{const d=PDIR[i];o.tub("c",[[p[0]-d[0]*.02,p[1]-d[1]*.02,p[2]-d[2]*.02],[p[0]+d[0]*.30,p[1]+d[1]*.30,p[2]+d[2]*.30]],.037,9,I);o.cil("c",p[0],p[1]-.02,p[2],.075,.075,.03,10,I)})}
