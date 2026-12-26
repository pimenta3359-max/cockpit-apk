/* A sala do bar como o acampamento espera: { L luzes, A ambiente, P pessoas }. */
import{arquitetura}from"./IceBarArchitectureBuilder.js";
import{moveis,fachada}from"./IceBarPropsAndArt.js";
import{IceBarManager}from"./WolfsFangIceBarManager.js";
import{BAKED_LED_EMITTERS,AMB,FL}from"./WolfsFangBarConfig.js";
export{fachada};
export async function sala(o,pausa){o.sala=null;o.raio=0;await arquitetura(o,pausa);await moveis(o,pausa);
  return{L:BAKED_LED_EMITTERS,A:AMB,P:[{papel:"bar",pf:{x:"m",k:1,h:3,hc:1,u:0},at:[.1,-7.75],y:FL,ry:Math.PI,mode:"barista",x:"shaker"},{papel:"gar",pf:{x:"f",k:0,h:4,hc:4,u:0},at:[2.3,-5.2],y:FL,mode:"walk",v:.7,pause:4,x:"tray",path:[[2.35,-5.9],[2.2,-4.7],[.7,-4.1],[-1.3,-4.3]],look:{3:[-3,-3.6],0:[3.7,-5.6]}}]}}
export async function liga(C,G,gente,M,pausa){const b=new IceBarManager(C,G,gente);await b.porta(M,pausa);return b}
