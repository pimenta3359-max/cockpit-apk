/* Gerente genérico de expedições: cada região é um cartucho com o mesmo contrato
   {id, lugares:[{id,la,lo}], async perto(C,lugar,pausa) → cena 1, async fundo(C,cena,pausa) → cena 2}.
   Longe não existe nada; a menos de 10 milhas (ou pelo menu) monta em fatias; além de 15 milhas solta tudo. */
export const EST={IDLE:0,PRELOAD_S1:1,READY_S1:2,PRELOAD_S2:3,ACTIVE:4,UNLOADING:5};
const peca={};export function registerExperienceAsset(k,url){peca[k]=url}export function pecaDe(k){return peca[k]||null}
export const milhas=(a,b,c,d)=>{const x=((d-b+540)%360-180)*Math.cos((a+c)*.0087266),y=c-a;return Math.hypot(x,y)*60};
export class ExperienceManager{
  constructor(C,cartuchos){this.C=C;this.m=cartuchos;this.st=EST.IDLE;this.l=null;this.a=null;this.b=null;this.g=0;this.marcos=[];this.quer=null}
  marco(n){const r=this.C.r.info,o={n:n,t:Math.round(performance.now()),geo:r.memory.geometries,tex:r.memory.textures,prog:r.programs?r.programs.length:0,draws:r.render.calls,tri:r.render.triangles};this.marcos.push(o);if(this.C.diz)this.C.diz("["+n+"] geometrias "+o.geo+" texturas "+o.tex+" programas "+o.prog);return o}
  /* devolve uma pausa que só entrega o quadro quando a fatia de 4 ms acabou */
  fatia(){let t=performance.now();const g=this.g;return async f=>{if(this.g!==g)throw new Error("parou");if(f||performance.now()-t>4){await new Promise(r=>setTimeout(r,8));if(this.g!==g)throw new Error("parou");t=performance.now()}}}
  acha(la,lo){let b=null,d=1e9,M=null;for(const m of this.m)for(const l of m.lugares){const q=milhas(la,lo,l.la,l.lo);if(q<d){d=q;b=l;M=m}}return b?{l:b,m:M,d:d}:null}
  tick(la,lo){
    if(this.st===EST.UNLOADING)return;const q=this.acha(la,lo);
    if(this.l){const d=milhas(la,lo,this.l.la,this.l.lo);if(this.quer&&this.quer!==this.l||d>15&&!this.preso){this.solta();return}}
    if(!this.l){const l=this.quer||q&&q.d<10&&!this.fechado&&q.l;if(l&&(!this.erro||performance.now()>this.erro))this.abre(l)}
    if(this.fechado&&q&&q.d>15)this.fechado=0;if(this.quer&&this.l===this.quer)this.quer=null}
  modulo(l){return this.m.find(m=>m.lugares.includes(l))}
  async abre(l){this.l=l;this.st=EST.PRELOAD_S1;const g=this.g;this.marco("VOO_NORMAL_>15NM");try{const a=await this.modulo(l).perto(this.C,l,this.fatia());if(this.g!==g){a.dispose();return}this.a=a;await this.C.mostra(a.raiz,a.compila);if(this.g!==g)return;this.st=EST.READY_S1;this.marco("POS_STAGE1_COMPILE")}catch(e){if(this.g===g)this.falha(e)}}
  /* parte de baixo da água: só quando alguém vai mergulhar */
  async mergulha(){if(this.st===EST.ACTIVE)return this.b;if(this.p2)return this.p2;if(this.st!==EST.READY_S1)return null;this.st=EST.PRELOAD_S2;const g=this.g;return this.p2=(async()=>{try{const b=await this.modulo(this.l).fundo(this.C,this.a,this.fatia());if(this.g!==g){b.dispose();return null}this.b=b;await this.C.mostra(b.raiz,b.compila);if(this.g!==g)return null;this.st=EST.ACTIVE;this.marco("POS_STAGE2_SUBAQUATICO");return b}catch(e){if(this.g===g)this.falha(e);return null}finally{this.p2=null}})()}
  falha(e){if(String(e&&e.message)!=="parou"){this.erro=performance.now()+3e4;this.C.erro(e)}this.solta()}
  solta(fecha){if(this.st===EST.IDLE||this.st===EST.UNLOADING)return;this.st=EST.UNLOADING;this.g++;if(fecha)this.fechado=1;for(const q of[this.b,this.a])if(q)try{q.dispose()}catch(e){this.C.erro(e)}this.a=this.b=this.l=null;this.preso=0;this.p2=null;this.st=EST.IDLE;this.marco("POS_DISPOSE_>15NM")}
}
