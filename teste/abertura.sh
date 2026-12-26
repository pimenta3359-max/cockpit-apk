#!/bin/bash
# Abre o app num Android limpo (sem dados de jogador), derruba de propósito e confere a tela de ajuda.
P=io.github.cockpitfs; E=$P/.MainActivity; A=$P/.Jogo; ruins=0
ok(){ echo "OK     $*"; }; ruim(){ echo "FALHA  $*"; ruins=$((ruins+1)); }
adb wait-for-device; adb root >/dev/null 2>&1; sleep 3; adb wait-for-device
api=$(adb shell getprop ro.build.version.sdk | tr -d '\r')
echo "Android $(adb shell getprop ro.build.version.release) API $api"
adb shell dumpsys webviewupdate 2>/dev/null | grep -m1 -i 'current webview package'
adb logcat -G 16M; adb shell settings put system accelerometer_rotation 0
adb shell settings put global hide_error_dialogs 1
adb shell settings put secure immersive_mode_confirmations confirmed
adb shell settings put global window_animation_scale 0; adb shell settings put global transition_animation_scale 0; adb shell settings put global animator_duration_scale 0
[ $api = 35 ] || { adb shell svc wifi disable; adb shell svc data disable; }
pid(){ adb shell pidof $P | tr -d '\r'; }
frente(){ adb shell dumpsys activity activities | grep -m1 -E 'topResumedActivity|mResumedActivity' | grep -oE '[a-z.]+/[A-Za-z0-9._$]+' | head -1; }
xml(){ for i in 1 2 3; do adb shell rm -f /sdcard/u.xml; adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; x=$(adb shell cat /sdcard/u.xml 2>/dev/null); [ -n "$x" ] && break; sleep 1; done; echo "$x"; }
textos(){ xml | grep -oE '(text|content-desc)="[^"]+"' | sed -E 's/^[a-z-]+=//' | tr '\n' ' ' | cut -c1-${1:-700}; }
toca(){ b=$(xml | tr '>' '\n' | grep -m1 "text=\"$1\"" | grep -oE 'bounds="\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]"' | grep -oE '[0-9]+' | tr '\n' ' '); [ -z "$b" ] && return 1; set -- $b; adb shell input tap $((($1+$3)/2)) $((($2+$4)/2)); }
foto(){ adb exec-out screencap -p > s.png; /tmp/v/bin/python -c "
from PIL import Image;im=Image.open('s.png').convert('RGB');im.thumbnail((640,640));im.save('s.jpg',quality=55)" && echo "FOTO $1 $(base64 -w0 s.jpg)"; }
# a tela inicial está à vista? (o botão dourado "Voar" enche mais de 9 mil pontos)
voar(){ adb exec-out screencap -p > v.png; /tmp/v/bin/python -c "
from PIL import Image;im=Image.open('v.png').convert('RGB').crop((0,0,2400,1080));im.thumbnail((1200,1200))
n=sum(1 for r,g,b in im.getdata() if r>195 and 150<g<215 and 70<b<140 and r-b>70);print('  dourado',n);raise SystemExit(n<2200)"; }
conta(){ adb shell cat /data/data/$P/shared_prefs/fs_bb.xml 2>/dev/null | grep -oE 'name="ab" value="[0-9]+"' | grep -oE '[0-9]+'; }
abre(){ adb shell am start -W -n $E 2>&1 | grep -E 'TotalTime|Error' | tr -s ' '; }
fecha(){ adb shell am force-stop $P; sleep 1; }
nasce(){ for i in $(seq 40); do p=$(pid); [ -n "$p" ] && break; sleep 0.1; done; sleep ${1:-0.8}; }
motivos(){ adb shell dumpsys activity exit-info $P 2>/dev/null | grep -oE 'reason=[0-9]+ \([^)]*\)' | head -${1:-4} | tr '\n' ' '; }
# abertura normal: o app tem de ficar aberto, na frente e com a contagem zerada
normal(){ n=$1; adb logcat -c; abre; t0=$SECONDS; vivo=
  for s in 3 6 10 15 22; do
    while [ $((SECONDS-t0)) -lt $s ]; do sleep 0.3; done
    p=$(pid); [ -z "$vivo" ] && [ "$(conta)" = 0 ] && vivo=$s
    echo "  [$n ${s}s] pid=$p frente=$(frente) contagem=$(conta)"
  done
  [ "$n" = primeira ] && toca "Got it" && sleep 1
  foto "$n"
  [ -n "$p" ] && [ "$(frente)" = "$A" ] && ok "$n: ficou aberto" || ruim "$n: fechou"
  if [ -n "$vivo" ]; then ok "$n: firmou até ${vivo}s"; elif [ "$n" = cheio ] && [ -z "$(conta)" ]; then ok "cheio: sem espaço para gravar a contagem, e o jogo abriu mesmo assim"; else ruim "$n: a contagem não zerou"; fi
  adb logcat -d -v time | grep -E "FATAL|Fatal signal|$P.*has died|[Rr]ender process.*(gone|crash)" | cut -c1-220 | head -8; travou; }
# "não está respondendo": de quem foi e onde a linha principal estava parada
travou(){ adb logcat -b events -d 2>/dev/null | grep -E "am_anr|am_(proc_died|kill|crash|proc_start).*$P" | cut -c1-330 | tail -6; adb logcat -d 2>/dev/null | grep -E 'ANR in|CPU usage from|% (TOTAL|[0-9]+/)' | cut -c1-160 | head -14; [ -n "$(pid)" ] || echo "  saída: $(motivos 2)"
  for f in $(adb shell ls -t /data/anr 2>/dev/null | tr -d '\r' | head -4); do case " $vistos " in *" $f "*) continue;; esac; vistos="$vistos $f"
    adb shell cat /data/anr/$f 2>/dev/null | tr -d '\r' | awk '/^Subject|^Cmd line/{print "  " substr($0,1,220)} /^"main"/{m=1;k=0} /^"(RenderThread|Chrome_InProcGpuThread|CrGpuMain|VizWebView|hwuiTask)/{m=1;k=12} m{print "    " substr($0,1,200); k++} m&&(/^$/||k>32){m=0;if(++z>5)exit}'; done; }
# depois de quedas: a tela de ajuda tem de aparecer com o texto esperado
ajuda(){ n=$1; abre; sleep 4; t=$(textos); foto "$n"
  echo "$t" | grep -q "$2" && ok "$n: tela de ajuda" || ruim "$n: sem a tela de ajuda"
  [ -z "$3" ] || { echo "$t" | grep -qiE "$3" && ok "$n: motivo certo" || ruim "$n: motivo diferente"; }
  echo "  texto: $t"; }
F="O jogo fechou sozinho ao abrir"
adb install -r "$1" || exit 1
echo "máquina: $(nproc) processadores, $(free -m | awk '/Mem/{print $2}') MB"
normal primeira
T=$SECONDS; for i in $(seq 14); do voar && break; sleep 2; done; voar && ok "tela inicial apareceu (até $((22+SECONDS-T))s)" || ruim "tela inicial não apareceu em $((22+SECONDS-T))s"; foto inicial
fecha; normal segunda
adb shell input keyevent KEYCODE_HOME; sleep 3; normal volta
echo "== queda em Java logo ao abrir"; fecha; abre; nasce 0.3; echo "  contagem antes: $(conta)"; adb shell am crash $(pid); sleep 3; echo "  pid depois: $(pid) $(motivos 1)"
adb shell input keyevent KEYCODE_HOME; sleep 1; ajuda queda-java "$F" "do próprio aplicativo"
echo "== botão Enviar relatório"; toca "Enviar relatório" && sleep 3 && { f=$(frente); echo "$f" | grep -qiE 'chooser|resolver|intentresolver' && ok "relatório: abriu a escolha ($f)" || ruim "relatório: $f"; foto relatorio; adb shell input keyevent KEYCODE_BACK; sleep 1; }
echo "== botão Abrir de novo"; toca "Abrir de novo" || ruim "botão não achado"; sleep 22; foto denovo; [ "$(conta)" = 0 ] && [ -n "$(pid)" ] && ok "abrir de novo: jogo aberto" || ruim "abrir de novo: contagem=$(conta) pid=$(pid)"
echo "== V128: driver travou, processo novo"; p1=$(pid); adb shell am start -n "$P/$P.Jogo\\\$Renasce" --ei pid $p1 2>&1 | tail -1; sleep 14; p2=$(pid); foto renasce; [ -n "$p2" ] && [ "$p2" != "$p1" ] && [ "$(frente)" = "$A" ] && ok "renasce: processo $p1 virou $p2" || ruim "renasce: $p1 -> $p2 frente=$(frente)"
echo "== V128: tirar da lista de recentes encerra o processo"; p1=$(pid); k=$(adb shell am stack list 2>/dev/null | grep -oE "taskId=[0-9]+: $P" | grep -oE '[0-9]+' | head -1); adb shell am stack remove $k 2>/dev/null; adb shell am task remove $k >/dev/null 2>&1; abre; sleep 20; p2=$(pid); [ -n "$p2" ] && [ "$(frente)" = "$A" ] && ok "recentes: aberto na mesma hora ($p1 -> $p2)" || ruim "recentes: aberto na mesma hora, $p1 -> $p2 frente=$(frente)"; p1=$p2; k=$(adb shell am stack list 2>/dev/null | grep -oE "taskId=[0-9]+: $P" | grep -oE '[0-9]+' | head -1); adb shell am stack remove $k 2>/dev/null; adb shell am task remove $k >/dev/null 2>&1; for i in $(seq 15); do p2=$(pid); [ "$p2" != "$p1" ] && break; sleep 1; done; [ "$p2" != "$p1" ] && ok "recentes: processo encerrado (${i}s)" || ruim "recentes: processo $p1 continua (tarefa $k)"; abre; sleep 16; foto depois-recentes; [ -n "$(pid)" ] && [ "$(frente)" = "$A" ] && ok "recentes: reabriu" || ruim "recentes: não reabriu"
echo "== parte que desenha a página cai com o jogo aberto"; w=$(adb shell ps -A -o PID,NAME | grep -E 'webview.*sandboxed|sandboxed_process' | awk '{print $1}' | tail -1); echo "  processo: $w"; [ -n "$w" ] && adb shell kill -9 $w; sleep 14; foto pagina; [ -n "$(pid)" ] && [ "$(frente)" = "$A" ] && ok "página caiu: voltou sozinho" || ruim "página caiu: pid=$(pid) frente=$(frente)"
echo "== V131: driver derruba o jogo aberto, volta sozinho"
for v in 1 2; do adb logcat -c; p1=$(pid); adb shell kill -SEGV $p1; sleep 3; foto "caiu$v"; sleep 12; p2=$(pid); f=$(frente); if [ -z "$p2" ] || [ "$f" != "$A" ]; then adb shell input keyevent KEYCODE_HOME >/dev/null; fi
  [ -n "$p2" ] && [ "$p2" != "$p1" ] && [ "$f" = "$A" ] && ok "caiu $v: processo $p1 virou $p2 sozinho" || { ruim "caiu $v: $p1 -> $p2 frente=$f"; adb logcat -b main,system,events -d -v time 2>/dev/null | grep -E "FsEntrada|wm_(finish|destroy|resume|create|restart|task)|am_(crash|kill|proc_|finish|create|resume|restart|destroy)|Process .* has (died|crashed)|Force (finish|remov)|bad process|too many times|[Bb]ackground activity" | grep -E "FsEntrada|cockpitfs|Process|Force|bad|ackground" | cut -c1-260 | tail -40; }
  adb shell cat /data/data/$P/shared_prefs/fs_bb.xml 2>/dev/null | grep -oE '[0-9]+ (create|volta|resume|ajuda);' | tail -3 | tr '\n' ' '; echo; done
foto caiu-fim
echo "== V131: ícone do jogo com ele em segundo plano volta ao mesmo processo"; p1=$(pid); adb shell input keyevent KEYCODE_HOME; sleep 2; adb shell monkey -p $P -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1; sleep 4; p2=$(pid)
if [ "$p1" = "$p2" ] && [ "$(frente)" = "$A" ]; then ok "ícone: mesmo jogo"; else
  # outro processo só vale se foi o próprio Android que encerrou o jogo em segundo plano (falta de memória) e ele voltou sozinho
  for i in $(seq 8); do p2=$(pid); [ -n "$p2" ] && [ "$(frente)" = "$A" ] && break; sleep 2; done; m=$(motivos 1); echo "  ícone: $p1 -> $p2 em $((4+i*2))s, saída: $m"
  adb logcat -b main,system,events -d -v time 2>/dev/null | grep -E "FsEntrada|am_(crash|kill|proc_)|lowmemorykiller|Process .* has (died|crashed)" | grep -E "FsEntrada|cockpitfs|lowmem" | cut -c1-240 | tail -15
  if [ -n "$p2" ] && [ "$(frente)" = "$A" ] && [ "$p1" = "$p2" ]; then ok "ícone: mesmo jogo, demorou"; elif [ -n "$p2" ] && [ "$(frente)" = "$A" ] && echo "$m" | grep -qiE "LOW.MEMORY|reason=3 "; then ok "ícone: o Android tirou o jogo da memória e ele voltou sozinho"; else ruim "ícone: $p1 -> $p2 frente=$(frente)"; fi; fi
echo "== queda nativa logo ao abrir"; fecha; abre; nasce 0.3; adb shell kill -SEGV $(pid); sleep 3; echo "  pid depois: $(pid) $(motivos 1)"
adb shell input keyevent KEYCODE_HOME; sleep 1; ajuda queda-nativa "$F" "peça interna|driver de vídeo"
toca "Abrir de novo"; sleep 22; fecha
echo "== morto duas vezes sem motivo"; abre; nasce 0.3; adb shell kill -9 $(pid); sleep 2; echo "  1ª: contagem=$(conta) $(motivos 1)"; abre; nasce 0.3; echo "  2ª abertura: contagem=$(conta)"; adb shell kill -9 $(pid); sleep 2
ajuda morto-2x "$F" "não informou"
toca "Abrir de novo"; sleep 22; fecha
echo "== sem WebView"; W=$(adb shell dumpsys webviewupdate 2>/dev/null | grep -m1 -i 'current webview package' | grep -oE 'com\.[a-z.]+' | head -1); echo "  peça: $W"
for w in $W com.google.android.webview com.android.webview com.android.chrome; do adb shell pm disable-user --user 0 $w 2>/dev/null | tr -d '\r'; done; sleep 4
abre; sleep 4; t=$(textos); if echo "$t" | grep -q "O jogo não conseguiu abrir"; then ok "sem-webview: tela de ajuda"; echo "$t" | grep -q "Android System WebView" && ok "sem-webview: motivo certo" || ruim "sem-webview: motivo diferente"; echo "  texto: $t"
else sleep 18; [ "$(conta)" = 0 ] && [ -n "$(pid)" ] && ok "sem-webview: este Android devolveu a peça sozinho e o jogo abriu" || ruim "sem-webview: nem a ajuda nem o jogo"; fi; foto sem-webview
for w in $W com.google.android.webview com.android.webview com.android.chrome; do adb shell pm enable $w >/dev/null 2>&1; done; sleep 5; fecha
adb shell input keyevent KEYCODE_HOME; normal depois-do-webview; fecha
echo "== disco quase cheio"; L=$(adb shell df /data | tail -1 | awk '{print $4}'); adb shell "dd if=/dev/zero of=/data/local/tmp/cheio bs=1048576 count=$((L/1024-2))" 2>/dev/null
normal cheio; adb shell rm -f /data/local/tmp/cheio
echo "saídas: $(motivos 12)"
echo "RESULTADO API $api: $ruins falha(s)"; [ $ruins = 0 ]
