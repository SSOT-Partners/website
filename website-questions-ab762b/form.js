/* Shared by both parts. Each page sets window.FORM = {key,title,subject,cards}.
   Option text ending in "!" is something to sort out with the client: it is listed at the top of the email. */
(()=>{
const F=window.FORM,TO='james@ssotpartners.com.au',P=new URLSearchParams(location.search);
const KEY=F.key+(P.get('b')?':'+P.get('b').toLowerCase():'');
const $=s=>document.querySelector(s),form=$('#f');
const make=(t,a={},...kids)=>{const e=document.createElement(t);for(const k in a)a[k]!==undefined&&e.setAttribute(k,a[k]);e.append(...kids);return e;};
const fields=[];
F.cards.forEach((c,ci)=>{
  const fs=make('fieldset',{'aria-labelledby':'h'+ci},make('h2',{id:'h'+ci},(ci+1)+'. '+c.h));
  if(c.hint)fs.append(make('p',{class:'hint'},c.hint));
  c.f.forEach((d,di)=>{
    const id='q'+ci+'_'+di,opt=d.req?'':' (optional)';let box;
    if(d.t==='tick'){
      const i=make('input',{type:'checkbox',id});box=make('div',{class:'f'},make('label',{class:'tick',style:'font-weight:400;margin:0'},i,make('span',{},d.q)));
      d.get=()=>i.checked?'Yes':'';d.save=()=>i.checked;d.load=v=>i.checked=!!v;
    }else if(d.o){
      const chips=make('div',{class:'chips',role:d.many?'group':'radiogroup','aria-labelledby':id});
      d.o.forEach(o=>{const v=o.replace(/!$/,'');chips.append(make('label',{},make('input',{type:d.many?'checkbox':'radio',name:id,value:v}),make('span',{},v)));});
      const s=make('span',{class:'l',id},d.q);if(opt)s.append(make('span',{class:'opt'},opt));
      box=make('div',{class:'f'},s,chips);
      const on=()=>[...chips.querySelectorAll(':checked')].map(x=>x.value);
      d.get=()=>on().join(', ');d.save=on;d.load=v=>chips.querySelectorAll('input').forEach(x=>x.checked=(v||[]).includes(x.value));
      d.sort=()=>on().filter(v=>d.o.includes(v+'!'));
    }else{
      const i=d.t==='area'?make('textarea',{id,placeholder:d.p}):make('input',{id,type:d.t||'text',placeholder:d.p,autocomplete:d.ac,inputmode:d.im});
      const l=make('label',{for:id},d.q);if(opt)l.append(make('span',{class:'opt'},opt));
      box=make('div',{class:'f'},l,i);
      d.get=()=>i.value.trim();d.save=()=>i.value;d.load=v=>i.value=v||'';
      if(d.pre&&P.get(d.pre))i.value=P.get(d.pre);
      if(d.abn){const n=make('p',{class:'note',role:'status'});box.append(n);
        i.addEventListener('blur',()=>{const x=i.value.replace(/\D/g,'');n.textContent=x&&!abnOk(x)?"That doesn't look like an ABN. It's worth a quick check.":'';});}
    }
    d.box=box;d.card=fs;d.id=d.k;fs.append(box);fields.push(d);
  });
  form.append(fs);
});
function abnOk(x){return x.length===11&&[10,1,3,5,7,9,11,13,15,17,19].reduce((s,w,i)=>s+w*(+x[i]-(i?0:1)),0)%89===0;}
function text(){
  const sort=fields.filter(d=>d.sort).flatMap(d=>d.sort().map(v=>'- '+d.k+': '+v));
  let out=F.title+'\n';
  if(sort.length)out+='\nTO SORT OUT TOGETHER\n'+sort.join('\n')+'\n';
  F.cards.forEach(c=>{const l=c.f.map(d=>[d.k,d.get()]).filter(x=>x[1]).map(([k,v])=>k+': '+v);if(l.length)out+='\n'+c.h.toUpperCase()+'\n'+l.join('\n')+'\n';});
  return out;
}
const biz=()=>(fields.find(d=>d.k==='Business name')||{get:()=>''}).get();
const subject=()=>F.subject+(biz()?' - '+biz():'');
function refresh(){
  const r=fields.filter(d=>d.req),n=r.filter(d=>d.get()).length;
  $('#bar').style.width=n/r.length*100+'%';
  $('#count').textContent=n===r.length?'All the main questions are done':n+' of '+r.length+' main questions done';
  fields.forEach(d=>d.get()&&d.box.classList.remove('need'));
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(Object.fromEntries(fields.map(d=>[d.k,d.save()]))));}catch(e){}$('#status').textContent='';refresh();}
try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v)fields.forEach(d=>d.k in v&&d.load(v[d.k]));}catch(e){}
function ready(){
  const miss=fields.filter(d=>d.req&&!d.get());
  fields.forEach(d=>d.box.classList.toggle('need',miss.includes(d)));
  if(!miss.length)return true;
  $('#status').textContent=miss.length===1?'One question still needs an answer.':miss.length+' questions still need an answer.';
  miss[0].box.querySelector('input,textarea').focus({preventScroll:true});
  miss[0].box.scrollIntoView({block:'center'});return false;
}
form.addEventListener('submit',e=>e.preventDefault());
form.addEventListener('input',save);form.addEventListener('change',save);
$('#send').onclick=()=>{if(!ready())return;
  $('#status').textContent="Your email should open with everything filled in. Press send there. Nothing opened? Use the button below.";
  const url='mailto:'+TO+'?subject='+encodeURIComponent(subject())+'&body='+encodeURIComponent(text().replace(/\n/g,'\r\n'));
  // Some email apps cut off long pre-filled emails, so keep a full copy ready to paste.
  if(url.length>1800&&navigator.clipboard)navigator.clipboard.writeText(text()).then(()=>{$('#status').textContent="Your email should open with everything filled in. Press send there. If the end is missing, paste: we've copied your full answers.";}).catch(()=>{});
  location.href=url;};
$('#copy').onclick=async()=>{if(!ready())return;const s=$('#status');
  if(navigator.share){try{await navigator.share({title:subject(),text:text()});return;}catch(e){if(e.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(text());s.textContent='Copied. Paste it into an email or text to James.';}catch(e){s.textContent="That didn't work on this device. Please use the email button.";}};
$('#clear').onclick=()=>{if(!confirm('Clear all the answers on this page?'))return;try{localStorage.removeItem(KEY);}catch(e){}location.href=location.pathname;};
refresh();
window.formText=text;
})();
