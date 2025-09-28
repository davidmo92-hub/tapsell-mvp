(function(){
  var y=document.getElementById("year"); if(y) y.textContent=(new Date()).getFullYear();

  var STRIPE_PK="pk_test_51SBVkSQnj3mUPguDMRtq3VYqUkk1wndW1ViPVvurQQPqlYGtDujFZxdBl8R1BLy1QPjNwXt6U4YLvIxIiQWTnvsp00ryyZawXM";

  function loadStripe(){
    return new Promise(function(resolve,reject){
      if(window.Stripe) return resolve(window.Stripe);
      var s=document.createElement("script"); s.src="https://js.stripe.com/v3"; s.async=true;
      s.onload=function(){ resolve(window.Stripe); };
      s.onerror=function(){ reject(new Error("Failed to load Stripe.js")); };
      document.head.appendChild(s);
    });
  }
  function urls(){ var base=location.origin+location.pathname; return {successUrl:base+"#success", cancelUrl:base+"#canceled"}; }
  function onCheckout(e){
    e.preventDefault();
    var price=this.getAttribute("data-price");
    if(!price){ alert("Missing price ID"); return; }
    if(!/^https?:/.test(location.protocol)){ alert("Run on http(s). Deploy or use a local server."); return; }
    var u=urls();
    loadStripe().then(function(S){
      var stripe=S(STRIPE_PK);
      return stripe.redirectToCheckout({ mode:"subscription", lineItems:[{price:price,quantity:1}], successUrl:u.successUrl, cancelUrl:u.cancelUrl });
    }).catch(function(err){ console.error(err); alert("Unable to load Stripe right now."); });
  }
  var btns=document.querySelectorAll(".btn-checkout");
  for(var i=0;i<btns.length;i++) btns[i].addEventListener("click", onCheckout);

  var wrap=document.getElementById("checkout-status"), icon=document.getElementById("status-icon"), title=document.getElementById("status-title"), text=document.getElementById("status-text"), closeBtn=document.getElementById("status-close");
  var lastFocus=null;
  function openModal(kind){
    icon.innerHTML=""; icon.style.background = kind==="success" ? "rgba(52,211,153,.15)" : "rgba(245,158,11,.15)";
    if(kind==="success"){ title.textContent="Payment Successful"; text.textContent="Thanks! (Stripe test payment)"; icon.innerHTML='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 7L9 18l-5-5" stroke="#34d399" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
    else { title.textContent="Checkout Canceled"; text.textContent="No charge made. Try again anytime."; icon.innerHTML='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 6l12 12M18 6L6 18" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round"/></svg>'; }
    lastFocus=document.activeElement; wrap.classList.add("show"); closeBtn && closeBtn.focus();
  }
  function closeModal(){ wrap.classList.remove("show"); if(lastFocus && lastFocus.focus) lastFocus.focus(); history.replaceState(null,"",location.pathname); }
  window.addEventListener("hashchange", function(){ if(location.hash==="#success") openModal("success"); else if(location.hash==="#canceled") openModal("canceled"); });
  document.addEventListener("DOMContentLoaded", function(){ if(location.hash==="#success") openModal("success"); else if(location.hash==="#canceled") openModal("canceled"); });
  closeBtn && closeBtn.addEventListener("click", closeModal);
  wrap && wrap.addEventListener("click", function(e){ if(e.target && e.target.getAttribute("data-close")==="backdrop"){ closeModal(); } });
})();