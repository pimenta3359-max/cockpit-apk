/* Ice Bar: planta em metros no eixo da cabana (x para a direita, z para a porta da rua), luzes assadas, obras e textos. */
export const FL=-.85,K={STAND:1.68,CROUCH:1.02,ASSIST:1.75,CEILING:1.78,FRIO:30,VAPOR:12};
/* cúpulas de gelo: centro, raios, altura, chão */
export const SALAS=[{id:1,x:0,z:4.55,rx:2.05,rz:2.0,h:2.55,y:0},{id:2,x:0,z:-5.6,rx:4.5,rz:4.0,h:3.3,y:FL},{id:4,x:-12.4,z:-6.9,rx:4.7,rz:3.2,h:3.0,y:FL}];
/* túneis: pontos [x,z,chão], meia largura, altura */
export const TUNEIS=[{id:1,p:[[0,7,0],[0,6.2,0],[0,5.2,0]],w:.72,h:1.62},{id:1,p:[[0,3.3,0],[.42,2.2,0],[.55,1.2,-.5],[.25,.1,FL],[0,-1.2,FL],[0,-2.6,FL]],w:.80,h:2.02},{id:3,p:[[-3.6,-6.0,FL],[-5.2,-6.5,FL],[-7,-6.2,FL],[-8.6,-6.6,FL]],w:.80,h:2.02},{id:5,p:[[-12.4,-4.6,FL],[-12.4,-3.9,FL],[-12.4,-3.2,FL]],w:.72,h:1.64}];
/* corredor de lona e domo da boutique */
export const LONA={x:-12.4,z0:-3.55,z1:-.55,w:.84,h:2.1},DOMO={x:-12.4,z:2.55,r:3.3};
export const PORTA={x:-12.4,z:-3.62},SAIDA={z:6.05};
export const DEGRAUS=[[.45,1.95,0],[.52,1.62,-.17],[.55,1.30,-.34],[.52,.98,-.51],[.45,.66,-.68]];
export const ZONA={0:["Porta","neve"],1:["Vestíbulo do Cristal","neve"],2:["Salão do Ice Bar","gelo"],3:["Túnel escavado","neve"],4:["Galeria de Gelo","gelo"],5:["Domo da Boutique","madeira"]};
/* LED: posição, cor, raio, intensidade, alcance */
const L=(x,y,z,c,r,i,m=6)=>({p:[x,FL+y,z],c,r,i,m,s:0});
export const BAKED_LED_EMITTERS=[
  L(-1.45,1.9,4.75,[.72,.93,1],1.3,.70),L(-.35,1.5,3.5,[.80,.95,1],.9,.55,4),L(.45,1.5,5.4,[1,.90,.74],.8,.45,3),L(.9,2.9,5.3,[.95,.98,1],1.7,.5),L(1.05,1.05,.9,[1,.93,.82],.8,.6,3),
  L(0,1.5,-8.55,[1,.60,.22],1.25,1.05,5),L(-1.6,1.4,-8.35,[1,.58,.2],.9,.6,4),L(1.6,1.4,-8.35,[1,.58,.2],.9,.6,4),L(0,.35,-6.3,[.25,.75,1],1.1,.45,4),
  L(3.75,1.55,-5.5,[.62,.18,1],1.35,1.15,5),L(-3.5,.7,-3.7,[.55,.22,1],1.0,.65,4),L(2.6,.7,-2.9,[.50,.24,1],.9,.55,4),L(0,3.0,-5.6,[.62,.86,1],3,.32,7),
  L(-6.2,1.7,-6.35,[.45,.55,1],1.1,.45,4),
  L(-15.2,.35,-6.9,[.10,.85,1],.8,1.0,3),L(-16.5,1.1,-6.9,[.05,.85,1],1.3,1.1,3.2),L(-12.4,1.0,-9.15,[1,.45,.62],1.45,1.15,5),L(-9.75,1.05,-7.95,[1,.40,.24],.8,1.0,3.2),L(-14.7,1.05,-8.2,[1,.72,.38],.8,1.0,2.4),L(-9.6,.55,-4.95,[.08,.78,1],1.05,.95,4),L(-12.4,2.8,-6.9,[.72,.88,1],2.6,.32,6),
  L(-12.4,1.75,-4.75,[1,.80,.56],.9,.75,3),L(-12.4,1.9,-2.1,[1,.95,.88],1.5,.8,3.5),L(-12.4,2.7,2.5,[1,.86,.66],3.2,1.05,6),L(-13.9,1.9,3.3,[1,.82,.60],1.8,.5,4),L(-10.9,1.9,3.3,[1,.82,.60],1.8,.5,4),L(-12.4,.2,2.4,[1,.72,.34],1.1,.35,3)];
export const AMB={a:[.40,.55,.70],b:[.27,.40,.56]};
/* obras: ponto, raio de chegada, título, história */
export const OBRAS=[
  {id:"monolito",x:-1.15,z:4.0,r:1.7,t:"Monólito de Cristal",d:"Gelo limpo, de quase dois metros. As bolhas são ar antigo, preso quando a neve virou gelo."},
  {id:"trono",x:3.7,z:-5.6,r:1.7,t:"Trono de Gelo",d:"Esculpido num bloco só e forrado com pele de carneiro. Sente-se: a foto é obrigatória."},
  {id:"skua",x:-15.75,z:-6.9,r:2.7,t:"Skua Antártica",d:"A ave de rapina do sul. Já foi vista perto do Polo, a mais de mil quilômetros do mar."},
  {id:"pinguins",x:-12.4,z:-9.0,r:2.9,t:"Pinguins-imperadores de Atka Bay",d:"O macho equilibra o ovo sobre os pés por cerca de dois meses, no escuro do inverno, sem comer."},
  {id:"muonionalusta",x:-9.45,z:-8.45,r:2.3,t:"Meteorito Muonionalusta",d:"Ferro e níquel, achado no norte da Suécia. É um dos mais antigos que se conhece: cerca de 4,5 bilhões de anos."},
  {id:"pallasito",x:-15.05,z:-8.75,r:2.3,t:"Pallasito",d:"Cristais de olivina presos em ferro, da fronteira entre o núcleo e o manto de um asteroide que se partiu."},
  {id:"serra",x:-9.65,z:-5.05,r:2.4,t:"A Presa do Lobo",d:"O Ulvetanna, 2.931 m, a montanha mais alta da serra de Drygalski. O nome norueguês quer dizer dente de lobo."},
  {id:"boutique",x:-12.4,z:2.4,r:2.2,t:"Domo da Boutique",d:"Aqui dentro a temperatura sobe mais de vinte graus. Tire as luvas e fique à vontade."}];
/* falas novas do Mr. Lance: aparecem na legenda (a gravação que existe toca antes) */
export const LANCE={calmo:["O vento está em {k} nós lá fora. Dia bom para voar, e melhor ainda para ficar aqui.","Neve compactada, gelo e paciência: foi assim que cavamos este salão, colher por colher."],vento:["Escute... {k} nós lá fora. Aqui dentro você só ouve o gelo no copo.","Com {k} nós de vento, ninguém tem pressa de sair do bar."],neve:["Nevasca lá em cima. A casa está aberta até ela passar.","Com esse tempo, a rodada seguinte já está gelada."],blue:["Um Blue Magic, saindo. Azul como o fundo de uma fenda.","Blue Magic! O gelo dele tem mais idade que qualquer uísque da prateleira."]};
