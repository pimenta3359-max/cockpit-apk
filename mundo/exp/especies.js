/* Vida marinha: a tabela do roteiro (catalogo.js, 72 espécies) mais o jeito de cada bicho no jogo. O sorteio é igual para todos: depende só do lugar, da casa de 48 m e da janela de tempo. */
import{PEIXES,ISCAS,BICHOS}from"./catalogo.js";
/* f: forma (0 torpedo 1 xaréu 2 tubarão 3 martelo 4 raia 5 tartaruga 6 mola 7 recife 8 bico 9 enguia 10 golfinho 11 lula 12 leão 13 lagosta 14 marisco 15 pedra 16 cavalo 17 réptil)
   [f, tamanho m, nado m/s, raio de fuga m, cor, grupo mínimo, grupo máximo, extras: y altura relativa, L foge de lado, D foge para o fundo, R mora no recife, C mora no chão, T toma peixe do cabo] */
const J={
F01:[1,1.15,1.7,5,[.62,.66,.68],1,4,{L:1}],F02:[1,.62,1.6,5,[.36,.62,.80],2,6,{L:1}],F03:[1,.58,1.3,4.5,[.66,.72,.74],9,18,{L:1}],F04:[1,.7,1.2,4.5,[.92,.80,.34],2,6,{L:1}],F05:[1,.8,2,5.5,[.70,.78,.78],2,6,{y:.72}],F06:[0,.75,2.2,5,[.42,.70,.82],6,14,{y:.9}],
F07:[0,1.3,1.9,7,[.62,.70,.80],1,4,{D:1}],F08:[0,1.25,2.6,7,[.44,.52,.66],3,8,{y:1.15}],F09:[0,1.4,2.2,7,[.40,.46,.58],2,5,{y:1.25}],F10:[0,.55,2.6,6,[.40,.48,.68],9,18,{y:1.1}],F11:[0,.55,2.3,6,[.42,.52,.66],7,14,{y:1.05}],F12:[0,1.05,2.1,6,[.62,.76,.82],2,5,{y:.85}],
F13:[0,1.5,3,7.5,[.45,.62,.86],1,3,{y:.78}],F14:[1,1,2.4,6,[.46,.82,.34],2,6,{y:.72,L:1}],F15:[0,1.2,.5,3.5,[.72,.76,.76],1,5,{y:.72}],F16:[9,.95,1.2,4.5,[.60,.76,.76],2,5,{y:1.1}],F17:[8,2.3,3,9,[.26,.36,.62],1,2,{y:1.25}],F18:[8,3.3,2.8,10,[.20,.32,.60],1,1,{}],F19:[8,3.1,2.8,10,[.26,.30,.38],1,1,{}],
F20:[0,1.15,1,4.5,[.42,.36,.30],1,3,{y:1.05}],F21:[1,1.05,1.7,5.5,[.66,.62,.48],2,6,{y:.72,D:1}],F22:[1,.8,1.3,8.5,[.50,.62,.58],1,3,{y:.72}],F23:[1,.85,1.2,7,[.62,.46,.44],2,5,{y:.75,D:1}],F24:[7,.62,.9,4.5,[.66,.28,.24],2,7,{R:1}],F25:[7,.55,.8,4.5,[.66,.36,.24],1,4,{R:1}],F26:[7,.62,.7,4.5,[.90,.42,.36],2,5,{R:1}],
F27:[0,.75,1.1,7,[.92,.32,.30],3,8,{D:1}],F28:[7,.62,.6,3.5,[.86,.34,.20],1,2,{R:1,y:.85}],F29:[7,.42,.5,3,[.88,.28,.16],1,2,{R:1}],F30:[7,1.9,.4,3,[.48,.44,.34],1,1,{R:1,y:1.05}],F31:[7,.55,.8,4.5,[.72,.74,.56],3,8,{R:1}],F32:[7,.5,.6,3,[.86,.78,.44],5,12,{R:1}],F33:[7,.6,.7,2.2,[.52,.56,.34],1,2,{R:1,y:1.2}],
F34:[7,.85,.8,4.5,[.62,.62,.50],1,3,{R:1,y:.8}],F35:[0,.85,1.9,6.5,[.72,.80,.82],4,10,{}],F36:[9,1.1,.6,4.5,[.84,.88,.92],3,9,{}],
B01:[0,.32,1.5,2.2,[.28,.56,.92],14,28,{Q:.22}],B02:[1,.24,1.4,2.4,[.66,.76,.80],16,30,{Q:.2,y:.8}],B03:[0,.28,2.6,5,[.36,.50,.80],4,9,{Q:.08}],B04:[0,.16,1.5,2,[.74,.82,.84],22,40,{Q:.26}],B05:[11,.38,.8,3,[.86,.72,.66],3,8,{Q:.06}],B06:[11,.55,.4,2.2,[.74,.56,.40],1,2,{}],
B07:[13,.45,.05,1.4,[.34,.56,.50],1,2,{C:1}],B08:[13,.3,.08,1.6,[.36,.42,.30],1,2,{C:1,y:.7}],B09:[13,.22,.1,1.4,[.56,.50,.42],2,5,{C:1}],B10:[14,.95,0,0,[.62,.62,.58],1,2,{C:1}],
M01:[6,2.3,.4,3,[.70,.72,.72],1,2,{}],M02:[7,1.5,.7,2.6,[.28,.60,.58],1,2,{}],M03:[7,1.15,.8,2.6,[.40,.62,.52],5,11,{}],M04:[3,2.7,1.2,10,[.56,.58,.56],4,11,{}],M05:[2,3,1.5,9,[.44,.48,.60],1,2,{y:.9}],M06:[2,1.5,1.2,4,[.60,.60,.58],1,3,{T:1}],M07:[2,1.7,1.3,3.5,[.58,.60,.62],2,5,{T:1}],
M08:[15,1.5,.02,1.2,[.62,.52,.38],1,1,{C:1,y:.5}],M09:[2,.75,.15,1.6,[.66,.52,.38],1,1,{C:1,y:.85}],M10:[2,8.5,.9,1.5,[.42,.50,.56],1,1,{y:1.15}],M11:[4,3.6,1.1,3,[.42,.46,.52],1,5,{}],M12:[4,1.5,1,4,[.46,.44,.52],1,4,{}],M13:[5,1,.5,2,[.62,.60,.42],1,2,{}],M14:[10,13,2,0,[.30,.36,.42],1,1,{}],M15:[10,2.1,3.6,3,[.56,.62,.68],5,10,{}],
M16:[10,2.6,.6,3.5,[.62,.58,.52],1,2,{y:1.2}],M17:[17,3.4,.6,1,[.42,.44,.32],1,1,{}],M18:[17,2.3,.5,1.5,[.40,.38,.32],1,1,{}],M19:[9,1.1,.5,1.6,[.78,.82,.90],1,3,{}],M20:[9,1.9,.03,0,[.54,.42,.28],1,1,{C:1,y:1.8}],M21:[15,.32,0,0,[.50,.36,.30],1,1,{C:1}],M22:[12,.34,.15,0,[.88,.34,.26],1,3,{C:1,h:.7}],
M23:[15,.24,0,0,[.86,.30,.52],1,1,{C:1,y:1.5}],M24:[11,.34,.1,1.4,[.80,.62,.30],1,1,{C:1}],M25:[7,.13,.15,1,[.20,.52,.92],1,3,{C:1,h:.25}],M26:[16,.13,0,0,[.92,.50,.52],1,2,{C:1,h:.35}]};
/* perigosos: aviso ao chegar perto e ferroada ao encostar */
const PER={M17:"Predador letal: afaste-se já.",M19:"Veneno neurotóxico: não encoste.",M21:"Veneno extremo nos espinhos: não toque no fundo.",M22:"Espinhos venenosos: mantenha distância.",M24:"Anéis-azuis: letal ao toque.",M12:null};
export const ESP={};
for(const[T,pr]of[[PEIXES,0],[ISCAS,1],[BICHOS,1]])for(const k in T){const d=T[k],j=J[k],x=j[7],med=d.kg?d.kg[0]:0;ESP[k]={k,n:d.n,ci:d.ci,f:j[0],t:j[1],v:j[2],fu:j[3],c:j[4],p:[Math.max(1,d.p[0]),d.p[1]],kg:med,tr:d.kg?d.kg[1]:0,pr:pr||d.ps||0,forca:d.st?d.st*.14:1,xp:d.xp||60,preco:d.pr||0,aco:d.aco||0,
  ra:d.kg?d.xp>=600?4:d.xp>=300?3:2:pr&&d.xp?d.xp>=1200?5:d.xp>=600?4:3:1,cu:k==="F01"||k==="F15"||k==="M07"?.45:d.kg?.25:.12,fino:x.y||1,lado:x.L||0,fundo:x.D||0,recife:x.R||0,chao:x.C||0,h:x.h||0,ladrao:x.T||0,cota:x.Q||0,perigo:PER[k]||"",hora:d.h||""}}
