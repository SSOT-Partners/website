/* "Why would I want this?" button + sheet for the /show demo pages.
   Plain benefits, each backed by a sourced figure (see product/industry-reviews/outcome-stats.md).
   Rules: quote figures with their year, never round up, no claims we can't source. */
(function(){
  var HEAD = new URL('james/head.svg', (document.currentScript && document.currentScript.src) || location.href).href;
  var W = {
    reviews: {
      h: 'More good reviews means more people find you, and more of them pick you.',
      pts: [
        ['Show up higher on Google', 'Google says the number of reviews and your star rating are part of how it decides which local businesses to show first.', 'Google Business Profile Help'],
        ['Get picked over the next business', '97% of people read reviews before choosing a local business, and 2 in 3 will only use a business rated 4 stars or more.', 'BrightLocal, 2026'],
        ['Fresh reviews count most', '3 in 4 people want reviews from the last three months. A steady trickle after every job beats a burst once a year.', 'BrightLocal, 2026'],
        ['Replying wins customers', '8 in 10 people say they are likely to use a business that replies to all its reviews. The helper reminds you to reply.', 'BrightLocal, 2026']
      ],
      you: 'Nothing extra. The request goes out on its own when a job is marked done.'
    },
    paid: {
      h: 'Get paid sooner, without the awkward chasing.',
      pts: [
        ['Most small businesses wait', 'Australian small businesses are paid about 6 days late on average.', 'Xero Small Business Insights, 2026'],
        ['A pay-now button speeds it up', 'Businesses that let customers pay online straight from the invoice get paid up to twice as fast.', 'Xero, 2026'],
        ['No more awkward phone calls', 'Polite reminders go out for you on a set schedule. You just see who has paid and who hasn\'t.', ''],
        ['Better cash flow', 'Money in sooner means bills, wages and stock are easier to cover, without dipping into the overdraft.', '']
      ],
      you: 'Nothing extra. Keep invoicing the way you do now; the reminders and tracking run behind it.'
    },
    winback: {
      h: 'Your past customers are the easiest new work you will ever get.',
      pts: [
        ['Cheaper than finding new customers', 'Winning a new customer costs 5 to 25 times more than keeping one you already have.', 'Harvard Business Review, 2014'],
        ['Small gains, big profit', 'In one well-known study, keeping 5% more customers lifted profit by more than 25%.', 'Bain & Company, 2001'],
        ['Do the maths on your own list', '400 past customers who haven\'t been back in a year. If just 1 in 20 return, that\'s 20 jobs without spending a cent on ads.', ''],
        ['Friendly, not spammy', 'One timely, useful reminder ("time for your annual service?"), with an easy unsubscribe.', '']
      ],
      you: 'Nothing extra. The reminders go out on their own when each customer is due.'
    },
    intake: {
      h: 'Fewer forms to type up, faster replies, fewer mistakes.',
      pts: [
        ['Hours back every week', 'Many Australian small business owners spend more than 6 hours a week on paperwork and compliance.', 'COSBOA & CommBank, 2025'],
        ['Reply while they\'re keen', 'Businesses that got back to an enquiry within an hour were about 7 times more likely to reach the decision-maker than those that waited longer.', 'Harvard Business Review, 2011'],
        ['No double typing', 'Studies of hand-typed spreadsheets find mistakes in roughly 1 to 5% of entries. Details typed once, by the client, go straight where they belong.', 'Panko, University of Hawaii'],
        ['A better first impression', 'New clients get a tidy, instant confirmation and know exactly what happens next.', '']
      ],
      you: 'Share one link. Every new enquiry lands in your inbox, already sorted.'
    },
    newsletter: {
      h: 'Stay front of mind, so clients come back and send friends your way.',
      pts: [
        ['Email pays its way', 'Marketers report an average of about $36 back for every $1 spent on email.', 'Litmus survey, 2021'],
        ['Keeping clients beats finding them', 'Winning a new client costs 5 to 25 times more than keeping one you already have.', 'Harvard Business Review, 2014'],
        ['Be the name they remember', 'When a friend asks "know a good lawyer?", the firm whose email they read last month is the one that comes to mind.', ''],
        ['Done for you', 'We set it up and load the first issue; after that it\'s a few minutes a month.', '']
      ],
      you: 'A few minutes a month to approve each issue.'
    }
  };

  // Demo counter: anonymous tally of opens and "Why" taps, live site only (see demo-sender 0002_demo_counter.sql).
  // James's own phone: open any demo with #me once and it stops counting that device.
  var API='https://sverybqlwqixbnthbbrs.supabase.co/functions/v1/clever-function';
  var seg = (location.pathname.match(/\/show\/([^\/]+)\//)||[])[1]||(/\/show\/?$/.test(location.pathname)?'home':'');
  try{ if(location.hash==='#me') localStorage.setItem('ssot-me','1'); }catch(e){}
  function ping(ev){
    try{
      if(!/(^|\.)ssotpartners\.com\.au$/.test(location.hostname) || localStorage.getItem('ssot-me')) return;
      var k=(new URLSearchParams(location.search).get('kind')||'').slice(0,10);
      fetch(API,{method:'POST',keepalive:true,headers:{'Content-Type':'text/plain'},body:JSON.stringify({ping:ev,page:seg,kind:k})}).catch(function(){});
    }catch(e){}
  }
  if(seg) ping('open');

  var kind = seg.indexOf('review')===0?'reviews':seg.indexOf('paid')===0?'paid':seg.indexOf('winback')===0?'winback':seg.indexOf('intake')===0?'intake':seg.indexOf('newsletter')===0?'newsletter':'';
  var d = W[kind]; if(!d) return;

  var CSS = '.why-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:0 0 10px;border:1.5px solid #f05a0a;background:#fff5ef;color:#083d5c;font:inherit;font-size:.92rem;font-weight:800;padding:10px 12px;border-radius:12px;cursor:pointer}'+
    '.why-btn i{font-style:normal;display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#f05a0a;color:#fff;font-size:.8rem}'+
    '.why-bg{position:fixed;inset:0;background:rgba(8,61,92,.45);z-index:50;display:none;align-items:flex-end;justify-content:center}'+
    '.why-bg.on{display:flex}'+
    '.why{background:#fff;width:100%;max-width:520px;max-height:88vh;overflow:auto;border-radius:18px 18px 0 0;padding:18px 16px;padding-bottom:max(18px,env(safe-area-inset-bottom));animation:whyup .25s ease}'+
    '@keyframes whyup{from{transform:translateY(30px);opacity:0}to{transform:none;opacity:1}}'+
    '.why .k{font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;color:#f05a0a;font-weight:800}'+
    '.why h2{color:#083d5c;font-size:1.2rem;line-height:1.25;margin:4px 0 12px}'+
    '.why ol{list-style:none;margin:0;padding:0;counter-reset:w}'+
    '.why li{counter-increment:w;position:relative;padding:0 0 12px 36px;margin:0 0 12px;border-bottom:1px solid #eef1f3}'+
    '.why li:before{content:counter(w);position:absolute;left:0;top:0;width:26px;height:26px;border-radius:50%;background:#083d5c;color:#fff;font-weight:800;font-size:.85rem;display:grid;place-items:center}'+
    '.why li b{display:block;color:#083d5c;margin-bottom:2px}'+
    '.why li p{margin:0;font-size:.92rem;color:#1d2b36}'+
    '.why li small{display:block;margin-top:3px;font-size:.72rem;color:#4a5a66}'+
    '.why .you{background:#e8f4ec;color:#1f8a4c;border-radius:10px;padding:10px 12px;font-size:.9rem;margin:0 0 12px}'+
    '.why .you b{color:#1f8a4c}'+
    '.why .meet img{width:34px;height:34px;vertical-align:middle;margin-right:8px}'+
    '.why .meet{display:block;text-align:center;color:#083d5c;font-weight:800;font-size:.9rem;margin:0 0 12px;text-decoration:none}'+
    '.why .noai{background:#eef4f8;color:#083d5c;border-radius:10px;padding:10px 12px;font-size:.88rem;margin:0 0 12px}'+
    '.why button.x{width:100%;border:0;background:#f05a0a;color:#fff;font:inherit;font-weight:800;padding:12px;border-radius:10px;cursor:pointer}';

  function go(){
    var host = document.querySelector('.wrap'); if(!host) return;
    var s=document.createElement('style'); s.textContent=CSS; document.head.appendChild(s);
    var b=document.createElement('button'); b.type='button'; b.className='why-btn';
    b.innerHTML='<i>?</i>Why would I want this?';
    host.insertBefore(b, host.firstChild);
    var bg=document.createElement('div'); bg.className='why-bg'; bg.setAttribute('role','dialog'); bg.setAttribute('aria-modal','true');
    bg.innerHTML='<div class="why"><div class="k">What\'s in it for you</div><h2>'+d.h+'</h2><ol>'+
      d.pts.map(function(p){return '<li><b>'+p[0]+'</b><p>'+p[1]+'</p>'+(p[2]?'<small>Source: '+p[2]+'</small>':'')+'</li>'}).join('')+
      '</ol><div class="you"><b>What it takes from you:</b> '+d.you+'</div><div class="noai"><b>Does this use AI?</b> Not unless you want it. This helper runs on simple automation: clear rules you set, like "when a job\'s done, send the review request". It does the same thing every time, and you approve what goes out. AI can be added on request, but it\'s not necessary.</div><a class="meet" href="/#about"><img src="'+HEAD+'" alt="">Who sets this up? Meet James &rsaquo;</a><button type="button" class="x">Got it, show me how it works</button></div>';
    document.body.appendChild(bg);
    function close(){bg.classList.remove('on');}
    b.onclick=function(){bg.classList.add('on'); if(!b._p){b._p=1; ping('why');}};
    bg.onclick=function(e){if(e.target===bg)close();};
    bg.querySelector('.x').onclick=close;
    document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go();
})();
