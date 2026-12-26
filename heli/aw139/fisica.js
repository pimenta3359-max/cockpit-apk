/* AW139: física de helicóptero de 6 graus de liberdade (elemento de pá com influxo dinâmico), passo fixo de 1/60 s, sem alocações.
   Eixos do corpo: x frente, y direita, z baixo. Mundo: norte, leste, baixo (m). Escrita do zero */
import{AW139 as K}from"./config.js";
const DT=1/60,G=9.80665,OM=K.rpm*Math.PI/30,A=Math.PI*K.R*K.R,SIG=K.pas*K.corda/(Math.PI*K.R),LA=5.8,CD0=.0092,lim=(v,a,b)=>v<a?a:v>b?b:v;
const rampa=(v,a,b)=>{const t=lim((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export function criaFisica(){
  const s={
    /* mundo: posição relativa (m), altitude do centro de gravidade (m acima do mar), velocidade norte/leste/baixo */
    n:0,e:0,alt:0,vn:0,ve:0,vd:0,
    q0:1,q1:0,q2:0,q3:0,p:0,q:0,r:0,phi:0,theta:0,psi:0,
    nr:0,vi:0,a1:0,b1:0,torque:0,kw:0,T:0,fatIGE:1,etl:0,vrs:0,comb:900,massa:6400,carga:0,
    trem:1,tremCmd:1,noChao:false,carga3:new Float64Array(3),batida:0,
    ias:0,gs:0,vs:0,agl:0,rho:1.225,u:0,v:0,w:0,ax:0,ay:0,az:0,nz:1,t:0,sobra:0,
  };
  /* comandos 0..1 e -1..1; pot: potência que os motores conseguem dar (kW); vento: de onde sopra já virado em norte/leste (m/s) */
  const c={col:0,lon:0,lat:0,ped:0,freio:1,pot:0,ventoN:0,ventoE:0,ventoD:0,temp:15,solo:null,freioRotor:1};
  function quat(phi,th,psi){const a=Math.cos(phi/2),b=Math.sin(phi/2),d=Math.cos(th/2),e=Math.sin(th/2),f=Math.cos(psi/2),g=Math.sin(psi/2);
    s.q0=a*d*f+b*e*g;s.q1=b*d*f-a*e*g;s.q2=a*e*f+b*d*g;s.q3=a*d*g-b*e*f;s.phi=phi;s.theta=th;s.psi=psi}
  function passo(){
    const{q0,q1,q2,q3}=s;
    /* matriz corpo -> mundo */
    const m00=1-2*(q2*q2+q3*q3),m01=2*(q1*q2-q0*q3),m02=2*(q1*q3+q0*q2),m10=2*(q1*q2+q0*q3),m11=1-2*(q1*q1+q3*q3),m12=2*(q2*q3-q0*q1),m20=2*(q1*q3-q0*q2),m21=2*(q2*q3+q0*q1),m22=1-2*(q1*q1+q2*q2);
    const wn=s.vn-c.ventoN,we=s.ve-c.ventoE,wd=s.vd-c.ventoD,u=m00*wn+m10*we+m20*wd,v=m01*wn+m11*we+m21*wd,w=m02*wn+m12*we+m22*wd;
    const h=s.alt,rho=s.rho=1.225*Math.pow(Math.max(.3,1-2.25577e-5*h),4.2559)*288.15/(273.15+c.temp);
    const chao=c.solo?c.solo(s.n,s.e):0,agl=s.agl=h-chao-K.trem[1].z,M=s.massa=K.vazio+s.carga+s.comb;
    /* rotor principal */
    const Om=OM*s.nr,Vt=Math.max(1,Om*K.R),mu=Math.hypot(u,v)/Vt,Vh=Math.hypot(u,v);
    const th0=.035+.205*lim(c.col,0,1);
    const zr=Math.max(1,agl+K.altRotor+K.trem[1].z),ige=1-1/(1+Math.pow(zr/(K.R*.62),2.3))*(1-rampa(Vh,8,26));
    s.fatIGE=ige;
    /* anel de vórtices: descida rápida quase sem velocidade à frente */
    const vrs=s.vrs=rampa(w,3.6,7.5)*(1-rampa(Vh,5,9))*(1-rampa(w,15,22))*rampa(agl,4,14);
    const lam=(s.vi*ige-w)/Vt,ct=Math.max(-.002,SIG*LA/2*(th0*(1/3+mu*mu/2)-lam/2))*(1-.17*vrs),T=s.T=s.nr<.02?0:ct*rho*A*Vt*Vt;
    /* influxo: teoria do momento com atraso; em translação o ar novo entra pela frente (sustentação translacional) */
    const vt=Math.sqrt(Vh*Vh+Math.pow(s.vi-w,2)+.5),alvo=T/(2*rho*A*vt);s.vi+=(alvo-s.vi)*Math.min(1,DT/.11);
    s.etl=rampa(Vh,8.2,12.4)*(1-rampa(Vh,12.4,20));
    /* batimento das pás: segue o cíclico, atrasa com a rotação do corpo e é empurrado para trás pela velocidade */
    const kd=16/(7.5*Math.max(6,Om)),a1c=-.175*c.lon+(2.7*mu*th0-2*mu*Math.max(0,lam))-kd*s.q,b1c=.125*c.lat-kd*s.p+.010*mu-.02*lim(v/Vt,-.1,.1)*10;
    s.a1+=(a1c-s.a1)*Math.min(1,DT/.075);s.b1+=(b1c-s.b1)*Math.min(1,DT/.075);
    let X=-T*Math.sin(s.a1),Y=T*Math.sin(s.b1),Z=-T*Math.cos(s.a1)*Math.cos(s.b1);
    const Kh=1.55e5*s.nr*s.nr;
    let L=Y*K.altRotor+Kh*s.b1,Mm=-X*K.altRotor+Kh*s.a1,N=0;
    /* potência: induzida + perfil + arrasto da fuselagem + subida + rotor de cauda */
    const pInd=Math.abs(T)*s.vi*ige*1.15,q=.5*rho,V2=u*u+v*v+w*w,V=Math.sqrt(V2);
    const pPer=SIG*CD0/8*rho*A*Vt*Vt*Vt*(1+4.65*mu*mu)*(1+2.2*Math.pow(Math.max(0,mu-.36)*9,2));
    const pEixo=Math.max(0,pInd+pPer+T*(-w)*Math.cos(s.a1)+T*Math.sin(s.a1)*u);
    const Q=Om>1?pEixo/Om:0;
    /* rotor de cauda: empuxo contra o torque + pedal; perde trabalho para a deriva em cruzeiro */
    const der=.5*rho*u*Math.abs(u)*3.1,vy=v-s.r*K.braco,TtMax=1.02e4*(rho/1.225)*s.nr*s.nr;
    const Tt=lim(Q/K.braco*(1-rampa(u,18,75)*.62)-c.ped*TtMax*.62-vy*330*s.nr,-TtMax*.75,TtMax*1.35);
    /* o rotor gira no sentido anti-horário visto de cima: o corpo quer ir para a direita */
    N+=Q-Tt*K.braco;Y+=Tt;L+=Tt*1.55;/* empurra o corpo de lado: no pairado ele fica com o lado esquerdo um pouco baixo */
    /* deriva e estabilizador */
    const beta=Math.atan2(vy,Math.max(4,Math.abs(u))),fin=der*lim(beta,-.5,.5)*2.9;N+=fin*K.braco*.92;Y-=fin;L-=fin*.35;
    N-=Q*rampa(u,18,75)*.62;/* perfil da deriva alivia o rotor de cauda */
    const we_=w+s.q*7.2,est=.5*rho*Math.abs(u)*(we_*2.4-u*.055);Mm-=est*7.2;Z-=est;
    /* fuselagem */
    X-=q*K.areaParasita*(1+.24*s.trem)*u*Math.abs(u);Y-=q*7.5*v*Math.abs(v);Z-=q*6.2*w*Math.abs(w);
    L-=s.p*5200;Mm-=s.q*15500;N-=s.r*9000;
    const pCauda=Math.abs(Tt)*(Math.sqrt(Math.abs(Tt)/(2*rho*Math.PI*K.Rt*K.Rt))*.62*(1-rampa(u,15,55)*.55))+22e3*s.nr*s.nr*s.nr;
    const pot=pEixo+pCauda;s.kw=pot/1e3;s.torque=s.nr>.05?s.kw/K.torque100/Math.max(.3,s.nr)*100:0;
    /* rotação do rotor: o governador iguala a potência; sem potência ela cai */
    {const J=8800,falta=c.pot*1e3,alv=1,ped=pot+(alv-s.nr)*J*OM*OM*Math.max(.12,s.nr)*1.6,dá=lim(ped,0,falta),d=(dá-pot)/(J*OM*OM*Math.max(.12,s.nr));s.nr=lim(s.nr+d*DT-(c.freioRotor&&s.nr<.5?.12*DT:0),0,1.1);s.dado=dá/1e3}
    /* trem: três pernas com mola e amortecedor */
    s.trem+=lim(s.tremCmd-s.trem,-DT/K.tremS,DT/K.tremS);let toca=0;
    for(let i=0;i<3;i++){const g=K.trem[i],z=K.barriga+(g.z-K.barriga)*(s.trem>.98?1:0),x=g.x,y=g.y;
      const pn=m00*x+m01*y+m02*z,pe=m10*x+m11*y+m12*z,pd=m20*x+m21*y+m22*z,hg=c.solo?c.solo(s.n+pn,s.e+pe):0,f=hg-(h-pd);
      if(f<=0){s.carga3[i]=0;continue}
      const rx=s.q*z-s.r*y,ry=s.r*x-s.p*z,rz=s.p*y-s.q*x,vn=s.vn+m00*rx+m01*ry+m02*rz,ve=s.ve+m10*rx+m11*ry+m12*rz,vd=s.vd+m20*rx+m21*ry+m22*rz;
      if(!s.noChao&&!toca&&vd>s.batida)s.batida=vd;toca++;
      const Fz=Math.max(0,g.k*Math.min(f,.55)+(f>.42?6e5*(f-.42):0)+g.c*vd);s.carga3[i]=Fz;
      /* atrito: ao longo da roda (solta ou com freio) e de lado */
      const ch=Math.cos(s.psi),sh=Math.sin(s.psi),vf=vn*ch+ve*sh,vl=-vn*sh+ve*ch,at=s.trem>.98?(g.freio?.022+.55*c.freio:.022):.6,Ff=-Fz*at*lim(vf*3.5,-1,1),Fl=-Fz*(i===0&&s.trem>.98&&c.freio<.5?.05:.72)*lim(vl*3.5,-1,1);
      const Fn=Ff*ch-Fl*sh,Fe=Ff*sh+Fl*ch,Fx=m00*Fn+m10*Fe-m20*Fz,Fy=m01*Fn+m11*Fe-m21*Fz,Fzb=m02*Fn+m12*Fe-m22*Fz;
      X+=Fx;Y+=Fy;Z+=Fzb;L+=y*Fzb-z*Fy;Mm+=z*Fx-x*Fzb;N+=x*Fy-y*Fx}
    s.noChao=toca>0;
    /* apoiado nas rodas a máquina não tomba em curva: segura a inclinação na medida do peso que está no chão */
    if(toca){const pe=Math.min(1,(s.carga3[0]+s.carga3[1]+s.carga3[2])/(M*G));L-=(lim(s.phi,-.5,.5)*3e5+s.p*5e4)*pe}
    /* integração */
    const fn=m00*X+m01*Y+m02*Z,fe=m10*X+m11*Y+m12*Z,fd=m20*X+m21*Y+m22*Z;
    s.ax=X/M;s.ay=Y/M;s.nz=-Z/M/G;s.vn+=fn/M*DT;s.ve+=fe/M*DT;s.vd+=(fd/M+G)*DT;
    s.n+=s.vn*DT;s.e+=s.ve*DT;s.alt-=s.vd*DT;
    s.p+=(L+(K.Iy-K.Iz)*s.q*s.r)/K.Ix*DT;s.q+=(Mm+(K.Iz-K.Ix)*s.p*s.r)/K.Iy*DT;s.r+=(N+(K.Ix-K.Iy)*s.p*s.q)/K.Iz*DT;
    const h2=DT/2,p=s.p,qq=s.q,r=s.r,a=q0-(q1*p+q2*qq+q3*r)*h2,b=q1+(q0*p+q2*r-q3*qq)*h2,d=q2+(q0*qq+q3*p-q1*r)*h2,e=q3+(q0*r+q1*qq-q2*p)*h2,l=1/Math.sqrt(a*a+b*b+d*d+e*e);
    s.q0=a*l;s.q1=b*l;s.q2=d*l;s.q3=e*l;
    s.phi=Math.atan2(2*(s.q0*s.q1+s.q2*s.q3),1-2*(s.q1*s.q1+s.q2*s.q2));s.theta=Math.asin(lim(2*(s.q0*s.q2-s.q3*s.q1),-1,1));s.psi=Math.atan2(2*(s.q0*s.q3+s.q1*s.q2),1-2*(s.q2*s.q2+s.q3*s.q3));
    /* consumo: ~400 kg/h em cruzeiro */
    if(s.dado>0)s.comb=Math.max(0,s.comb-(70+s.dado*.215)/3600*DT);
    s.u=u;s.v=v;s.w=w;s.ias=Math.max(0,u)*Math.sqrt(rho/1.225)*1.94384;s.gs=Math.hypot(s.vn,s.ve)*1.94384;s.vs=-s.vd*196.85;s.t+=DT;
  }
  /* avança dt segundos (no máximo 4 passos por quadro); "antes" roda antes de cada passo: é onde o piloto automático comanda */
  function avanca(dt,antes){s.sobra+=Math.min(.05,dt);let k=0;while(s.sobra>=DT&&k<4){if(antes)antes(DT);passo();s.sobra-=DT;k++}if(k===4)s.sobra=0;return k}
  return{s,c,passo,avanca,quat,DT};
}