/* liberados a pedido do dono do jogo: peixe-vela, marlim-azul e as raias podem ser pescados, pesados e guardados */
export const LIVRES=["F17","F18"],RAIAS={M11:{p:[0,120],kg:[220,600],st:9,ve:6,isca:"Corrico, jig"},M12:{p:[2,60],kg:[14,110],st:6,ve:6,isca:"Jig"}};
/* na vara, todo peixe pode morder; os protegidos continuam pr=1: ficha, foto e de volta ao mar. Fora da lista só o que não cabe num anzol: mamíferos, tartarugas, répteis, tubarão-baleia e os minúsculos */
export const MORDE={M01:[300,800,5,2,"Corrico"],M02:[35,120,8,6,"Jig"],M03:[18,46,7,6,"Jig"],M04:[70,150,9,8,"Corrico, jig"],M05:[60,140,9,9,"Corrico, jig"],M06:[18,45,7,7,"Popper, jig"],M07:[22,60,8,8,"Popper, jig, corrico"],M08:[18,45,5,4,"Jig"],M09:[1.5,4,3,3,"Jig"],M20:[9,28,6,4,"Jig"],M21:[.8,2.2,2,2,"Jig"],M22:[.5,1.2,2,3,"Jig"],M23:[.3,.8,2,2,"Jig"],B01:[.3,.9,2,5,"Jig"],B02:[.2,.6,2,5,"Jig"]};
const EX={};for(const k in MORDE){const m=MORDE[k],b=BICHOS[k]||ISCAS[k];EX[k]={p:b.p,kg:[m[0],m[1]],st:m[2],ve:m[3],isca:m[4]};Object.assign(ESP[k],{kg:m[0],tr:m[1],forca:m[2]*.14})}
export const EXTRA=Object.assign(EX,RAIAS);
for(const k of LIVRES)ESP[k].pr=0;for(const k in RAIAS){const d=RAIAS[k];Object.assign(ESP[k],{pr:0,kg:d.kg[0],tr:d.kg[1],forca:d.st*.14})}
ESP.REC={k:"REC",n:"Peixinhos de recife",ci:"",f:7,t:.17,p:[1.5,24],v:.7,fu:1.8,kg:0,tr:0,ra:1,pr:1,cu:0,c:[1,.55,.22],recife:1,rec:1,cota:.3,fino:1,forca:1,xp:20,preco:0,hora:"",perigo:""};
/* coleção de fotos: só o que um mergulhador consegue encontrar */
export const NOMES=Object.keys(ESP).filter(k=>ESP[k].p[0]<42);
const TOD=Object.keys(ESP),IDS=["id_banda_sea","id_alor","id_bali_penida","id_bali_liberty_wreck","id_komodo","id_raja_ampat"],MIST={B01:1,B02:.55,B03:.35,B04:.5,B05:.5,B06:.45};
export const ZONA={},MEGA={},VARA={};
IDS.forEach((id,i)=>{const L=[];for(const k in PEIXES)if(PEIXES[k].z[i])L.push({k,e:ESP[k],i:TOD.indexOf(k),c:PEIXES[k].z[i]*.045,a:J[k][5],b:J[k][6]});for(const k in MIST)L.push({k,e:ESP[k],i:TOD.indexOf(k),c:ISCAS[k].z[i]/100*MIST[k],a:J[k][5],b:J[k][6]});L.push({k:"REC",e:ESP.REC,i:TOD.length-1,c:.9,a:18,b:36});ZONA[id]=L;
  const G=[];for(const k in BICHOS)if(BICHOS[k].z[i])G.push({k,e:ESP[k],i:TOD.indexOf(k),c:BICHOS[k].z[i]/100,a:J[k][5],b:J[k][6]});for(const k of["B07","B08","B09","B10"])if(ISCAS[k].z[i])G.push({k,e:ESP[k],i:TOD.indexOf(k),c:ISCAS[k].z[i]/100,a:J[k][5],b:J[k][6]});MEGA[id]=G;
  VARA[id]=L.filter(z=>PEIXES[z.k]);for(const k in EXTRA){const c=(BICHOS[k]||ISCAS[k]).z[i];if(c)VARA[id].push({k,e:ESP[k],i:TOD.indexOf(k),c:c*(RAIAS[k]?.0038:.0015),a:1,b:1})}});
