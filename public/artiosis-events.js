(function () {
  if (window.__artiosisEvents) return;
  window.__artiosisEvents = true;
  var dl = window.dataLayer = window.dataLayer || [];
  function send(event, params) { dl.push(Object.assign({event:event}, params || {})); }
  // Route new engagement events to the existing GA4 destination without adding another Google tag.
  function engagement(event, params) {
    var payload = Object.assign({send_to:'G-F4W9JGFW96'}, params || {});
    if (typeof window.gtag === 'function') window.gtag('event', event, payload);
    else (function(){ dl.push(arguments); })('event',event,payload);
  }
  function review(form) { return form && form.querySelector('#requested-service')?.value === 'Complimentary Digital Business Review'; }
  // GA4 enhanced measurement already records form_start; avoid a second manual event.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.startsWith('mailto:')) { send('contact_click',{method:'email'}); engagement('email_click'); }
    else if (/^https:\/\/(wa\.me|(?:www\.)?whatsapp\.com)\//i.test(href)) send('whatsapp_click');
    else if (/^https:\/\/(?:www\.)?instagram\.com\//i.test(href)) send('contact_click',{method:'instagram'});
    else if (/^https:\/\/(?:www\.)?linkedin\.com\//i.test(href)) send('contact_click',{method:'linkedin'});
    if (a.matches('.offer-cta')) engagement('package_select',{package_name:a.closest('article')?.querySelector('h3')?.textContent.trim() || (a.dataset.offer || '').split(',')[0] || 'website package'});
    if (a.matches('.btn,.cta') && /#(?:contact|pricing|website-quote|website-packages)$/.test(href)) engagement('cta_click',{cta_label:a.textContent.trim().slice(0,80)});
    if (/^\/(?:work(?:-[a-z-]+)?\.html|case-studies\/)/.test(href)) engagement('portfolio_click',{destination:href.split(/[?#]/)[0]});
  }, true);
  document.addEventListener('inquiry-accepted', function (e) {
    var f = e.target;
    if (!f || f.id !== 'inquiry') return;
    var service = f.querySelector('#service')?.value || '';
    send('generate_lead',{form_id:'inquiry',service:service,lead_type:review(f)?'digital_review':'project'});
    if(review(f)) send('review_request',{form_id:'inquiry'});
  });
})();