/* Shared by every page: year, mobile menu, scroll reveals, form sending, footer subscribe */
(()=>{
  const $=s=>document.querySelector(s);
  $('#yr').textContent=new Date().getFullYear();
  const menu=$('#menu'),burger=$('#burger');
  const setMenu=o=>{menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Close menu':'Open menu')};
  burger.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});

  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.06});
  document.querySelectorAll('.rv').forEach(el=>io.observe(el));

  /* ---- Forms → FormSubmit (delivers to the inbox below; no backend needed) ---- */
  const TO='hillhexo.global@gmail.com';
  // FormSubmit alias for the inbox above (keeps the raw address out of the form code)
  const ENDPOINT='https://formsubmit.co/ajax/9b1de3872cb48b736e2de8858508f564';
  // opts: msg (status element), check(d) → error text or '', subject(d), fields(d) → object for the email, ok(d) → thank-you text
  window.hxForm=(form,opts)=>{
    const msg=opts.msg,btn=form.querySelector('[type=submit]');
    const say=(t,bad)=>{msg.style.color=bad?'#fca5a5':'';msg.textContent=t};
    // Big forms swap to a success panel (form comes back on reload or via Send another); small ones show a line.
    const success=d=>{
      if(opts.compact){                                               // small forms (footer subscribe): swap the box for a compact card
        const c=opts.compact(d);say('');form.style.display='none';
        const p=document.createElement('div');p.className='sdone';p.setAttribute('role','status');p.tabIndex=-1;
        p.innerHTML='<span class="fd-ic" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></span><div><b></b><small></small></div>';
        p.querySelector('b').textContent=c.title;p.querySelector('small').textContent=c.text;
        form.after(p);p.focus({preventScroll:true});return;
      }
      if(!opts.done){say(opts.ok(d));return}
      const c=opts.done(d);say('');
      if(innerWidth>900)form.style.minHeight=form.offsetHeight+'px';   // keep the card steady beside the text; on phones let it shrink
      form.classList.add('is-done');
      const p=document.createElement('div');p.className='fdone';p.setAttribute('role','status');p.tabIndex=-1;
      p.innerHTML='<span class="fd-ic" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></span><h3></h3><p></p><button type="button" class="btn btn-dark"></button>';
      p.querySelector('h3').textContent=c.title;p.querySelector('p').textContent=c.text;
      const again=p.querySelector('button');again.textContent=c.again||'Send another';
      again.addEventListener('click',()=>{p.remove();form.classList.remove('is-done');form.style.minHeight='';const f=form.querySelector('input:not([type=hidden]):not([name=_honey]),select');f&&f.focus()});
      form.append(p);p.focus({preventScroll:true});p.scrollIntoView({block:'nearest',behavior:'smooth'});
    };
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const d=Object.fromEntries(new FormData(form));
      for(const k in d)if(typeof d[k]==='string')d[k]=d[k].trim();
      const err=opts.check(d);if(err){say(err,true);return}
      if(d._honey){form.reset();success(d);return}           // bot filled the hidden trap: pretend success, send nothing
      btn.disabled=true;form.setAttribute('aria-busy','true');say('Sending…');
      // FormSubmit is usually quick but can take ~1 min (e.g. the very first send). Reassure, then give up at 90 s.
      const ac=new AbortController(),slow=setTimeout(()=>say('Still sending — this can take up to a minute…'),12000),tm=setTimeout(()=>ac.abort(),90000);
      try{
        const r=await fetch(ENDPOINT,{method:'POST',signal:ac.signal,headers:{'Content-Type':'application/json',Accept:'application/json'},
          body:JSON.stringify({...opts.fields(d),_subject:opts.subject(d),_replyto:d.email,_template:'table',_captcha:'false',_url:location.href})});
        const j=await r.json().catch(()=>({}));
        const pending=/activat/i.test(j.message||'');                 // first use: FormSubmit holds it until the inbox owner activates
        if(!r.ok||!(j.success===true||j.success==='true'||pending))throw new Error(j.message||'HTTP '+r.status);
        if(pending)console.info('[HILLHEXO] FormSubmit:',j.message);
        form.reset();success(d);
      }catch(x){
        console.warn('[HILLHEXO] form not sent:',x);
        const body=Object.entries(opts.fields(d)).map(([k,v])=>k+': '+(v||'-')).join('\n');
        msg.style.color='#fca5a5';msg.textContent='Sorry, that didn’t send. Please try again or ';
        const a=document.createElement('a');a.href=`mailto:${TO}?subject=${encodeURIComponent(opts.subject(d))}&body=${encodeURIComponent(body)}`;
        a.textContent='email us directly';a.style.textDecoration='underline';msg.append(a,'.');
      }finally{clearTimeout(tm);clearTimeout(slow);btn.disabled=false;form.removeAttribute('aria-busy')}
    });
  };

  const sub=$('#sub');
  hxForm(sub,{
    msg:$('#smsg'),
    check:d=>!d.email||!sub.email.checkValidity()?'Please enter a valid email address.':'',
    subject:()=>'Newsletter subscription',
    fields:d=>({email:d.email,request:'Please add this address to HILLHEXO updates and insights.'}),
    compact:d=>({title:'You’re subscribed',text:'We’ll send HILLHEXO updates to '+d.email+'.'})
  });
})();
