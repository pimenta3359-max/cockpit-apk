/* AW139: dados públicos do fabricante e do certificado de tipo; o resto é estimado e está marcado com (e) */
export const AW139={
  id:"aw139",mtow:6400,vazio:4200,combL:1568,densComb:.80,
  R:6.9,pas:5,corda:.40/*(e)*/,rpm:297,Rt:1.35,braco:8.3/*(e)*/,altRotor:1.95/*(e), do centro de gravidade ao cubo*/,
  Ix:9200,Iy:34500,Iz:31000,/*(e)*/
  motorKW:1140,torque100:1491/*caixa principal, contínuo (kW)*/,torqueMax:1641/*decolagem (kW)*/,
  vne:167,cruzeiro:[155,165],teto:20000,areaParasita:2.30/*(e)*/,
  /* x para a frente, y para a direita, z para baixo, em metros a partir do centro de gravidade (e) */
  trem:[{n:"GEAR_NOSE",x:3.55,y:0,z:1.95,k:9.5e4,c:1.15e4,freio:0},{n:"GEAR_MAIN_L",x:-.78,y:-1.52,z:1.95,k:1.75e5,c:2.1e4,freio:1},{n:"GEAR_MAIN_R",x:-.78,y:1.52,z:1.95,k:1.75e5,c:2.1e4,freio:1}],
  barriga:1.30,tremS:4.5,
  assentos:["SEAT_P1","SEAT_P2","SEAT_VIP_1","SEAT_VIP_2","SEAT_VIP_3","SEAT_VIP_4","SEAT_VIP_5"],
};