/* três faixas de profundidade, com vagas próprias em cada casa: nenhuma fica vazia */
export const FAIXA=[[1,12],[12,26],[24,45]],VAGAS=[2,2,2],NV=6,CASA=48,JANELA=90;
export const az=(a,b,c,d)=>{let n=Math.imul(a,374761393)+Math.imul(b,668265263)+Math.imul(c,1274126177)+Math.imul(d,974634777)|0;n=Math.imul(n^n>>>13,1274126177);n^=n>>>16;n=Math.imul(n,1540483477);return((n^n>>>15)>>>0)/4294967296};
/* Mod_Horário e Mod_Corrente do roteiro */
const hora=(e,dia)=>{const h=e.hora;if(!h)return 1;const no=dia<.15,cr=dia>=.12&&dia<.72;if(/Noite|noite/.test(h)&&no||/Crep|crep|Amanhecer/.test(h)&&cr||/Dia|Manh/.test(h)&&dia>.6)return 1.45;return .75};
export function chance(z,kt,dia){let c=z.c*(z.hm===undefined||z.hd!==(dia*10|0)?(z.hd=dia*10|0,z.hm=hora(z.e,dia)):z.hm);const k=z.k;if(kt>=1.5&&(k==="F01"||k==="F07"||k==="F08"||k==="F12"||k==="F13"))c*=1.35;return c}
/* lua (0 nova, .5 cheia) e meses de pico, para a megafauna */
export const lua=ms=>{const d=(ms/864e5-10962.76)/29.530588;return d-Math.floor(d)};
const MES={M01:{id_alor:[9,10,11,12],id_bali_penida:[7,8,9,10]},M11:{id_komodo:[9,10,11,12,1,2,3,4,5]}};
/* quem veio nesta saída (janela de 8 minutos)? A chance é a da tabela 4, com lua e estação */
export const SAIDA=480;
export function veio(S,z,w){let c=z.c;const id=S.zona[0],ms=w*SAIDA*1e3;if((z.k==="M01"||z.k==="M05")&&(id==="id_alor"||id==="id_bali_penida")){const l=lua(ms)*29.53,f=l<14.77?l:l-14.77;if(f<=3)c*=2.5}const m=MES[z.k]&&MES[z.k][id];if(m)c*=m.includes(new Date(ms).getUTCMonth()+1)?1.35:.6;return az(S.sem,w&2147483647,z.i,71)<Math.min(.95,c)}
/* o que mora na vaga v desta casa nesta janela? Preenche o (sem criar nada). A espécie sai da tabela do lugar, com o peso da chance dela
   e só entre as que vivem nessa faixa; a profundidade respeita a espécie, a faixa e o fundo (1,5 m acima dele). */
