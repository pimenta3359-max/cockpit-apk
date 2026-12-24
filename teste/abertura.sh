#!/bin/bash
# Abre o app num Android limpo (sem dados de jogador) e mostra se ele fica aberto.
P=io.github.cockpitfs; A=$P/.MainActivity; O=saida; mkdir -p $O
adb wait-for-device; adb root >/dev/null 2>&1; sleep 3; adb wait-for-device
echo "Android $(adb shell getprop ro.build.version.release) API $(adb shell getprop ro.build.version.sdk)"
adb shell dumpsys webviewupdate 2>/dev/null | grep -m2 -iE 'current webview|versionName'
adb logcat -G 16M; adb shell settings put system accelerometer_rotation 0
[ "$(adb shell getprop ro.build.version.sdk)" = 35 ] || { adb shell svc wifi disable; adb shell svc data disable; }
abre(){
  n=$1; shift; adb logcat -c; adb shell am start -W -n $A 2>&1 | grep -E 'Status|TotalTime|Error'; t0=$SECONDS
  for s in "$@"; do
    while [ $((SECONDS-t0)) -lt $s ]; do sleep 0.3; done
    adb exec-out screencap -p > $O/$n.$s.png
    echo "[$n ${s}s] pid=$(adb shell pidof $P | tr -d '\r') frente=$(adb shell dumpsys activity activities | grep -m1 -E 'topResumedActivity|mResumedActivity' | grep -oE '[a-z.]+/[A-Za-z0-9._$]+' | head -1)"
  done
  adb logcat -d -v time > $O/$n.log; adb shell dumpsys activity exit-info $P > $O/$n.saidas.txt 2>/dev/null
  echo "-- $n: avisos"; grep -E "FATAL|AndroidRuntime|Fatal signal|Process $P|has died|[Rr]ender process|Force finishing|lowmemorykiller.*$P|am_crash|Uncaught" $O/$n.log | cut -c1-260 | head -30
  grep -E 'reason=|description=' $O/$n.saidas.txt | tr -s ' ' | cut -c1-200 | head -6
}
adb install -r "$1" || exit 1
abre primeira 2 4 7 12 20 35
adb shell am force-stop $P; sleep 1
abre segunda 2 4 7 12 20
adb shell input keyevent KEYCODE_HOME; sleep 3
abre volta 2 6
adb shell am force-stop $P
L=$(adb shell df /data | tail -1 | awk '{print $4}'); adb shell "dd if=/dev/zero of=/data/local/tmp/cheio bs=1048576 count=$((L/1024-2))" 2>/dev/null
echo "espaço livre agora: $(adb shell df /data | tail -1 | awk '{print $4}') KB"
abre cheio 2 4 7 12
adb shell rm -f /data/local/tmp/cheio
exit 0
