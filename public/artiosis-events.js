(function () {
  if (window.__artiosisEvents) return;
  window.__artiosisEvents = true;
  var dl = window.dataLayer = window.dataLayer || [];
  function send(event, params) { dl.push(Object.assign({event:event}, params || {})); }
  function review(form) { return form && form.querySelector('#requested-service')?.value === 'Complimentary Digital Business Review'; }
  var started = false;
  document.addEventListener('focusin', function (e) {
    if (!started && e.target.closest('#inquiry') && e.target.matches('input:not([type=hidden]),textarea,select')) {
      started = true; send('form_start', {form_id:'inquiry'});
    }
  });
  document.addEventListener('reset', function(e) { if(e.target.id==='inquiry') started=false; });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.startsWith('mailto:')) { send('contact_click',{method:'email'}); send('email_click'); }
    else if (/^https:\/\/(wa\.me|(?:www\.)?whatsapp\.com)\//i.test(href)) send('whatsapp_click');
    else if (/^https:\/\/(?:www\.)?instagram\.com\//i.test(href)) send('contact_click',{method:'instagram'});
    else if (/^https:\/\/(?:www\.)?linkedin\.com\//i.test(href)) send('contact_click',{method:'linkedin'});
    if (a.matches('.offer-cta')) send('package_select',{package_name:a.closest('.offer')?.querySelector('h3')?.textContent.trim() || 'website package'});
    if (a.matches('.btn,.cta') && /#(?:contact|pricing|website-quote|website-packages)$/.test(href)) send('cta_click',{cta_label:a.textContent.trim().slice(0,80)});
    if (/^\/(?:work(?:-[a-z-]+)?\.html|case-studies\/)/.test(href)) send('portfolio_click',{destination:href.split(/[?#]/)[0]});
  }, true);
  document.addEventListener('inquiry-accepted', function (e) {
    var f = e.target;
    if (!f || f.id !== 'inquiry') return;
    var service = f.querySelector('#service')?.value || '';
    send('generate_lead',{form_id:'inquiry',service:service,lead_type:review(f)?'digital_review':'project'});
    if(review(f)) send('review_request',{form_id:'inquiry'});
  });
})();