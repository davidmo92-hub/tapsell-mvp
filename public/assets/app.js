/* app.js v2 – Checkout Link only (hotfix for blocked Stripe.js) */
(function(){
  console.log("app.js v2 (link-only)");

  // Footer year
  var y=document.getElementById('year');
  if(y) y.textContent=(new Date()).getFullYear();

  // Always use data-checkout-link (works even if js.stripe.com is blocked)
  function onCheckout(e){
    e.preventDefault();
    var link=this.getAttribute('data-checkout-link');
    if(link){ window.location.href = link; return; }
    alert('Checkout link missing on button.');
  }

  var btns=document.querySelectorAll('.btn-checkout');
  for (var i=0;i<btns.length;i++) btns[i].addEventListener('click', onCheckout);

  // Success/Cancel modal (unchanged)
  var wrap=document.getElementById('checkout-status');
  var icon=document.getElementById('status-icon');
  var title=document.getElementById('status-title');
  var text=document.getElementById('status-text');
  var closeBtn=document.getElementById('status-close');

  function openModal(kind){
    if(!wrap) return;
    icon.innerHTML='';
    icon.style.background = kind==='success' ? 'rgba(52,211,153,.15)' : 'rgba(245,158,11,.15)';
    if(kind==='success'){
      title.textContent='Payment Successful';
      text.textContent='Thanks! (Stripe test payment)';
      icon.innerHTML='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 7L9 18l-5-5" stroke="#34d399" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    } else {
      title.textContent='Checkout Canceled';
      text.textContent='No charge made.';
      icon.innerHTML='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 6l12 12M18 6L6 18" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round"/></svg>';
    }
    wrap.classList.add('show');
    if(closeBtn) closeBtn.focus();
  }
  function closeModal(){ if(!wrap) return; wrap.classList.remove('show'); history.replaceState(null,'', location.pathname); }

  window.addEventListener('hashchange', function(){
    if(location.hash==='#success') openModal('success');
    else if(location.hash==='#canceled') openModal('canceled');
  });
  document.addEventListener('DOMContentLoaded', function(){
    if(location.hash==='#success') openModal('success');
    else if(location.hash==='#canceled') openModal('canceled');
  });
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
})();
