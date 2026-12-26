/* Escalada da parede de gelo: números. Coordenadas da parede em metros: x entra no gelo, y sobe, z é a direita de quem olha para ela. */
export const K={
  WALK_MAX_SLOPE_DEG:40,STEEP_CRAMPON_MAX_DEG:62,TECH_ICE_MIN_DEG:62,LEDGE_MIN_SLOPE_DEG:32,
  ROPE_NODES:32,MAX_ICE_SCREWS:12,ICE_CHIP_POOL:40,SPINDRIFT_POOL:80,
  ARM_REACH_M:1.45,BODY_OFF_M:.46,CHEST_M:1.35,EYE_M:1.68,ROUTE_HALF_M:14,VERTIGO_M:20,SCREW_S:1.2,SWING_S:.24,
  GRIP_SOLID:.5,GRIP_BOUNCE:.25,WIND_ALT:.65,GUST_KT:35,
  ROPE_K:60,ROPE_C:3.2,G:9.81};
/* platôs de descanso: [z, altura do piso, meia largura, profundidade] */
export const PLATOS=[[-1.4,24,3.4,1.25],[1.2,49,3.0,1.2],[-2.2,74,3.4,1.3]];
export const ST={ICE:"ICE_CLIMBING",LEDGE:"LEDGE_REST",FALL:"FALLING",ARREST:"ROPE_ARREST",TOP:"SUMMIT_REACHED",STEEP:"STEEP_CRAMPON",WALK:"APPROACH_WALK"};