export function sorteia(S,M,q,ci,cj,v,t,dia,o){const b=v%3,j=Math.floor((t+v*29)/JANELA)&65535,s=S.sem+v*97,F=FAIXA[b],x=(ci+.12+.76*az(ci,cj,j,s+1))*CASA,y=(cj+.12+.76*az(ci,cj,j,s+2))*CASA;
  if(M.costa(x,y)>-6)return false;const f=M.fundo(x,y)-1.5;if(f<F[0]+(b?1:.4))return false;let w=0;for(const z of q){const p=z.e.p;z.w=Math.min(p[1],F[1],f)-Math.max(p[0],F[0])>(b?1:.3)?chance(z,S.corr.kt,dia)*(z.k==="REC"?b?.45:1.3:z.k==="B01"&&b&&v>2?2.4:1):0;w+=z.w}
  if(!w||az(ci,cj,j,s)>Math.min(.94,.6+w*.10))return false;let k=az(ci,cj,j,s+6)*w,z=null;for(const e of q)if(e.w){z=e;if((k-=e.w)<0)break}
  const p=z.e.p,mi=Math.max(p[0],F[0]),mx=Math.min(p[1],F[1],f),r=az(ci,cj,j,s+3);o.x=x;o.z=y;o.y=-(z.e.recife&&f-mx<4?mx-Math.min(2.4,(mx-mi)*.4)*r:mi+(mx-mi)*(.08+.84*r));o.n=z.a+Math.floor(az(ci,cj,j,s+4)*(z.b-z.a+1));o.ang=az(ci,cj,j,s+5)*6.283;o.id=(j*7919+ci*131+cj*17)*NV+v;o.z0=z;o.rota=0;return true}
