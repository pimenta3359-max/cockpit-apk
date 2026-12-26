import{POIS}from"./ArcticCaveConfig.js";
/* pontos de descoberta: chegar perto ou manter a lanterna em cima por mais de 0,6 s */
export class CavePOIs{
  constructor(alvo){this.L=POIS.map(p=>({p,x:p.alvo[0],y:p.alvo[1],z:p.alvo[2],luz:0,ok:0}));if(alvo){const b=this.L[1];b.x=alvo[0];b.y=alvo[1];b.z=alvo[2]}this.n=0;this.at=null}
  get(id){for(const q of this.L)if(q.p.id===id)return q;return null}
  update(dt,x,z,H,emit){this.at=null;for(const q of this.L){const d=Math.hypot(x-q.x,z-q.z),l=H.dist<30&&Math.hypot(H.point.x-q.x,H.point.y-q.y,H.point.z-q.z)<1.9&&d<14;q.luz=l?q.luz+dt:0;if(d<q.p.r||l)this.at=q;if(!q.ok&&(d<q.p.r||q.luz>.6)){q.ok=1;this.n++;emit("cave:poiDiscovered",{id:q.p.id,title:q.p.t,description:q.p.d,n:this.n,total:this.L.length})}}}}
