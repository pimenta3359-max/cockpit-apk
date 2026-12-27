/* Cartucho da Indonésia: junta os dados de cada porto e monta a cena de fora da água (vila, mar, iate). */
import{SITIOS}from"./sitios.js";
import{Mar,agua}from"../oceano.js";
import{luzes}from"../base.js";
import{vila}from"./vila.js";
import{iate,fisica}from"../iate.js";
import{Telas}from"../telas.js";
import{boias}from"../boias.js";
import{bordo}from"../bordo.js";
import{mergulho}from"../mergulho.js";
/* câmera na vila: posição e para onde olha (só no plano); olhando muito para baixo não corta ninguém */
const V4=[0,0,0,0],V2=[0,0],PV=q=>{const m=q.cv,l=m?Math.hypot(m[8],m[10]):0,V=l>.6?V4:V2;V[0]=q.cx;V[1]=q.cz;if(l>.6){V[2]=-m[8]/l;V[3]=-m[10]/l}return V};
async function perto(C,S,pausa){
  const[J,b]=await Promise.all([C.json("./mundo/exp/indo/"+S.k+".json"),C.bin("./mundo/exp/indo/"+S.k+".bin")]);await pausa(1);
  const T=C.T,M=new Mar(new Int8Array(b),J.g,S.bioma,S.corr,S.sem),L=luzes(C),raiz=new T.Group;raiz.name="expPerto";M.tempo(0);
  const W=agua(C,M);raiz.add(W.malha);await pausa(1);const V=await vila(C,S,J,M,L,pausa);raiz.add(V.raiz);await pausa(1);
  const I=iate(C,L);await pausa(1);raiz.add(I.raiz);const[rx,rz,q,LP]=J.pier,a=q*Math.PI/180,ux=Math.sin(a),uz=-Math.cos(a),bx=rx+ux*(LP+7.5),bz=rz+uz*(LP+7.5),li=s=>{let q=0;for(let d=30;d<700;d+=30)q-=Math.min(0,Math.max(-120,M.costa(bx+Math.sin(a+s)*d,bz-Math.cos(a+s)*d)));return q},ps=a+(li(Math.PI/2)>=li(-Math.PI/2)?1:-1)*Math.PI/2,F=fisica(M,bx,bz,ps);F.dp=1;F.dpsi=ps;
  const G=M.carta(C.leve?384:512,11000);while(!G.next().done)await pausa();
  const BO=boias(C,M,L,J,bx,bz,ps);raiz.add(BO.malha);const Q=new Telas(C,I,M,S,J);Q.bo=BO.p;Q.porto(bx,bz);
  const mix=(a,b,k)=>a+(b-a)*k,E=[0,0];let ant=0;
  const cena={C,S,J,M,L,raiz,vila:V,mar:W,iate:I,F,telas:Q,cam:[0,0,0],eu:[0,0],berco:[bx,bz,ps],
    quadro(q){const dt=Math.min(.1,Math.max(0,q.t-ant));ant=q.t;cena.cam[0]=q.cx;cena.cam[1]=q.cy;cena.cam[2]=q.cz;M.tempo(q.t%86400);if(E[0]!==q.vento[0]||Math.abs(E[1]-q.vento[1])>.5){E[0]=q.vento[0];E[1]=q.vento[1];M.vento(E[0],Math.max(5,E[1]))}
      const d=Math.max(0,Math.min(1,q.dia)),n=1-d;L.uAmb.value.setRGB(mix(.085,.56,d),mix(.10,.60,d),mix(.15,.66,d));L.uSol.value.setRGB(.62*d+.03,.58*d+.035,.50*d+.05);L.uDir.value.copy(q.sol);if(L.uDir.value.y<.12){L.uDir.value.y=.12;L.uDir.value.normalize()}L.uN.value=n>.35?Math.min(1,(n-.35)*2.4):0;L.uT.value=q.t%3600;
      const a=(E[0]+180)*Math.PI/180,k=Math.min(1.6,.12+E[1]/14);L.uVe.value.set(Math.sin(a)*k,-Math.cos(a)*k);
      const dc=Math.hypot(q.cx-J.g[0],q.cz-J.g[1]),sub=cena.sub&&cena.sub();W.malha.visible=(dc<9e3||cena.preso)&&q.cy<1500;if(W.malha.visible)W.segue(q.cx,q.cz);
      V.raiz.visible=dc<14e3&&!sub;if(V.raiz.visible)V.anda(q.t,dt,q.eu||[q.cx,q.cz],dc<620,-a+Math.PI);if(V.raiz.visible&&V.povo)V.povo(q.t,dt,q.eu||[q.cx,q.cz],dc<620,PV(q));if(!sub||dc<4e3)BO.anda(q);cena.bordoQ(q,dt,dc)},
    dispose(){if(cena.bordoFim)cena.bordoFim();W.dispose();BO.dispose();V.dispose();I.dispose();if(raiz.parent)raiz.parent.remove(raiz)}};
  bordo(cena);return cena}
const fundo=(C,cena,pausa)=>mergulho(C,cena,pausa);
export const cartucho={id:"indonesia",lugares:SITIOS,perto,fundo};
