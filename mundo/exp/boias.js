/* Boias que flutuam com as ondas: duas de canal na saída do porto e uma amarela em cada ponto de mergulho. */
import{Obra,liso,junta,inst,poe}from"./base.js";
export function boias(C,M,L,J,bx,bz,ps){
  const T=C.T,p=[],e=Math.sin(ps),c=Math.cos(ps);for(const s of[-1,1])for(const d of[90,210]){const x=bx+e*d+c*s*34,z=bz-c*d+e*s*34;if(M.costa(x,z)<-8&&M.fundo(x,z)>1.8)p.push([x,z,s<0?1:0])}
  for(const m of J.mergulho)if(M.costa(m[0],m[1])<-6)p.push([m[0]+9,m[1],2]);
  const o=new Obra;o.tor("c",0,-.5,0,[[.35,0],[.75,.3],[.8,.7],[.5,.85]],9,[1,1,1]);for(const a of[0,1.571,3.142,4.712])o.tub("c",[[Math.cos(a)*.45,.35,Math.sin(a)*.45],[Math.cos(a)*.12,2.1,Math.sin(a)*.12]],.035,4,[1,1,1]);o.cil("c",0,2.1,0,.18,.12,.34,7,[1,1,.85]);
  const g=junta(C,o,[.5,.75]),m=liso(C,L),k=inst(C,g,m,Math.max(1,p.length),"expBoias"),q=[[.12,.62,.28],[.85,.13,.12],[.98,.74,.06]],cr=new T.Color;p.forEach((b,i)=>k.setColorAt(i,cr.setRGB(...q[b[2]])));if(k.instanceColor)k.instanceColor.needsUpdate=true;k.count=p.length;k.frustumCulled=false;const A=k.instanceMatrix.array;
  return{malha:k,p,anda(){for(let i=0;i<p.length;i++){const b=p[i];poe(A,i,b[0],M.onda(b[0],b[1],M.forca(b[0],b[1])),b[1],i,1,1,1)}k.instanceMatrix.needsUpdate=true},dispose(){g.dispose();m.dispose();if(k.dispose)k.dispose()}}}
