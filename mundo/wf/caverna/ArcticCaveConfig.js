/* Caverna azul — medidas em metros, na origem da boca (x para dentro, para leste) */
export const K=Object.freeze({STAND:1.68,CROUCH:1.02,RADIUS:.30,CEILING:1.78,ASSIST:1.75,WAIT_FAR:7,WAIT_NEAR:4.5,DUST:70,BREATH:16,MAX_LIGHT_SHAFTS:6,ECO:[154,8.5,9]});
/* modos da lanterna de cabeça: força, cosseno de fora e de dentro do cone */
const g=a=>Math.cos(a*Math.PI/180);
export const LAMP=[{id:"WIDE",nome:"aberta",i:1.15,o:g(37),n:g(11)},{id:"SPOT",nome:"foco",i:2.5,o:g(15),n:g(4)},{id:"LOW",nome:"baixa",i:.42,o:g(46),n:g(10)}];
/* passagem baixa: o tubo afunila em volta deste x */
export const APERTO={x:131,meia:1.7,rampa:3.6,h:1.45,r:1.75};
const sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export const aperto=x=>1-sm((Math.abs(x-APERTO.x)-APERTO.meia)/APERTO.rampa);
/* onde o sol entra pelo teto: x, z, raio ao quadrado */
export const CLARABOIAS=[[35.5,9.5,70],[95,-14,130],[153,8,60]];
export const claridade=(x,z)=>{let k=0;for(const c of CLARABOIAS)k+=Math.exp(-((x-c[0])**2+(z-c[1])**2)/c[2]);return Math.min(1,k)};
/* 0 na boca, 1 no fundo escuro. Mesma conta do sombreador */
export const fundo=(x,z)=>Math.max(0,Math.min(1,(x-5)/105))*(1-.72*claridade(x,z));
/* o que há no chão */
const LG=[98,-21.5,8.2,5.2],n2=(x,z)=>Math.sin(x*.41+Math.sin(z*.37)*1.3)*.6+Math.sin(z*.83-x*.29+1.7)*.4;
export const superficie=(x,z)=>{if(x<9+1.5*n2(x,z))return"SNOW";const a=Math.hypot((x-LG[0])/LG[2],(z-LG[1])/LG[3]);if(a<1.3||Math.hypot(x-95,z+15)<3)return"MELTWATER";const n=n2(x,z);return n>.52?"BASALT_GRAVEL":n<-.56?"BLACK_ICE":"BLUE_ICE"};
export const NOME={SNOW:"Neve",BLUE_ICE:"Gelo azul",BLACK_ICE:"Gelo preto",BASALT_GRAVEL:"Cascalho",MELTWATER:"Água de degelo"};
export const PISO={SNOW:[.93,.97,1],BLUE_ICE:null,BLACK_ICE:[.10,.17,.23],BASALT_GRAVEL:[.25,.24,.24],MELTWATER:[.26,.58,.74]};
/* pontos de descoberta: alvo = o que se olha, fica = onde a guia para */
export const POIS=[
 {id:"mouth",t:"Boca da caverna",d:"O vento de fora traz neve fina, que vira cristal nas paredes da entrada.",alvo:[3,1.7,2.1],r:4.2,fica:null},
 {id:"bubbles",t:"Parede de bolhas milenares",d:"Ar antigo, preso quando a neve virou gelo.",alvo:[46,1.55,13],r:3.6,fica:[45.2,9.4]},
 {id:"moulin",t:"Claraboia glacial",d:"A água do degelo abriu este poço no teto.",alvo:[95,9,-17],r:7.5,fica:[90.5,-8.6]},
 {id:"squeeze",t:"Passagem baixa",d:"O gelo desce até 1,45 m: só agachado.",alvo:[131,1,3.5],r:4,fica:[124.8,-.9]},
 {id:"echo",t:"Coração da geleira",d:"No salão do fundo, a voz volta quase dois segundos depois.",alvo:[154,3,8.5],r:8,fica:[149.5,6.5]}];
