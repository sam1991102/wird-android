#!/usr/bin/env bash
# تشغيل gradlew مع إعادة المحاولة عند أخطاء تحميل المكتبات المؤقتة فقط (429 أو 5xx أو انقطاع).
# أي فشل آخر (ترجمة أو اختبار) يفشل من أول مرة دون إعادة.
set -uo pipefail
log="${RUNNER_TEMP:-/tmp}/gradle-try.log"
for i in 1 2 3; do
  ./gradlew "$@" 2>&1 | tee "$log"
  rc=${PIPESTATUS[0]}
  [ "$rc" -eq 0 ] && exit 0
  if grep -qE "Received status code (429|5[0-9]{2}) from server|Read timed out|Connection reset|Remote host terminated" "$log"; then
    echo "::warning::gradle: خطأ شبكة مؤقت أثناء تحميل المكتبات، المحاولة $i من 3"
    sleep $((i * 30))
  else
    exit "$rc"
  fi
done
echo "::error::gradle: فشل تحميل المكتبات بعد 3 محاولات"
exit 1
