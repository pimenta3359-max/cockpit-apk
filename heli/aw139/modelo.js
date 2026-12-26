/* AW139: montagem. Junta casca, portas, rotores e trem no grupo de fora, e cabine, comandos e telas no grupo de dentro.
   Nomes dos nós seguem o contrato do projeto. Só mexe em visible, posição e rotação: nenhum programa novo depois de compilar */
const PN=(T,m,g,mat,n,p)=>{const x=new T.Mesh(g,mat);x.name=n;if(p)x.position.set(p[0],p[1],p[2]);m[n]=x;return x};
const seg=(v,a,b)=>{const t=(v-a)/(b-a);return t<=0?0:t>=1?1:t*t*(3-2*t)};
/* rotores (cubo, pás e disco), iguais por fora e pelo teto de vidro */
export function fora(T,X,o={}){
  const g=new T.Group,m={},P=X.externo(T,!!o.leve),tx=X.pintura(T,!!o.peq);g.name="AW139";
  const A=new T.MeshLambertMaterial({map:tx}),B=new T.MeshLambertMaterial({vertexColors:true}),dm=X.disco(T,5,6.9),dc=X.disco(T,4,1.35),
    D=new T.MeshBasicMaterial({map:dm.t,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:0}),E=new T.MeshBasicMaterial({map:dc.t,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:0});
  g.add(PN(T,m,P.corpo,A,"CORPO"));
  for(const k in P){const p=P[k];if(!p||!p.g)continue;g.add(PN(T,m,p.g,/DOOR/.test(k)?A:B,k,p.pos))}
  m.ROTOR_TAIL_HUB.rotation.z=-Math.PI/2;
  const d=PN(T,m,dm.q,D,"ROTOR_MAIN_DISC",P.ROTOR_MAIN_BLADES.pos);d.renderOrder=6;const q=PN(T,m,dc.q,E,"ROTOR_TAIL_DISC",P.ROTOR_TAIL_HUB.pos);q.rotation.z=-Math.PI/2;q.renderOrder=6;g.add(d,q);
  const z={};for(const k in m)z[k]={p:m[k].position.clone(),r:m[k].rotation.clone()};
  let tri=0;for(const k in m)tri+=m[k].geometry.index?m[k].geometry.index.count/3:0;
  return{g,m,z,mats:[A,B,D,E],tex:[tx,dm.t,dc.t],P,disco:dm,tri,ang:0,anc:0};
}
/* e: {nr, dt, gp, dc, vr, vl, dir, cic:[lon,lat]} */
export function move(o,e){
  const m=o.m,z=o.z,nr=e.nr;o.ang=(o.ang+nr*31.1*e.dt)%6.283185;o.anc=(o.anc+nr*155*e.dt)%6.283185;
  const gira=nr>.35,op=Math.min(1,Math.max(0,(nr-.3)/.35));
  if(m.ROTOR_MAIN_HUB)m.ROTOR_MAIN_HUB.rotation.y=o.ang;
  const b=m.ROTOR_MAIN_BLADES,d=m.ROTOR_MAIN_DISC;b.visible=!gira;b.rotation.set((e.b||0)*.05,o.ang,0);d.visible=gira;o.mats[2].opacity=op;
  if(gira)d.rotation.set(-(e.a||0),(o.ang*.13)%6.283185,-(e.b||0));
  const h=m.ROTOR_TAIL_HUB,q=m.ROTOR_TAIL_DISC;h.rotation.set(0,0,-Math.PI/2);h.rotateY(o.anc);h.visible=!gira;q.visible=gira;o.mats[3].opacity=op;if(gira){q.rotation.set(0,0,-Math.PI/2);q.rotateY(o.anc*.07)}
  /* trem: a perna do nariz recolhe para trás, as principais para dentro das asinhas */
  const u=1-e.gp,n=m.GEAR_NOSE,sv=seg(u,0,1);n.visible=u<.985;n.rotation.set(sv*1.75,-(e.dir||0)*(1-sv),0);n.position.y=z.GEAR_NOSE.p.y+sv*.12;
  for(const l of["R","L"]){const k=m["GEAR_MAIN_"+l],s=l==="R"?1:-1;k.visible=u<.985;k.rotation.set(-sv*1.62,0,0);k.position.y=z["GEAR_MAIN_"+l].p.y+sv*.22;k.position.x=z["GEAR_MAIN_"+l].p.x-s*sv*.06}
  for(const l of["R","L"]){const s=l==="R"?1:-1,v=m["DOOR_VIP_"+l],k=l==="R"?e.vr:e.vl,a=seg(k,0,.16),b=seg(k,.1,1);v.position.set(s*.12*a,0,1.55*b);m["DOOR_COCKPIT_"+l].rotation.y=-s*1.1*seg(l==="R"?e.dr:e.dl,0,1)}
  if(m.BAGAGEIRO){m.BAGAGEIRO.visible=e.br>.01||e.bl>.01;for(const l of["R","L"]){const k=m["DOOR_BAG_"+l],a=o.P["DOOR_BAG_"+l].eixo,h=Math.sin((l==="R"?.92:-.92)*seg(l==="R"?e.br:e.bl,0,1));k.quaternion.set(a[0]*h,a[1]*h,a[2]*h,Math.sqrt(1-h*h))}}
}
/* cabine de comando, painéis, sala VIP, comandos e telas: 6 a 8 desenhos */
export function dentro(T,N,o={}){
  const g=new T.Group,m={},I=N.interno(T,!!o.leve),K=N.comandos(T),S=N.telas(T),tx=N.desenho(T,o.esc||2);g.name="AW139_CABINE";
  const M=()=>new T.MeshBasicMaterial({map:tx,vertexColors:true,toneMapped:false}),a=M(),b=M(),c=M(),t=new T.MeshBasicMaterial({map:o.tela,vertexColors:true,toneMapped:false}),v=new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
  g.add(PN(T,m,I.cok,a,"COCKPIT"),PN(T,m,I.paineis,b,"PAINEIS"),PN(T,m,I.vip,c,"CABINE_VIP"),PN(T,m,K.g,b,"COMANDOS"),PN(T,m,S.g,t,"TELAS"));
  const j=PN(T,m,N.vidros(T,0),v,"VIDRO_FRENTE"),k=PN(T,m,N.vidros(T,1),v,"VIDRO_VIP");j.renderOrder=k.renderOrder=5;g.add(j,k);
  let tri=0;for(const x in m)tri+=m[x].geometry.index.count/3;
  return{g,m,K,S,mats:[a,b,c,t,v],tex:[tx],assentos:I.assentos,tri};
}
export function solta(o){if(!o)return;if(o.g.parent)o.g.parent.remove(o.g);for(const k in o.m)o.m[k].geometry.dispose();for(const x of o.mats)x.dispose();for(const x of o.tex)x.dispose()}
