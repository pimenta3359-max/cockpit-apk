/* Funcionários da estação antártica: números e perfis. O boneco (12 juntas rígidas + pálpebras + boca) vem de ../../kit.js,
   com os mesmos dois sombreadores para todos: aqui não nasce material, luz nem textura. */
export const LIMITS={MAX_BONES:55,NOTICE_DIST:4.5,INTERACT_DIST:2.0,INTERACT_EXIT_DIST:2.35,DRIVER_INTERACT_DIST:2.8,DRIVER_EXIT_DIST:3.15,GUIDE_WAIT_DIST:8,GUIDE_RESUME_DIST:5,GUIDE_WALK_SPEED:1.35,MAX_HEAD_YAW:Math.PI*.35,MAX_HEAD_PITCH:Math.PI*.18,ROUTINE_MIN:7,ROUTINE_MAX:12};
/* balcão no caminho: a pessoa atrás dele nunca fica a 2 m do rosto do jogador */
export const COUNTER_EXTRA=.9;
export const JOINTS={root:0,hips:1,spine:2,head:3,armL:8,foreArmL:9,armR:10,foreArmR:11,eyelids:12,jaw:13};
export const ROLE_PROFILES={
  RECEPTIONIST:{mode:"FIXED_POST",label:"Falar com a recepcionista",letter:"R",routines:["idle","clipboard","typing"],counter:1},
  BARTENDER:{mode:"FIXED_POST",label:"Falar com o bartender",letter:"B",routines:["wipe_glass","pour_drink","idle"],counter:1},
  DRIVER:{mode:"SEATED_DRIVER",label:"Falar com a motorista",letter:"M",routines:["idle"]},
  GUIDE:{mode:"WAYPOINT_GUIDE",label:"Falar com o guia",letter:"G",routines:["idle"]}};
/* limites das condições: vento em nós, visibilidade em metros, sensação em °C */
export const CONDITION={C1_WIND:55,C1_VIS:400,C2_WIND:35,C2_VIS:1600,C2_CHILL:-45,C1_PHENOMENA:/BLSN|\+SN|\+SHSN|VA|SS/};
