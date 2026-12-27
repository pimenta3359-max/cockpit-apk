/* Pescaria do grupo: cada um conta aos outros a espécie e o peso do que pegou. Um campo pequeno na presença; a memória dura a sessão inteira, mesmo trocando de porto. */
import{ESP}from"./especies.js";
const KE=Object.keys(ESP),r1=v=>Math.round(v*10)/10,UL=5,EU={n:0,t:0,bi:-1,bk:0,L:[]},P=new Map,ULT=[];
export const TECN=["popping","jigging","corrico","arpão"];
const bom=v=>typeof v==="number"&&isFinite(v);
const anota=(nome,k,kg,t,eu)=>{ULT.unshift({nome,n:ESP[k].n,kg,tec:TECN[t],eu:!!eu,h:Date.now()});if(ULT.length>14)ULT.length=14};
/* campos: 0 quantos,1 kg no total,2 espécie do maior,3 kg do maior | e os 5 últimos: número,espécie,kg,técnica */
export function placar(C,c){
  const z={v:0};c.placar=z;const manda=()=>{const a=[EU.n,r1(EU.t),EU.bi,EU.bk];for(const q of EU.L)a.push(...q);C.publica({xc:a})};if(EU.n)manda();
  z.pegou=(k,kg,t)=>{const i=KE.indexOf(k);if(i<0)return;kg=r1(kg);EU.n++;EU.t+=kg;if(kg>EU.bk){EU.bk=kg;EU.bi=i}EU.L.push([EU.n,i,kg,t]);if(EU.L.length>UL)EU.L.shift();anota("Você",k,kg,t,1);z.v++;manda()};
  z.rede=(L,voo,nome)=>{const vi=new Set;for(const q of L||[]){const id=String(q.peer||q.by||""),p=q.presence||{},d=p.xc;if(q.isMe||q.kind!=="viewer"||!id||voo!==undefined&&p.flt!==undefined&&p.flt!==voo)continue;vi.add(id);let o=P.get(id);const novo=!o;if(!o){o={nome:"",n:0,t:0,bi:-1,bk:0,s:""};P.set(id,o)}
      o.nome=nome(q);leGelo(o,p.xi);
      if(!Array.isArray(d)||d.length<4||d.length>4+UL*4||d.length%4||!d.every(bom))continue;const s=d.join();if(s===o.s)continue;o.s=s;o.nome=nome(q);const de=o.n;if(d[0]<0||d[0]>1e5||d[1]<0||d[1]>9e6)continue;o.n=d[0]|0;o.t=d[1];o.bi=KE[d[2]]?d[2]:-1;o.bk=Math.min(900,Math.max(0,d[3]));z.v++;
      for(let i=4;i<d.length;i+=4){const n=d[i],k=KE[d[i+1]],kg=r1(d[i+2]),t=TECN[d[i+3]]?d[i+3]:3;if(!k||!(kg>0&&kg<=900)||n<=de&&!(novo&&n>0))continue;anota(o.nome,k,kg,t);/* quem chega depois vê a lista, sem avisos atrasados */if(!novo)C.pegou(o.nome,ESP[k].n,kg,TECN[t],id)}}
    for(const k of P.keys())if(!vi.has(k)){P.delete(k);z.v++}};
  /* registro do cooler: cada um publica os seus peixes guardados (espécie e peso), os 30 mais novos, e quantos kg ao todo */
  let meu=[],sm="";z.gelo=L=>{meu=L.slice();z.v++;let t=0;const a=[c.S.sem,L.length,0];for(const q of L)t+=q[1];a[2]=r1(t);for(const q of L.slice(-30))a.push(KE.indexOf(q[0]),r1(q[1]));const s=L.length?a.join():"";if(s!==sm){sm=s;C.publica({xi:s?a:null})}};
  const leGelo=(o,d)=>{const s=Array.isArray(d)?d.join():"";if(s===o.sg)return;o.sg=s;o.gelo=null;z.v++;if(!Array.isArray(d)||d.length<5||d.length>63||!(d.length%2)||!d.every(bom)||d[0]!==c.S.sem||d[1]<1||d[1]>60||d[2]<0||d[2]>1500)return;const L=[];for(let i=3;i<d.length;i+=2)if(KE[d[i]]&&d[i+1]>0&&d[i+1]<=900)L.push([KE[d[i]],r1(d[i+1])]);o.gelo={n:d[1]|0,t:d[2],L}};
  z.cooler=()=>{const S=[],R=(nome,n,t,L)=>{S.push({nome,n,t:r1(t)});return L.slice().reverse().map(q=>({n:ESP[q[0]].n,kg:q[1],nome}))};let t=0;for(const q of meu)t+=q[1];const L=meu.length?R("Você",meu.length,t,meu):[];for(const o of P.values())if(o.gelo)L.push(...R(o.nome,o.gelo.n,o.gelo.t,o.gelo.L));return{L,S}};
  const li=(nome,o)=>({nome,n:o.n,t:r1(o.t),maior:o.bi>=0?ESP[KE[o.bi]].n:"",kg:o.bk});
  z.lista=()=>({gente:[li("Você",EU),...[...P.values()].filter(o=>o.n>0).map(o=>li(o.nome,o))].sort((a,b)=>b.t-a.t),ult:ULT});
  z.total=()=>{let n=EU.n;for(const o of P.values())n+=o.n;return n};
  c.nomeEsp=k=>ESP[k]?ESP[k].n:"";z.dispose=()=>{if(sm)C.publica({xi:null});c.placar=null};return z}
