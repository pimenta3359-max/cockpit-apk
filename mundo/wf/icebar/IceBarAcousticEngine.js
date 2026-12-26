import{CaveAcoustic}from"../caverna/CaveAcousticEngine.js";
/* Três ambientes: porta (vento de fora), gelo (eco de ~1,3 s) e domo (seco, quente). Usa os geradores da caverna. */
export class IceBarAcoustic extends CaveAcoustic{
  porta(){this.T({f:210,f2:330,g:.10,d:.5,a:.08,type:"sawtooth"});this.T({f:150,f2:118,g:.08,d:.6,a:.1,at:.25,type:"triangle"});this.R({type:"lowpass",f:240,q:1,g:.30,d:.16,at:.72})}
  gelo(){for(const[a,f]of[[0,3300],[.06,4100],[.15,3700]])this.T({f,f2:f*.985,g:.07,d:.35,at:a});this.R({f:5200,q:2,g:.06,d:.10})}
  pisa(z,b){if(z===5){const g=b?.5:1;this.R({type:"lowpass",f:210,q:1.2,g:.26*g,d:.09});this.R({f:1100,q:2,g:.04*g,d:.04})}else this.passo(z===2||z===4?"ICE":"SNOW",b,false)}
  update(dt,E){if(!this.c||(this.t+=dt)<.1)return;this.t=0;const a=this.c.currentTime,w=Math.min(1,(E.vento+4)/50),r=.6+.4*Math.sin(E.t*.6+Math.sin(E.t*.23)*2),z=E.zona,m=z===0?.12:z===5?.03:z===1?.30:.46,v=z===0?.20:z===1?.07:z===5?.022:.014;
    this.mol.gain.setTargetAtTime(m,a,.35);this.vf.frequency.setTargetAtTime(z===0?1100*(.8+.4*r*w):z===1?420:190,a,.35);this.vg.gain.setTargetAtTime(v*(.25+w*r),a,.35)}}
