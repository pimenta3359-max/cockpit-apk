/* Hangar pequeno do helicóptero: 20 x 19 m, porta aberta para o heliponto (-z). Uma malha só, cor por vértice. Metros. */
import{Obra,cor}from"../../mundo/wf/kit.js";
export const HG={L:20,P:19,A:6.6};
export function hangar(T){
  const o=new Obra,S=o.k("a"),L=10,P=9.5,A=HG.A,C=A+1.7,ch=cor(0xe4e7ea),dn=cor(0xc9cdd1),az=cor(0x16233a),ou=cor(0xc9a86a),pi=cor(0x9ba1a6),te=cor(0x5a626b),am=cor(0xd9ab25),lz=[2.4,2.35,2.2],V=(...p)=>p;
  const f2=(a,b,c,d,x,y)=>{o.q("a",a,b,c,d,x);o.q("a",d,c,b,a,y||x)};
  /* piso com faixas e marca de centro */
  o.q("a",V(-L,.06,P),V(L,.06,P),V(L,.06,-P),V(-L,.06,-P),pi);for(const s of[-1,1])o.cx3("a",s*(L-1.2),.062,0,.14,.01,17.4,am,{sem:"",sombra:0});o.cx3("a",0,.062,-.5,.12,.01,15,am,{sem:"",sombra:0});
  /* paredes por fora e por dentro, com saia azul e fio dourado */
  for(const s of[-1,1]){const x=s*L,xi=s*(L-.28),q=(X,y0,y1,c,d)=>{const a=V(X,y0,P),b=V(X,y0,-P),e=V(X,y1,-P),f=V(X,y1,P);if(d*s>0)o.q("a",a,b,e,f,c);else o.q("a",b,a,f,e,c)};q(x,0,1.5,az,1);q(x+s*.01,1.5,1.62,ou,1);q(x,1.62,A,ch,1);q(xi,0,A,dn,-1);
    for(let k=-4;k<=4;k++)o.cx3("a",s*(L-.38),0,k*2.2,.2,A,.16,te,{sem:"",sombra:0});
    /* moldura da frente e folhas da porta recolhidas */
    o.cx3("a",s*(L-.75),0,-P+.12,1.5,A-.7,.3,ch,{sem:"",sombra:0});o.cx3("a",s*(L-.75),0,-P-.05,1.5,1.5,.06,az,{sem:"",sombra:0});for(const k of[0,1])o.cx3("a",s*(L-.9-k*.25),.05,-P+.45+k*.16,1.5,A-.9,.09,dn,{sem:"",sombra:0})}
  o.q("a",V(L,0,P),V(-L,0,P),V(-L,A,P),V(L,A,P),ch);o.q("a",V(-L,0,P-.28),V(L,0,P-.28),V(L,A,P-.28),V(-L,A,P-.28),dn);o.cx3("a",0,A-.95,-P+.12,20,.95,.34,ch,{sem:"",sombra:0});
  for(const z of[P,-P])for(const d of[0,1]){const k=z-Math.sign(z)*d*.28,a=V(-L,A,k),b=V(L,A,k),c=V(0,C,k);if((z>0)!==!d)o.q("a",a,b,c,c,ch);else o.q("a",b,a,c,c,ch)}
  /* telhado de duas águas com beiral e treliças */
  for(const s of[-1,1]){const a=V(s*(L+.5),A-.09,P+.5),b=V(s*(L+.5),A-.09,-P-.5),c=V(0,C+.06,-P-.5),d=V(0,C+.06,P+.5);if(s>0){o.q("a",a,b,c,d,te);o.q("a",d.map((v,i)=>i===1?v-.1:v),c.map((v,i)=>i===1?v-.1:v),b.map((v,i)=>i===1?v-.1:v),a.map((v,i)=>i===1?v-.1:v),dn)}else{o.q("a",b,a,d,c,te);o.q("a",c.map((v,i)=>i===1?v-.1:v),d.map((v,i)=>i===1?v-.1:v),a.map((v,i)=>i===1?v-.1:v),b.map((v,i)=>i===1?v-.1:v),dn)}}
  for(let k=-2;k<=2;k++){const z=k*4;o.tub("a",[[-L+.3,A-.1,z],[0,A-.1,z],[L-.3,A-.1,z]],.07,4,te);for(const s of[-1,1])o.tub("a",[[s*5,A-.1,z],[s*2.5,A+1.1,z],[0,A-.1,z]],.045,4,te)}
  for(const x of[-5,5])for(const z of[-6,-2,2,6])o.cx3("a",x,A-.28,z,.34,.08,2.4,lz,{sem:"",sombra:0});
  /* bancada, armário de ferramentas, carrinho de tração, extintores, bateria de solo */
  o.cx3("a",-5.4,.06,P-.85,5,.9,.75,cor(0x3a4048));o.cx3("a",-5.4,.96,P-.85,5.1,.06,.85,cor(0xb58a55));for(let k=0;k<5;k++)o.cx3("a",-7.3+k*.95,1.02,P-.8,.3,.16+.05*(k%3),.3,[cor(0xb03a2e),cor(0x2e5fb0),ou][k%3],{sem:""});
  o.cx3("a",.2,.06,P-.75,1.5,1.5,.6,cor(0xb0271f));for(let k=0;k<5;k++)o.cx3("a",.2,.24+k*.26,P-1.07,1.3,.02,.03,cor(0xd8dade),{sem:"",sombra:0});
  o.cx3("a",7.6,.3,P-2,1.5,.55,2.2,am);o.cx3("a",7.6,.85,P-1.4,1.3,.5,.7,cor(0x24282d));for(const x of[-.7,.7])for(const z of[-.7,.7])o.cx3("a",7.6+x,.06,P-2+z,.2,.5,.5,cor(0x101113),{sem:""});
  o.cx3("a",7.9,.2,3.2,1,.9,1.4,ch);o.cx3("a",7.38,.7,3.2,.03,.25,.7,cor(0x15181b),{sem:""});for(const z of[-5,0])o.cil("a",-L+.55,.06,z,.1,.1,.6,8,cor(0xc02a20));
  o.cx3("a",-L+.32,2.2,3,.05,1.6,2.8,az,{sem:"",sombra:0});o.cx3("a",-L+.36,2.35,3,.03,1.3,2.5,cor(0xdfe4e8),{sem:"",sombra:0});
  return S;
}
export function placa(T){const k=document.createElement("canvas");k.width=512;k.height=64;const x=k.getContext("2d");x.fillStyle="#16233a";x.fillRect(0,0,512,64);x.fillStyle="#c9a86a";x.fillRect(0,58,512,3);x.fillStyle="#fff";x.font="700 34px system-ui,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText("H  ·  HELICÓPTEROS",256,31);const t=new T.CanvasTexture(k);t.anisotropy=4;return t}
