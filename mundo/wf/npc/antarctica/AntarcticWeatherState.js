import{CONDITION as K}from"./AntarcticNPCConfig.js";
/* sensação térmica (°C), fórmula canadense/americana; só vale com vento acima de 4,8 km/h e abaixo de 10 °C */
export function windChill(t,kt){const v=kt*1.852;if(!(v>4.8)||t>10)return t;const p=Math.pow(v,.16);return 13.12+.6215*t-11.37*p+.3965*t*p}
/* hG do jogo: vis (m), pr, w:[rumo,nós], g (rajada), m (texto do METAR). hora = 0..24 local; noite = sol abaixo do horizonte */
export function evaluateAntarcticCondition(M,hora,noite){
  M=M||{};const s=String(M.m||""),w=M.w||[],windKt=+w[1]||0,gustKt=+M.g||0,mx=Math.max(windKt,gustKt),visibilityM=M.vis===undefined||M.vis===null||M.vis<0?9999:+M.vis;
  const q=/(?:^|\s)(M?)(\d\d)\/(?:M?\d\d)?(?=\s|$)/.exec(s),tempC=q?(q[1]?-1:1)*+q[2]:-12,windChillC=Math.round(windChill(tempC,windKt));
  const ph=((M.pr||"")+" "+(s.match(/(?:^|\s)([+-]?(?:VC)?(?:BL|DR|SH|FZ|TS)?(?:SN|SG|IC|PL|FG|BR|VA|SS|DS))(?=\s|$)/g)||[]).join(" ")).trim(),phenomena=ph?ph.split(/\s+/):[];
  let condition=3,reason="tempo bom";const d=(c,r)=>{condition=c;reason=r};
  if(mx>=K.C1_WIND)d(1,"vento de "+Math.round(mx)+" nós");else if(visibilityM<K.C1_VIS)d(1,"visibilidade de "+Math.round(visibilityM)+" m");else if(phenomena.some(p=>K.C1_PHENOMENA.test(p)))d(1,"nevasca");
  else if(mx>=K.C2_WIND)d(2,"vento de "+Math.round(mx)+" nós");else if(visibilityM<K.C2_VIS)d(2,"visibilidade de "+Math.round(visibilityM)+" m");else if(windChillC<=K.C2_CHILL)d(2,"sensação de "+windChillC+" °C");
  const h=hora===undefined?12:hora,dayPeriod=noite?"noite":h<12?"manha":h<18?"tarde":"noite";
  return{condition,label:["","Condição 1 · nevasca","Condição 2 · alerta","Condição 3 · tempo bom"][condition],windKt,gustKt,visibilityM,tempC,windChillC,phenomena,dayPeriod,reason}}
