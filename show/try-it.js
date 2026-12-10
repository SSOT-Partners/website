/* "Send me the real email" box for the /show demo pages.
   Talks only to the locked-down SSOT demo sender. Hidden until API is set. */
(function(){
  var API = ''; // e.g. 'https://<project>.supabase.co/functions/v1/send-demo' (set once the backend is live)

  var CSS = '.try{background:#fff;border:1.5px dashed #f05a0a;border-radius:12px;padding:12px;margin:10px 0}'+
    '.try>button.open{width:100%;border:0;background:#f05a0a;color:#fff;font:inherit;font-weight:800;padding:12px;border-radius:10px}'+
    '.try form{display:none;margin-top:10px}.try.on form{display:block}.try.on>button.open{display:none}'+
    '.try label{display:block;font-size:.8rem;font-weight:700;color:#083d5c;margin:0 0 8px}'+
    '.try input,.try select{display:block;width:100%;margin-top:4px;font:inherit;font-size:16px;font-weight:400;padding:10px 12px;border:1.5px solid #dde3e8;border-radius:10px;color:#1d2b36;box-sizing:border-box}'+
    '.try input:focus,.try select:focus{outline:none;border-color:#f05a0a}'+
    '.try .hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}'+
    '.try button.send{width:100%;border:0;background:#083d5c;color:#fff;font:inherit;font-weight:800;padding:12px;border-radius:10px}'+
    '.try button.send:disabled{opacity:.6}'+
    '.try .msg{font-size:.85rem;margin-top:8px;min-height:1em}.try .msg.ok{color:#1f8a4c;font-weight:700}.try .msg.bad{color:#d64541}'+
    '.try .fine{font-size:.75rem;color:#4a5a66;margin:8px 0 0}';

  function esc(t){return String(t||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

  window.SSOTTry = {
    live: !!API,
    // post(data): send any template's fields; resolves to {ok, msg}
    post: function(d){
      return fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)})
        .then(function(r){return r.json().catch(function(){return {ok:false}})})
        .catch(function(){return {ok:false,msg:'No connection. Please try again.'}});
    },
    // html(template, defaultIndustry): template 'reviews' (default) or 'newsletter' (adds the industry picker)
    html: function(template, ind){
      if(!API) return '';
      var nl = template==='newsletter';
      var IND=[['law','Law'],['accounting','Accounting or bookkeeping'],['automotive','Automotive'],['trades','Trades and home services'],['health','Allied health'],['other','Other local business']];
      if(!document.getElementById('try-css')){var s=document.createElement('style');s.id='try-css';s.textContent=CSS;document.head.appendChild(s);}
      return '<div class="try" id="try"><button type="button" class="open">'+(nl?'Get a sample newsletter on your phone':'See the real email on your phone')+'</button>'+
        '<form novalidate>'+
        '<label>Your first name<input name="first" maxlength="30" autocomplete="given-name" required></label>'+
        '<label>Your business name<input name="biz" maxlength="50" autocomplete="organization" required></label>'+
        (nl?'<label>Your industry<select name="industry">'+IND.map(function(o){return '<option value="'+o[0]+'"'+(o[0]===(ind||'law')?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></label>':'')+
        '<label>Your email<input name="email" type="email" maxlength="254" autocomplete="email" inputmode="email" required></label>'+
        '<label>Demo code (from James)<input name="code" maxlength="30" autocomplete="off" autocapitalize="characters" required></label>'+
        '<div class="hp" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>'+
        '<button type="submit" class="send">Send it to me</button>'+
        '<div class="msg" role="status"></div>'+
        '<p class="fine">One sample email, sent once. We don\'t keep your address or add you to any list.</p>'+
        '</form></div>';
    },
    wire: function(template, getBiz){
      var box=document.getElementById('try'); if(!box) return;
      var f=box.querySelector('form'), msg=box.querySelector('.msg'), btn=box.querySelector('.send');
      box.querySelector('.open').onclick=function(){box.classList.add('on'); var b=f.biz; if(!b.value&&getBiz) b.value=getBiz()||''; f.first.focus();};
      f.onsubmit=function(e){
        e.preventDefault();
        var d={template:template, industry:(f.industry?f.industry.value:''), first:f.first.value.trim(), biz:f.biz.value.trim(), email:f.email.value.trim(), code:f.code.value.trim(), website:f.website.value};
        if(!d.first||!d.biz||!/^\S+@\S+\.\S+$/.test(d.email)||!d.code){msg.className='msg bad';msg.textContent='Please fill in all four boxes.';return;}
        btn.disabled=true; msg.className='msg'; msg.textContent='Sending...';
        fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)})
          .then(function(r){return r.json().catch(function(){return {ok:false}})})
          .then(function(j){
            if(j.ok){msg.className='msg ok';msg.innerHTML='Sent! Check '+esc(d.email)+' in a minute (and the junk folder, just in case).';f.code.value='';}
            else {msg.className='msg bad';msg.textContent=j.msg||'That didn\'t work. Please try again.';btn.disabled=false;}
          })
          .catch(function(){msg.className='msg bad';msg.textContent='No connection. Please try again.';btn.disabled=false;});
      };
    }
  };
})();
