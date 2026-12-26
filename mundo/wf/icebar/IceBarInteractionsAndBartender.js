import{OBRAS,LANCE}from"./WolfsFangBarConfig.js";
/* Obras vistas de perto e falas do Mr. Lance conforme o tempo lá fora. */
export class IceBarInteractions{
  constructor(){this.vistas=new Set;this.perto=null;this.n=0}
  procura(x,z,yaw){let b=null,m=9;for(const o of OBRAS){const dx=o.x-x,dz=o.z-z,d=Math.hypot(dx,dz);if(d>o.r||d>=m)continue;if(o.id!=="boutique"&&d>.7&&(-Math.sin(yaw)*dx-Math.cos(yaw)*dz)/d<.35)continue;m=d;b=o}this.perto=b;return b}
  olha(o){const novo=!this.vistas.has(o.id);this.vistas.add(o.id);return novo}
  fala(tipo,w){const k=Math.round(w.kt||0),L=tipo==="blue"?LANCE.blue:w.neve?LANCE.neve:k>=20?LANCE.vento:LANCE.calmo;return L[this.n++%L.length].replace("{k}",k)}}
