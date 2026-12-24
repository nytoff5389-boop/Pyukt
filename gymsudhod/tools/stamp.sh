#!/bin/sh
# ใส่เลขเวอร์ชันใหม่ให้ไฟล์ของ GYMsudHOD (รันก่อน push ทุกครั้ง)
cd "$(dirname "$0")/.." && V=$(date +%s) && sed -i -E "s/\?v=[0-9]+/?v=$V/g; s/GYM_V='[0-9]+'/GYM_V='$V'/" index.html && sed -i -E "s/props\.js\?v=[0-9]+/props.js?v=$V/" engine.js && echo $V
