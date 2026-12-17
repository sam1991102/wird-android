export default {
  title:'وِرد/مكوّنات الواجهة',
  args:{theme:'نهاري',large:false,quiet:false,state:'offline'},
  argTypes:{
    theme:{name:'المظهر',options:['نهاري','ورقي','ليلي'],control:'radio'},
    large:{name:'تكبير النص'},quiet:{name:'تقليل الحركة'},
    state:{name:'حالة الاتصال',options:['offline','loading','empty','error','ready'],control:'select'}
  },
  render({theme,large,quiet,state,story}){
    const query=new URLSearchParams({story,theme:({'ورقي':'sepia','ليلي':'dark'})[theme]||'',state});
    if(large)query.set('large','1');
    if(quiet)query.set('quiet','1');
    const frame=document.createElement('iframe');
    frame.src='./lab.html?'+query;
    frame.title='معاينة مكوّن وِرد';
    frame.style.cssText='border:0;width:100%;height:90vh;display:block';
    return frame;
  }
};
export const Reading={name:'متابعة القراءة',args:{story:'resume'}};
export const Search={name:'البحث والفراغ',args:{story:'query'}};
export const Plan={name:'إنشاء ختمة',args:{story:'days'}};
export const Actions={name:'الأزرار والتأكيد',args:{story:'save'}};
export const Status={name:'حالة الاتصال',args:{story:'notice'}};
export const Icons={name:'الأيقونات',args:{story:'symbols'}};
export const Colors={name:'ألوان المظهر',args:{story:'palette'}};
export const Scale={name:'الخطوط والمسافات',args:{story:'metrics'}};
