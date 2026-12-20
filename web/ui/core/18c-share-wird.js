;(function(){
 const url="https://wird-azkar.pages.dev/download";
 const text=[
  "اجعل لك وِردًا لا ينقطع 🤍",
  "المصحف والتفسير والأذكار ومواقيت الصلاة والأذان والتلاوات وإذاعات القرآن الكريم، كل ده في تطبيق واحد.",
  "مجاني بالكامل وبدون إعلانات.",
  "حمّل وِرد وشاركه مع من تحب، لعلّه يكون بابًا للخير.",
  url
 ].join("\n\n");
 async function poster(){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),1800);
  try{
   const res=await fetch("/landing/wird-morning.jpg",{signal:controller.signal});
   if(!res.ok)return;
   const blob=await res.blob();
   if(blob.type!=="image/jpeg"||!blob.size)return;
   const file=new File([blob],"Wird.jpg",{type:blob.type});
   if(navigator.canShare({files:[file]}))return file;
  }catch(e){/* Offline or file sharing unavailable. */}
  finally{clearTimeout(timer)}
 }
 window.__shareWirdCard=async function(notify){
  if(navigator.share){
   const file=navigator.canShare?await poster():null;
   for(const data of file?[{files:[file],text},{text}]:[{text}]){
    try{await navigator.share(data);return}
    catch(e){if(e&&e.name==="AbortError")return}
   }
  }
  try{await navigator.clipboard.writeText(text);notify("تم نسخ الرسالة ورابط التحميل")}
  catch(e){window.prompt("انسخ رسالة وِرد ورابط التحميل",text)}
 };
})();
