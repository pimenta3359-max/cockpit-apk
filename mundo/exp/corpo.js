/* Mergulhador articulado, para qualquer região: uma malha só, com 13 juntas calculadas na placa. Cabeça para -z, barriga para baixo.
   A roupa de mergulho substitui qualquer outra: só cabeça, pescoço e mãos ficam à mostra. */
import{matSub,CAM}from"./fundo.js";
const DP=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,mi=(a,b,k)=>a+(b-a)*k,su=t=>t*t*(3-2*t);
/* juntas: 0 quadril 1 peito 2 cabeça | 3 braço 4 antebraço 5 mão (bombordo) | 6 7 8 boreste | 9 coxa 10 perna 11 pé... boreste usa o mesmo desenho: 12 coxa 13 perna 14 pé */
export const NJ=15;
const PAI=[-1,0,1,1,3,4,1,6,7,0,9,10,0,12,13];
/* posição de cada junta no corpo esticado (metros) */
const JT=[[0,0,0],[0,.01,-.20],[0,.035,-.50],[-.185,.015,-.40],[-.215,.01,-.12],[-.225,.005,.14],[.185,.015,-.40],[.215,.01,-.12],[.225,.005,.14],[-.095,-.005,.06],[-.10,0,.49],[-.10,0,.91],[.095,-.005,.06],[.10,0,.49],[.10,0,.91]];
const NE=[.17,.185,.215],NE2=[.26,.28,.31],AZ=[.12,.50,.70],PE=[.80,.585,.46],CB=[.16,.105,.07],AM=[.95,.70,.10],CZ=[.60,.63,.67],CH=[.24,.25,.27],BO=[.05,.05,.055];
function malha(C){
  const T=C.T,P=[],N=[],K=[],B=[],I=[];
  const v=(p,n,c,b)=>{P.push(p[0],p[1],p[2]);N.push(n[0],n[1],n[2]);K.push(c[0]*255,c[1]*255,c[2]*255);B.push(b[0],b[1],b[2],b[3]||0);return P.length/3-1};
  /* tubo ao longo de z: seções [x, y, z, raio x, raio y, cor, junta a, junta b, peso de b, potência] */
  const tubo=(S,n=14,mk=0,fc=null)=>{const o=P.length/3;S.forEach((s,i)=>{const a=S[Math.max(0,i-1)],b=S[Math.min(S.length-1,i+1)],dz=(b[2]-a[2])||1e-3,dr=((b[3]-a[3])+(b[4]-a[4]))/2/dz;for(let j=0;j<=n;j++){const t=j/n*DP,c=Math.cos(t),q=Math.sin(t),e=s[9]||1,X=Math.sign(c)*Math.pow(Math.abs(c),e)*s[3],Y=Math.sign(q)*Math.pow(Math.abs(q),e)*s[4];const nx=c/Math.max(.004,s[3])*s[4],ny=q/Math.max(.004,s[4])*s[3],l=Math.hypot(nx,ny,dr)||1;v([s[0]+X,s[1]+Y,s[2]],[nx/l,ny/l,-dr/l],fc?fc(s,X,Y,c,q)||s[5]:s[5],[s[6],s[7],s[8],mk])}});
    for(let i=0;i<S.length-1;i++)for(let j=0;j<n;j++){const a=o+i*(n+1)+j,b=a+1,c=a+n+1,d=c+1;I.push(a,b,d,a,d,c)}
    for(const[i,z]of[[0,-1],[S.length-1,1]]){const s=S[i],m=v([s[0],s[1],s[2]],[0,0,z],s[5],[s[6],s[7],s[8],mk]);for(let j=0;j<n;j++){const a=o+i*(n+1)+j;z<0?I.push(m,a+1,a):I.push(m,a,a+1)}}};
  /* caixa arredondada simples presa a uma junta */
  const caixa=(x,y,z,w,h,d,c,b,mk=0)=>{const F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];for(const f of F){const u=f[0]?[0,0,-f[0]]:[1*(f[2]||f[1]||1),0,0],q=f[0]?[0,1,0]:f[1]?[0,0,-1]:[0,1,0],o=[];for(const[a,e]of[[-1,-1],[1,-1],[1,1],[-1,1]])o.push(v([x+(f[0]+u[0]*a+q[0]*e)*w/2,y+(f[1]+u[1]*a+q[1]*e)*h/2,z+(f[2]+u[2]*a+q[2]*e)*d/2],f,c,[b,b,0,mk]));const cx=(u[1]*q[2]-u[2]*q[1])*f[0]+(u[2]*q[0]-u[0]*q[2])*f[1]+(u[0]*q[1]-u[1]*q[0])*f[2];cx>0?I.push(o[0],o[1],o[2],o[0],o[2],o[3]):I.push(o[0],o[2],o[1],o[0],o[3],o[2])}};
  const mang=(pts,r,c,b,mk=0,n=6)=>{const o=P.length/3;for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],d=pts[Math.min(pts.length-1,i+1)];let x=d[0]-a[0],y=d[1]-a[1],z=d[2]-a[2],l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;let ux=z,uy=0,uz=-x;l=Math.hypot(ux,uz);if(l<.05){ux=1;uz=0;l=1}ux/=l;uz/=l;const wx=y*uz-z*uy,wy=z*ux-x*uz,wz=x*uy-y*ux;for(let j=0;j<=n;j++){const t=j/n*DP,k=Math.cos(t),q=Math.sin(t),nx=ux*k+wx*q,ny=wy*q,nz=uz*k+wz*q;v([pts[i][0]+nx*r,pts[i][1]+ny*r,pts[i][2]+nz*r],[nx,ny,nz],c,[b,b,0,mk])}}for(let i=0;i<pts.length-1;i++)for(let j=0;j<n;j++){const a=o+i*(n+1)+j;I.push(a,a+1,a+n+2,a,a+n+2,a+n+1)}};
  /* tronco: neoprene com recortes azuis nos lados, cinto de lastro */
  const lado=(s,X,Y,c,q)=>Math.abs(c)>.80&&s[2]<-.02&&s[5]===NE?AZ:null;
  tubo([[0,.03,-.535,.052,.055,PE,2,1,.6],[0,.025,-.495,.058,.060,PE,1,2,.35],[0,.02,-.475,.085,.070,NE,1,1,0],[0,.015,-.44,.155,.088,NE,1,1,0,.9],[0,.012,-.39,.185,.104,NE,1,1,0,.86],[0,.012,-.31,.184,.116,NE,1,1,0,.86],[0,.010,-.22,.170,.112,NE,1,0,.25,.88],[0,.005,-.13,.152,.100,NE,0,1,.45,.9],[0,0,-.05,.146,.096,NE,0,1,.2,.9],[0,0,-.045,.156,.106,CH,0,0,0,.9],[0,0,.005,.158,.107,CH,0,0,0,.9],[0,0,.01,.150,.099,NE,0,0,0,.9],[0,-.002,.07,.168,.108,NE,0,0,0,.86],[0,-.002,.12,.160,.100,NE,0,0,0,.84],[0,0,.155,.10,.06,NE2,0,0,0]],18,0,lado);
  for(const s of[-1,1])for(let i=0;i<3;i++)caixa(s*(.075+i*.045),-.088+i*.026,-.02,.040,.035,.062,CZ,0);caixa(0,-.108,-.02,.05,.018,.055,CZ,0);
  /* cabeça: rosto, queixo, nariz, orelhas, cabelo molhado; máscara com tira */
  const rosto=(s,X,Y,c,q)=>s[2]<-.52&&q>-.12||s[2]<-.69&&q>-.80?CB:null;
  tubo([[0,.034,-.505,.058,.062,PE,2,2,0],[0,.030,-.545,.072,.082,PE,2,2,0],[0,.030,-.585,.081,.097,PE,2,2,0],[0,.032,-.63,.084,.103,PE,2,2,0],[0,.034,-.675,.080,.099,PE,2,2,0],[0,.036,-.715,.068,.084,PE,2,2,0],[0,.038,-.745,.047,.058,PE,2,2,0],[0,.040,-.760,.016,.020,PE,2,2,0]],16,0,rosto);
  for(const s of[-1,1])caixa(s*.085,.018,-.605,.012,.030,.045,PE,2);
  /* o rosto olha para baixo (−y) quando o corpo está na horizontal; a junta da cabeça levanta o olhar */
  caixa(0,-.062,-.665,.148,.030,.075,BO,2);caixa(-.036,-.079,-.667,.058,.006,.052,[.36,.66,.74],2);caixa(.036,-.079,-.667,.058,.006,.052,[.36,.66,.74],2);caixa(0,-.083,-.630,.030,.034,.030,BO,2);
  mang([[-.074,-.05,-.664],[-.090,.01,-.655],[-.080,.08,-.650],[0,.138,-.648],[.080,.08,-.650],[.090,.01,-.655],[.074,-.05,-.664]],.009,BO,2);
  /* regulador (só com cilindro: marca 1) ou snorkel (só na apneia: marca 2) */
  caixa(0,-.085,-.585,.066,.040,.050,CH,2,1);caixa(0,-.108,-.585,.040,.012,.036,AM,2,1);mang([[.03,-.085,-.585],[.15,-.05,-.56],[.18,.05,-.46]],.011,BO,2,1);
  mang([[.02,-.075,-.590],[.085,-.055,-.600],[.100,.02,-.64],[.090,.14,-.70],[.070,.27,-.72]],.0115,AM,2,2);
  /* colete e cilindro: marca 1 */
  tubo([[0,.112,-.41,.115,.030,BO,1,1,0,.8],[0,.128,-.36,.150,.042,BO,1,1,0,.8],[0,.128,-.16,.150,.045,BO,1,0,.2,.8],[0,.112,-.08,.12,.028,BO,1,0,.4,.8]],12,1);
  tubo([[0,.238,-.500,.018,.018,CZ,1,1,0],[0,.238,-.480,.050,.050,AM,1,1,0],[0,.238,-.450,.083,.083,AM,1,1,0],[0,.238,-.41,.091,.091,AM,1,1,0],[0,.238,.10,.091,.091,AM,1,1,0],[0,.238,.13,.089,.089,BO,1,1,0],[0,.238,.17,.080,.080,BO,1,1,0]],14,1);
  tubo([[0,.238,-.20,.094,.094,BO,1,1,0],[0,.238,-.15,.094,.094,BO,1,1,0]],14,1);
  caixa(0,.238,-.525,.05,.05,.05,CZ,1,1);caixa(.05,.238,-.525,.05,.028,.028,BO,1,1);
  for(const s of[-1,1])mang([[s*.10,.11,-.40],[s*.13,.03,-.475],[s*.12,-.075,-.42],[s*.10,-.115,-.31],[s*.13,-.085,-.17]],.017,BO,1,1);caixa(0,-.117,-.27,.17,.012,.028,BO,1,1);
  mang([[-.04,.23,-.52],[-.19,.10,-.47],[-.20,-.05,-.30],[-.14,-.12,-.14]],.0095,BO,1,1);caixa(-.13,-.128,-.115,.05,.022,.08,[.85,.88,.9],1,1);
  /* braços e pernas dos dois lados */
  for(const l of[-1,1]){const a=l<0?3:6,b=a+1,m=a+2,c=l<0?9:12,p=c+1,f=c+2;
    tubo([[l*.150,.015,-.445,.040,.050,NE,a,1,.7],[l*.178,.015,-.425,.058,.066,NE,a,1,.45],[l*.195,.014,-.375,.060,.063,NE,a,1,.15],[l*.202,.013,-.28,.053,.055,NE,a,a,0],[l*.210,.011,-.17,.046,.048,NE,a,b,.18],[l*.215,.010,-.12,.045,.046,NE,a,b,.5],[l*.217,.009,-.07,.046,.047,NE,b,a,.18],[l*.220,.007,.02,.040,.041,NE,b,b,0],[l*.224,.005,.095,.032,.032,AZ,b,b,0],[l*.225,.005,.112,.031,.031,AZ,b,b,0]],11);
    tubo([[l*.225,.005,.108,.024,.026,PE,b,m,.3],[l*.225,.004,.14,.026,.021,PE,m,b,.4],[l*.225,.003,.18,.042,.019,PE,m,m,0,.8],[l*.225,.002,.21,.043,.017,PE,m,m,0,.8],[l*.223,0,.27,.036,.013,PE,m,m,0,.8],[l*.222,-.003,.305,.022,.009,PE,m,m,0]],9);mang([[l*.197,0,.16],[l*.176,-.012,.20],[l*.172,-.02,.232]],.0115,PE,m,0,6);
    if(l<0)tubo([[l*.225,.006,.088,.041,.036,BO,b,b,0],[l*.225,.006,.112,.041,.036,BO,b,b,0]],10),caixa(l*.225,.045,.10,.046,.014,.046,[.3,.8,.85],b);
    tubo([[l*.085,0,.02,.072,.086,NE,c,0,.75],[l*.092,0,.08,.088,.094,NE,c,0,.45],[l*.097,0,.16,.086,.088,NE,c,0,.12],[l*.099,0,.30,.074,.076,NE,c,c,0],[l*.10,0,.42,.060,.062,NE,c,p,.15],[l*.10,-.002,.47,.057,.061,NE2,c,p,.38],[l*.10,-.002,.51,.056,.060,NE2,p,c,.38],[l*.10,.004,.57,.056,.062,NE,p,c,.12],[l*.10,.008,.65,.054,.060,NE,p,p,0],[l*.10,.004,.78,.040,.044,NE,p,p,0],[l*.10,0,.875,.034,.038,AZ,p,f,.2],[l*.10,0,.89,.034,.038,AZ,p,f,.3]],12);
    /* pé dentro da nadadeira: bota, longarinas e pala que dobra (4º valor ≥ 10 = quanto dobra) */
    tubo([[l*.10,0,.87,.036,.040,BO,f,p,.4],[l*.10,-.004,.92,.044,.050,BO,f,p,.1],[l*.10,-.004,1.0,.052,.042,BO,f,f,0,.85],[l*.10,-.002,1.08,.060,.030,BO,f,f,0,.8],[l*.10,0,1.13,.066,.020,BO,f,f,0,.8]],12);
    const Z=[1.09,1.18,1.27,1.36,1.45,1.54,1.62],Wd=[.068,.078,.088,.097,.104,.108,.100];for(const s of[1,-1]){const o=P.length/3;Z.forEach((z,i)=>{const d=10+Math.pow(i/6,1.6);for(let j=0;j<5;j++){const x=(j/4*2-1)*Wd[i],r=j===0||j===4?.011:j===2?.002:.004;v([l*.10+x,s*r,z],[0,s,0],j===0||j===4?BO:i>4?NE2:AM,[f,f,0,d])}});for(let i=0;i<6;i++)for(let j=0;j<4;j++){const a=o+i*5+j;s>0?I.push(a,a+5,a+6,a,a+6,a+1):I.push(a,a+6,a+5,a,a+1,a+6)}}}
  const g=new T.BufferGeometry,n=P.length/3;g.setAttribute("position",new T.BufferAttribute(new Float32Array(P),3));g.setAttribute("normal",new T.BufferAttribute(new Float32Array(N),3));g.setAttribute("color",new T.BufferAttribute(new Uint8Array(K.map(q=>cl(q,0,255))),3,true));g.setAttribute("aJ",new T.BufferAttribute(new Float32Array(B),4));g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(I):new Uint16Array(I),1));g.userData.tri=I.length/3;return g}
