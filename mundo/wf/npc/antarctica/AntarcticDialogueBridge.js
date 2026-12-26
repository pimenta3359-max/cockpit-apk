/* Falas por papel × condição × período do dia, em português. W = resultado de evaluateAntarcticCondition. Só texto e nomes de ação: a tela é do jogo. */
const OI={manha:"Bom dia!",tarde:"Boa tarde!",noite:"Boa noite!"},v=W=>Math.round(Math.max(W.windKt,W.gustKt)),vis=W=>W.visibilityM>=9999?"dez quilômetros ou mais":W.visibilityM>=1500?Math.round(W.visibilityM/1000)+" quilômetros":Math.round(W.visibilityM/50)*50+" metros";
const ven=W=>v(W)<3?"quase sem vento":"vento de "+v(W)+" nós",mai=s=>s[0].toUpperCase()+s.slice(1);
const T={
RECEPTIONIST:{3:W=>`Tempo bom lá fora: ${ven(W)}. É um ótimo momento para conhecer a caverna e a parede de gelo.`,2:W=>`Atenção às rajadas: ${v(W)} nós e visibilidade de ${vis(W)}. Antes de sair, confira a parka, as luvas e os óculos.`,1:W=>`Estamos em condição um: ${v(W)} nós e visibilidade de ${vis(W)}. Fique na estação. Se precisar sair, só no veículo fechado.`},
BARTENDER:{3:W=>"Dia calmo no gelo. Um drinque da casa, ou algo quente antes do passeio?",2:W=>`Está ouvindo o vento bater na parede? ${v(W)} nós. Hoje o chocolate quente é por minha conta.`,1:W=>"Nevasca lá fora, casa cheia aqui dentro. Ninguém tem pressa: sente, que eu conto como foi a última."},
DRIVER:{3:W=>"O 6x6 está pronto. Levo vocês da pista à base, à caverna ou à parede de gelo, pelo caminho panorâmico.",2:W=>`Visibilidade de ${vis(W)}. Faço o translado da pista à base bem devagar. O passeio panorâmico fica para depois.`,1:W=>"Condição um. Só saio para translado de emergência entre a pista e a base, com todos dentro e as portas fechadas."},
GUIDE:{3:W=>"O gelo está firme e o céu ajuda. Quer fazer o passeio completo comigo?",2:W=>`Com ${v(W)} nós a gente encurta o passeio: só as cabanas, sempre perto das bandeiras.`,1:W=>"Ninguém sai a pé com esse branco lá fora. Fico aqui dentro com vocês até o tempo melhorar."}};
const A={
RECEPTIONIST:{3:["WEATHER_BRIEFING"],2:["WEATHER_BRIEFING"],1:["WEATHER_BRIEFING"]},
BARTENDER:{3:["SERVE_HOT_DRINK","WEATHER_BRIEFING"],2:["SERVE_HOT_DRINK","WEATHER_BRIEFING"],1:["SERVE_HOT_DRINK","WEATHER_BRIEFING"]},
DRIVER:{3:["WEATHER_BRIEFING"],2:["WEATHER_BRIEFING"],1:["WEATHER_BRIEFING"]},
GUIDE:{3:["START_TOUR","WEATHER_BRIEFING"],2:["START_TOUR","WEATHER_BRIEFING"],1:["INDOOR_BRIEFING","WEATHER_BRIEFING"]}};
export const ROTULO={START_TOUR:"Começar o passeio",SERVE_HOT_DRINK:"Chocolate quente",WEATHER_BRIEFING:"Como está o tempo?",INDOOR_BRIEFING:"Conte sobre a estação"};
export function dialogue(role,W){return{text:OI[W.dayPeriod]+" "+T[role][W.condition](W),actions:A[role][W.condition]}}
export function answer(action,W){
  if(action==="WEATHER_BRIEFING")return`${W.label.replace(" · ",": ")}. ${W.gustKt>W.windKt?`Vento de ${Math.round(W.windKt)} nós, rajadas de ${Math.round(W.gustKt)}`:mai(ven(W))}, visibilidade de ${vis(W)}, ${W.tempC<0?-W.tempC+" graus negativos":W.tempC+" graus"}${W.windChillC<W.tempC-1?` e sensação de ${-W.windChillC} negativos`:""}.`;
  if(action==="INDOOR_BRIEFING")return"A pista lá fora é gelo azul puro, compactado ao longo de milhares de anos. Tudo o que está aqui chegou de avião e volta de avião: no fim da temporada não fica nada no gelo.";
  if(action==="SERVE_HOT_DRINK")return"Chocolate quente saindo. Segure com as duas mãos.";return""}
