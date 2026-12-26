/* Catálogo e sorteio da vida marinha. O sorteio é igual para todos: depende só do lugar, da casa de 48 m e da janela de 45 s. */
/* f: forma (0 torpedo 1 xaréu 2 tubarão 3 martelo 4 manta 5 tartaruga 6 mola 7 recife) t: tamanho m, v: nado m/s, fu: raio de fuga m, kg, ra: raridade 1-5, pr: protegido, cu: curiosidade */
export const ESP={
  dogtooth_tuna:{n:"Atum-dente-de-cão",f:0,t:1.3,p:[14,45],v:1.9,fu:7,kg:38,ra:4,cu:.35,c:[.62,.70,.80],forca:1.5,fundo:1},
  giant_trevally:{n:"Xaréu-gigante (GT)",f:1,t:1.15,p:[4,30],v:1.7,fu:5,kg:30,ra:3,cu:.5,c:[.62,.66,.68],forca:1.25,lado:1},
  wahoo:{n:"Wahoo",f:0,t:1.5,p:[3,22],v:3.0,fu:7.5,kg:19,ra:4,cu:.15,c:[.45,.62,.86],forca:1.15,fino:.78},
  spanish_mackerel:{n:"Cavala-espanhola",f:0,t:1.0,p:[3,18],v:2.1,fu:6,kg:8,ra:2,cu:.3,c:[.62,.76,.82],forca:.8,fino:.85},
  great_barracuda:{n:"Barracuda",f:0,t:1.2,p:[4,26],v:.5,fu:3.5,kg:10,ra:2,cu:.4,c:[.72,.76,.76],forca:.85,fino:.72},
  green_jobfish:{n:"Green jobfish",f:1,t:.8,p:[10,32],v:1.3,fu:8.5,kg:6,ra:3,cu:.3,c:[.50,.62,.58],forca:.75,fino:.72},
  red_snapper:{n:"Pargo-vermelho",f:1,t:.65,p:[6,28],v:.8,fu:4.5,kg:5,ra:2,cu:.1,c:[.86,.36,.28],forca:.7,recife:1},
  reef_manta:{n:"Raia-manta",f:4,t:3.6,p:[3,22],v:1.1,fu:3,ra:4,pr:1,cu:.2,c:[.42,.46,.52]},
  mola_mola:{n:"Peixe-lua (mola-mola)",f:6,t:2.3,p:[18,42],v:.4,fu:3,ra:5,pr:1,cu:0,c:[.70,.72,.72]},
  hammerhead:{n:"Tubarão-martelo",f:3,t:2.7,p:[22,45],v:1.2,fu:10,ra:5,pr:1,cu:.1,c:[.56,.58,.56]},
  reef_shark:{n:"Tubarão de recife",f:2,t:1.7,p:[5,38],v:1.2,fu:4,ra:3,pr:1,cu:.25,c:[.60,.62,.62],ladrao:1},
  bumphead_napoleon:{n:"Bumphead e napoleão",f:7,t:1.15,p:[3,25],v:.6,fu:2.6,ra:4,pr:1,cu:.3,c:[.34,.60,.56]},
  sea_turtle:{n:"Tartaruga marinha",f:5,t:1.0,p:[2,18],v:.5,fu:2,ra:3,pr:1,cu:.1,c:[.62,.60,.42]},
  coral_boids:{n:"Cardume de recife",f:7,t:.17,p:[1.5,24],v:.7,fu:1.8,ra:1,pr:1,cu:0,c:[1,.55,.22],recife:1}};