/* giro em x, depois z, depois y (R = Ry·Rz·Rx), escrito numa matriz 3x4 */
const R9=new Float32Array(9);
function giro(x,y,z){const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);R9[0]=c*e;R9[1]=-c*f*a+d*b;R9[2]=c*f*b+d*a;R9[3]=f;R9[4]=e*a;R9[5]=-e*b;R9[6]=-d*e;R9[7]=d*f*a+c*b;R9[8]=-d*f*b+c*a}
export class Corpo{
  constructor(C,H,g,m0){const T=C.T;this.J=new Float32Array(NJ*16);for(let i=0;i<NJ;i++)this.J[i*16]=this.J[i*16+5]=this.J[i*16+10]=this.J[i*16+15]=1;this.G=new Float32Array(NJ*12);this.a=new Float32Array(NJ*3);this.dob={value:new T.Vector2};this.eq={value:1};
    this.m=matSub(C,Object.assign({uJ:{value:this.J},uDob:this.dob,uEq:this.eq},H),{osso:NJ,dois:1});this.k=new T.Mesh(g,this.m);this.k.name="expMergulhador";this.k.frustumCulled=false;this.k.layers.enable(CAM);this.raiz=new T.Group;this.raiz.add(this.k);this.raiz.visible=false;this.m2=0;this.s=new Float32Array(NJ*3);this.kv=0;this.ve=0;this.mi=0;this.ar=0;this.fa=0;this.co=0}
  /* pose: t fase da pernada, v velocidade (m/s), sc cilindro, ve em pé na superfície, giro dir (rad/s), mira, dt */
  pose(o,dt){const a=this.a,k=Math.min(1,dt*3.2);this.kv+=(cl(o.v/3.1,0,1.7)-this.kv)*k;this.ve+=((o.ve?1:0)-this.ve)*Math.min(1,dt*2.4);this.mi+=((o.mira?1:0)-this.mi)*Math.min(1,dt*5);this.ar+=((o.arma?1:0)-this.ar)*Math.min(1,dt*3);this.co+=(cl(o.giro||0,-1.2,1.2)-this.co)*k;
    const V=this.kv,ve=this.ve,ap=o.sc?0:1,n=cl(V*1.5,0,1),pa=1-n;this.fa+=dt*(ap?mi(1.5,4.3,n)*(.75+.35*V):mi(1.3,5.0,n)*(.7+.4*V));const f=this.fa,s=Math.sin(f),c=Math.cos(f),L=Math.sin(o.t*1.05);
    a.fill(0);const amp=(ap?.40:.27)*(.30+.70*n);
    /* tronco acompanha a pernada e inclina na curva */
    a[1]=-this.co*.10;a[2]=s*.05*n-this.co*.28;a[0]=Math.sin(f*2)*.012*n+ve*1.18;a[3]=-Math.sin(f*2+.6)*.02*n+.05*L*pa-.04;a[5]=-s*.07*n;a[4]=-this.co*.12;
    /* cabeça levanta para olhar para a frente */
    a[6]=mi(.92+.04*L,-.10,ve);a[7]=-this.co*.35;a[8]=-s*.03*n;
    /* pernas: a coxa puxa, o joelho dobra só na volta, o tornozelo estica e a pala atrasa */
    const rep=(1-n)*(1-ve);for(const l of[-1,1]){const q=l<0?27:36,F=f+(l<0?0:Math.PI),S=Math.sin(F),Cq=Math.cos(F);let cx=S*amp-.02-.13*n,jo=(ap?.12:.18)+Math.max(0,-Cq)*(ap?.42:.62)*(.35+.65*n)+Math.max(0,S)*.10,pe=.10-Cq*(ap?.30:.36)*(.4+.6*n);
      /* parado: joelhos dobrados e nadadeiras abertas, remando de leve */
      cx=mi(cx,.10+.05*Math.sin(f+l),rep*.8);jo=mi(jo,o.sc?.78+.10*Math.sin(f*.9+l*1.2):.55,rep*.85);pe=mi(pe,-.35+.22*Math.sin(f*.9+l*1.2+1),rep*.8);
      /* em pé na água: pedalada larga */
      cx=mi(cx,-.42+Math.sin(F*.8)*.34,ve);jo=mi(jo,.62+Math.cos(F*.8)*.36,ve);pe=mi(pe,.12+Math.sin(F*.8-1.1)*.32,ve);
      a[q]=-cx;a[q+1]=l*(.03+.10*rep+.12*ve);a[q+2]=0;a[q+3]=-jo;a[q+6]=pe;}
    this.dob.value.set(mi(Math.cos(f+.55)*(ap?.42:.34)*(.3+.7*n),Math.cos(f*.8+.5)*.18,ve),mi(Math.cos(f+Math.PI+.55)*(ap?.42:.34)*(.3+.7*n),Math.cos((f+Math.PI)*.8+.5)*.18,ve));
    /* braços: cilindro = juntos à frente do peito; apneia = colados ao corpo; em pé = palmateio; mira = estendidos */
    for(const l of[-1,1]){const q=l<0?9:18,w=Math.sin(o.t*2.4+l*.4)*ve;let bx=ap?.05+.03*S0(o.t):1.12+.05*L,by=ap?l*-.03:l*-.12,bz=ap?l*.05:l*.16,cx=ap?.10:1.42+.05*L,cy=ap?0:-l*.60;
      const hx=ap?0:.12;bx=mi(bx,.42+w*.12,ve);by=mi(by,l*(.42+w*.22),ve);bz=mi(bz,l*.25,ve);cx=mi(cx,.95,ve);cy=mi(cy,l*w*.35,ve);
      const d=l>0,M=(d?Math.max(this.mi,this.ar):this.mi)*(1-ve*.7);if(M>0){bx=mi(bx,d?2.62:2.42,M);by=mi(by,d?-.16:.34,M);bz=mi(bz,0,M);cx=mi(cx,d?.42:.36,M);cy=mi(cy,d?0:.22,M)}
      a[q]=bx;a[q+1]=by;a[q+2]=bz;a[q+3]=cx;a[q+4]=cy;a[q+5]=0;a[q+6]=hx+w*.25;a[q+7]=0;a[q+8]=l*(ap?1.2:.5)*(1-ve)*.4}
    this.eq.value=o.sc?1:0;this.junta()}
  junta(){const G=this.G,J=this.J,a=this.a;for(let i=0;i<NJ;i++){giro(a[i*3],a[i*3+1],a[i*3+2]);const p=PAI[i],o=i*12,t=JT[i];if(p<0){for(let k=0;k<9;k++)G[o+k]=R9[k];G[o+9]=t[0];G[o+10]=t[1];G[o+11]=t[2]}else{const q=p*12,u=JT[p],x=t[0]-u[0],y=t[1]-u[1],z=t[2]-u[2];for(let r=0;r<3;r++){const A=G[q+r*3],B=G[q+r*3+1],D=G[q+r*3+2];G[o+r*3]=A*R9[0]+B*R9[3]+D*R9[6];G[o+r*3+1]=A*R9[1]+B*R9[4]+D*R9[7];G[o+r*3+2]=A*R9[2]+B*R9[5]+D*R9[8];G[o+9+r]=A*x+B*y+D*z+G[q+9+r]}}
      const m=i*16;for(let r=0;r<3;r++){const A=G[o+r*3],B=G[o+r*3+1],D=G[o+r*3+2];J[m+r]=A;J[m+4+r]=B;J[m+8+r]=D;J[m+12+r]=G[o+9+r]-(A*t[0]+B*t[1]+D*t[2])}}}
  /* onde está a mão de boreste, já com a posição e o giro do corpo */
  mao(o){const G=this.G,r=this.raiz;o.set(G[105],G[106]-.02,G[107]+.02).applyEuler(r.rotation).add(r.position);return o}
  dispose(){this.m.dispose()}}
const S0=t=>Math.sin(t*1.1);
export function corpos(C,H,n){const g=malha(C),L=[];for(let i=0;i<n;i++)L.push(new Corpo(C,H,g));L.tri=g.userData.tri;L.fim=()=>{g.dispose();for(const c of L)c.dispose()};return L}
void su;
