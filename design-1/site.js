/* Shared by every Design 1 page: year, mobile menu, scroll reveals, footer subscribe */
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

  const sub=$('#sub'),smsg=$('#smsg');
  sub.addEventListener('submit',e=>{
    e.preventDefault();const em=sub.email.value.trim();
    if(!em||!sub.email.checkValidity()){smsg.style.color='#fca5a5';smsg.textContent='Please enter a valid email address.';return}
    location.href=`mailto:hillhexo.global@gmail.com?subject=${encodeURIComponent('Newsletter subscription')}&body=${encodeURIComponent('Please subscribe '+em+' to HILLHEXO updates and insights.')}`;
    smsg.style.color='';smsg.textContent='Thanks — opening your email app to confirm…';
  });
})();
