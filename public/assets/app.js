(function(){
  // Footer year
  var y=document.getElementById('year');
  if(y) y.textContent=(new Date()).getFullYear();

  // --- Stripe config (TEST) ---
  var STRIPE_PK = 'pk_test_51SBVkSQnj3mUPguDMRtq3VYqUkk1wndW1ViPVvurQQPqlYGtDujFZxdBl8R1BLy1QPjNwXt6U4YLvIxIiQWTnvsp00ryyZawXM';

  // Load Stripe.js (may be blocked by ad-blockers)
  function loadStripe(){
    return new Promise(function(resolve, reject){
      if (window.Stripe) return resolve(window.Stripe);
      var s=document.createElement('script');
      s.src='https://js.stripe.com/v3'; s.async=true; s.crossOrigin='anonymous';
      s.onload=function(){ resolve(window.Stripe); };
      s.onerror=function(){ reject(new Error('stripe_js_load_failed')); };
      document.head.appendChild(s);
    });
  }

  function buildReturnUrls(){
    var base = location.origin + location.pathname;
    return { successUrl: base + '#success', cancelUrl: base + '#canceled' };
  }

  // Primary handler: try Stripe Checkout; if it fails, fallback to Checkout Link
  function onCheckout(e){
    e.preventDefault();
    var price=this.getAttribute('data-price');
    var link=this.getAttribute('data-checkout-link'); // fallback
    if(!price){ alert('Missing price ID'); return; }
    if(!/^https?:/.test(location.protocol)){ alert('Run on http(s).'); return; }

    var urls = buildReturnUrls();

    loadStripe()
      .then(function(S){
        var stripe=S(STRIPE_PK);
        console.log('[stripe] redirectToCheckout', price);
        return stripe.redirectToCheckout({
          mode:'subscription',
          lineItems:[{ price: price, quantity: 1 }],
          successUrl: urls.successUrl,
          cancelUrl: urls.cancelUrl
        });
      })
      .catch(function(err){
        console.warn('[stripe] Stripe.js failed, falling back to Checkout Link', err && err.message);
        if (link) { window.location.href = link; }
        else { alert('Unable to load Stripe right now.'); }
      });
  }

  // Wire buttons
  var btns=document.querySelectorAll('.btn-checkout');
  for (var i=0;i<btns.length;i++) btns[i].addEventListener('click', onCheckout);

  // ---- Success/Cancel modal ----
  var wrap=document.getElementById('checkout-status');
  var icon=document.getElementById('status-icon');
  var title=document.getElementById('status-title');
  var text=document.getElementById('status-text');
  var closeBtn=document.getElementById('status-close');
  var lastFocus=null;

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
    lastFocus=document.activeElement;
    wrap.classList.add('show'); // minimal page uses .show; full page uses flex/hidden — both OK (Close button still works)
    if(closeBtn) closeBtn.focus();
    document.addEventListener('keydown', function esc(e){ if(e.key==='Escape'){ closeModal(); document.removeEventListener('keydown', esc); } });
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
  if (wrap) wrap.addEventListener('click', function(e){ if(e.target && e.target.getAttribute('data-close')==='backdrop'){ closeModal(); } });
})();