/* megafauna e bichos de fundo: aparecem na casa de 40 m de quem mergulha; os que nadam cruzam a casa três vezes por saída, pelo mesmo relógio para todos */
const CM=40;
export function passagem(S,M,z,t,x,y,Z,o){const w=Math.floor(t/SAIDA);if(!veio(S,z,w))return false;const ci=Math.floor(x/CM),cj=Math.floor(Z/CM),h=n=>az(ci*7+z.i,cj*13+z.i,w&2147483647,S.sem+n),e=z.e,cx=(ci+.5)*CM,cz=(cj+.5)*CM;o.z0=z;o.n=z.a+Math.floor(h(4)*(z.b-z.a+1));o.ang=h(5)*6.283;
  if(e.chao){const a=h(1)*6.283,r=3+h(2)*13;o.x=cx+Math.sin(a)*r;o.z=cz+Math.cos(a)*r;const f=M.fundo(o.x,o.z);if(f<e.p[0]||f>e.p[1]||M.costa(o.x,o.z)>-3)return false;o.y=-f;o.rota=0;o.id=-(1e6+((w&4095)*64+z.i)*1024+(ci&31)*32+(cj&31));return true}
  const u=t%SAIDA,k=Math.floor(u/160),va=Math.max(.7,e.v),L=k*160+h(10+k)*55,s=(u-L)*va,H=e.t>10?90:46;if(s<0||s>H*2)return false;const f=M.fundo(cx,cz)-1.5-e.t*.2,lo=Math.max(e.p[0],1.2+e.t*.12),hi=Math.min(e.p[1],f,44);if(hi<=lo||e.t>10&&f<18)return false;
  const a=h(20+k)*6.283,of=e.t>10?34:(h(30+k)-.5)*16;o.dx=Math.sin(a);o.dz=Math.cos(a);o.px0=cx+o.dz*of-o.dx*H;o.pz0=cz-o.dx*of-o.dz*H;o.rt=t-s/va;o.rv=va;o.rL=H*2;o.rota=1;o.y=-Math.max(lo,Math.min(hi,Math.round(-y/10)*10+(h(40+k)-.5)*6));o.x=o.px0+o.dx*s;o.z=o.pz0+o.dz*s;o.id=-(5e8+((w&4095)*64+z.i)*4096+k*1024+(ci&31)*32+(cj&31));return true}
/* para a sonda: até 8 grupos sob o casco, [profundidade, tamanho] */
export function sobCasco(S,M,x,z,t,dia,L){let n=0;const o=sobCasco.o||(sobCasco.o={}),q=ZONA[S.zona[0]],a=Math.floor(x/CASA),b=Math.floor(z/CASA);for(let v=0;v<NV;v++)for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){if(n>7)return n;if(sorteia(S,M,q,i,j,v,t,dia,o)&&Math.hypot(o.x-x,o.z-z)<24){L[n*2]=-o.y;L[n*2+1]=o.z0.e.t*Math.min(8,o.n);n++}}return n}
/* peso sorteado: quase sempre perto da média; de vez em quando um troféu */
export const peso=(e,r1,r2)=>r2>.93?e.kg+(e.tr-e.kg)*(.35+.65*r1):e.kg*(.55+.85*r1);
/* álbum e recordes do jogador, um só para foto, arpão e vara */
export function album(c){if(c.album)return c.album;let m;try{m=JSON.parse(localStorage.getItem("ex139f")||"{}")}catch(e){m={}}return c.album={mem:m&&typeof m==="object"?m:{},guarda(){try{localStorage.setItem("ex139f",JSON.stringify(this.mem))}catch(e){}}}}
