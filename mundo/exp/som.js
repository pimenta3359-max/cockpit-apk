/* Sons do mar e dos barcos, feitos na hora (nenhum arquivo): ondas, água no casco, motores do iate e motor de popa. */
export function som(C){
  let A=null,N=null;const g={},f={},o={};
  const liga=()=>{const X=C.som();if(!X||X.state!=="running")return false;A=X;const n=A.sampleRate*2|0,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;l=l*.985+w*.015;d[i]=w*.35+l*5}for(let i=0;i<4000;i++){const k=i/4000;d[n-4000+i]=d[n-4000+i]*(1-k)+d[i]*k}
    N={m:A.createGain(),lp:A.createBiquadFilter(),l:[]};N.lp.type="lowpass";N.lp.frequency.value=16e3;N.m.gain.value=0;N.lp.connect(N.m);N.m.connect(A.destination);
    const ru=(k,t,q,r)=>{const s=A.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=r;f[k]=A.createBiquadFilter();f[k].type=t;f[k].frequency.value=q;g[k]=A.createGain();g[k].gain.value=0;s.connect(f[k]);f[k].connect(g[k]);g[k].connect(N.lp);s.start(0,Math.random());N.l.push(s)};
    ru("onda","lowpass",520,.7);ru("casco","bandpass",900,1);ru("ar","bandpass",420,.85);
    const os=(k,q)=>{f[k]=A.createBiquadFilter();f[k].type="lowpass";f[k].frequency.value=q;g[k]=A.createGain();g[k].gain.value=0;f[k].connect(g[k]);g[k].connect(N.lp);o[k]=[1,1.507,.5].map((m,i)=>{const s=A.createOscillator(),v=A.createGain();s.type=i<2?"sawtooth":"square";v.gain.value=[.5,.28,.3][i];s.connect(v);v.connect(f[k]);s.start();s._m=m;N.l.push(s);return s})};os("diesel",240);os("popa",900);return true};
  const v=(k,x)=>g[k].gain.setTargetAtTime(x,A.currentTime,.12);let t0=0;
  return{anda(t,e){if(t-t0<.066&&t>=t0)return;t0=t;if(!A&&!liga())return;if(A.state!=="running")return;const T=A.currentTime,dent=e.dentro?.42:1;N.m.gain.setTargetAtTime(e.liga?.5:0,T,.1);N.lp.frequency.setTargetAtTime(e.sub?320:e.dentro?1900:16e3,T,.12);
      v("onda",Math.max(0,(.16+.05*e.vento/10)*(.75+.25*Math.sin(t*.7)*Math.sin(t*.31+1))*Math.max(0,1-e.alto/160)*dent));v("ar",e.fora?Math.min(.2,e.vento*.004+e.kt*.003):0);
      const k=Math.max(e.di?0:1,0),p=1/(1+e.di*.12);void k;v("casco",Math.min(.34,e.kt*.007)*p*(e.bote?1.1:1)*dent);f.casco.frequency.setTargetAtTime(500+e.kt*28,T,.2);
      v("diesel",(.05+.16*e.ma)*p*(e.dentro?.75:1));const F=e.rpm/60*1.5;for(const s of o.diesel)s.frequency.setTargetAtTime(F*s._m,T,.08);f.diesel.frequency.setTargetAtTime(150+e.rpm*.16,T,.1);
      v("popa",e.bote?.045+.10*e.bma:0);const P=22+Math.min(1,e.bma)*74;for(const s of o.popa)s.frequency.setTargetAtTime(P*s._m,T,.1);f.popa.frequency.setTargetAtTime(420+e.bma*1500,T,.1)},
    dispose(){if(!A)return;const n=N;n.m.gain.setTargetAtTime(0,A.currentTime,.05);setTimeout(()=>{for(const s of n.l){try{s.stop()}catch(x){}s.disconnect()}for(const k in g){g[k].disconnect();f[k].disconnect()}n.lp.disconnect();n.m.disconnect()},400);A=null}}}