export const NOMES=Object.keys(ESP);
const Z=(...a)=>a.map(q=>({k:q[0],e:ESP[q[0]],i:NOMES.indexOf(q[0]),c:q[1],a:q[2],b:q[3]}));
export const ZONA={
  id_banda_sea:Z(["dogtooth_tuna",.72,2,5],["giant_trevally",.65,1,4],["wahoo",.45,1,3],["green_jobfish",.5,1,3],["reef_shark",.55,1,3],["hammerhead",.22,3,7],["coral_boids",.9,15,30]),
  id_alor:Z(["giant_trevally",.78,2,6],["dogtooth_tuna",.58,1,3],["spanish_mackerel",.62,2,5],["red_snapper",.75,3,8],["great_barracuda",.48,6,16],["reef_shark",.45,1,3],["sea_turtle",.4,1,2],["coral_boids",.95,20,40]),
  id_bali_penida:Z(["giant_trevally",.65,1,4],["wahoo",.52,1,2],["spanish_mackerel",.58,2,5],["reef_manta",.55,1,4],["mola_mola",.24,1,2],["sea_turtle",.5,1,2],["coral_boids",.9,18,35]),
  id_bali_liberty_wreck:Z(["great_barracuda",.85,1,2],["bumphead_napoleon",.7,6,12],["giant_trevally",.6,2,5],["red_snapper",.8,4,8],["sea_turtle",.55,1,2],["coral_boids",1,25,50]),
  id_komodo:Z(["reef_manta",.88,2,6],["reef_shark",.75,2,5],["giant_trevally",.72,3,8],["great_barracuda",.6,10,24],["sea_turtle",.78,1,3],["bumphead_napoleon",.5,1,3],["coral_boids",1,30,50]),
  id_raja_ampat:Z(["coral_boids",1,35,50],["reef_manta",.7,1,4],["bumphead_napoleon",.76,1,4],["sea_turtle",.82,1,3],["reef_shark",.55,1,3],["giant_trevally",.58,2,5],["red_snapper",.8,4,10])};
export const CASA=48,JANELA=45;
export const az=(a,b,c,d)=>{let n=Math.imul(a,374761393)+Math.imul(b,668265263)+Math.imul(c,1274126177)+Math.imul(d,974634777)|0;n=Math.imul(n^n>>>13,1274126177);n^=n>>>16;n=Math.imul(n,1540483477);return((n^n>>>15)>>>0)/4294967296};
/* corrente e hora mudam a chance */
export function chance(z,kt,dia){let c=z.c;const k=z.k;if(kt>=1.5&&(k==="dogtooth_tuna"||k==="giant_trevally"||k==="reef_manta"||k==="reef_shark"))c*=1.35;if(dia>.12&&dia<.72&&(k==="dogtooth_tuna"||k==="giant_trevally"||k==="bumphead_napoleon"))c*=1.45;if(dia>.93&&k==="reef_manta")c*=1.25;return Math.min(1,c)}
/* há grupo desta espécie nesta casa e nesta janela? preenche o (sem criar nada) */
export function sorteia(S,M,z,ci,cj,t,dia,o){const j=Math.floor((t+z.i*13)/JANELA)&65535,s=S.sem+z.i*97,h=az(ci,cj,j,s);if(h>chance(z,S.corr.kt,dia)*(z.k==="coral_boids"?.62:.42))return false;
  const x=(ci+.18+.64*az(ci,cj,j,s+1))*CASA,y=(cj+.18+.64*az(ci,cj,j,s+2))*CASA,f=M.fundo(x,y),p=z.e.p;if(M.costa(x,y)>-6||f<p[0]+1.2)return false;
  const mx=Math.min(p[1],f-1.1);o.x=x;o.z=y;o.y=-(z.e.recife||z.k==="great_barracuda"&&f<20?mx-Math.min(2.4,(mx-p[0])*.4)*az(ci,cj,j,s+3):p[0]+(mx-p[0])*(.12+.8*az(ci,cj,j,s+3)));o.n=z.a+Math.floor(az(ci,cj,j,s+4)*(z.b-z.a+1));o.ang=az(ci,cj,j,s+5)*6.283;o.id=j*7919+ci*131+cj*17+z.i;o.z0=z;return true}
/* para a sonda: até 6 grupos sob o casco, [profundidade, tamanho] */
export function sobCasco(S,M,x,z,t,dia,L){let n=0;const o=sobCasco.o||(sobCasco.o={}),q=ZONA[S.zona[0]],a=Math.floor(x/CASA),b=Math.floor(z/CASA);for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)for(const e of q){if(n>5)return n;if(sorteia(S,M,e,i,j,t,dia,o)&&Math.hypot(o.x-x,o.z-z)<26){L[n*2]=-o.y;L[n*2+1]=e.e.t*Math.min(8,o.n);n++}}return n}
