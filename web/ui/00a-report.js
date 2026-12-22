/*report*/
/* أخطاء اتعاملنا معاها ومابتوقفش التطبيق (مزامنة الأذان، التخزين، الصوت): بتتسجّل على الجهاز بس، ومابتتبعتش لأي مكان.
   بتظهر في /test منفصلة عن الأخطاء البرمجية، لأن انقطاع النت مثلًا مش عيب في الكود. */
window.__wirdWarnings=[];
window.__wReport=function(where,error){
 var text=where+": "+String(error&&error.message||error),list=window.__wirdWarnings;
 if(list.indexOf(text)<0){list.push(text);if(list.length>30)list.shift()}
 console.warn("[wird]",text);
};
/* يشغّل عملية متزامنة أو غير متزامنة ويسجّل فشلها. try/catch العادي مابيمسكش فشل الدالة غير المتزامنة. */
window.__wTry=async function(where,run){try{return await run()}catch(error){window.__wReport(where,error)}};
