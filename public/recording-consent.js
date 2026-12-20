(function(){
  'use strict';
  var key='artiosis-recording-consent-v1', choice=null, loaded=false;
  try{choice=localStorage.getItem(key)}catch(e){}
  document.querySelectorAll('form').forEach(function(f){f.setAttribute('data-clarity-mask','true')});
  function start(){
    if(loaded||choice!=='allow')return;
    loaded=true;
    window.clarity=window.clarity||function(){(window.clarity.q=window.clarity.q||[]).push(arguments)};
    window.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'granted'});
    var tag=document.createElement('script');tag.async=true;tag.src='https://www.clarity.ms/tag/zw2ddh0cuu';document.head.appendChild(tag);
  }
  function save(value){
    var revoke=loaded&&value==='decline';
    choice=value;try{localStorage.setItem(key,value)}catch(e){}
    panel.hidden=true;
    if(revoke){
      window.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'denied'});
      location.reload();return;
    }
    start();
  }
  var style=document.createElement('style');
  style.textContent='#recording-consent[hidden]{display:none!important}#recording-consent{position:fixed;left:16px;bottom:16px;z-index:10000;width:min(340px,calc(100vw - 32px));padding:16px;background:#fff;color:#1d2624;border:1px solid #d4dfda;border-radius:12px;box-shadow:0 6px 30px #0002;font:14px/1.5 system-ui,sans-serif;box-sizing:border-box}#recording-consent p{margin:0 0 12px;color:inherit}#recording-consent .recording-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#recording-consent button{font:inherit;min-height:44px;padding:8px 15px;border:1px solid #263e36;border-radius:6px;background:#fff;color:#263e36;cursor:pointer}#recording-consent a{color:#263e36;text-decoration:underline}#recording-consent button:hover,#recording-consent button:focus-visible{background:#eef4f1}#recording-preferences{display:block;margin:10px auto;font:inherit;background:none;border:0;color:inherit;text-decoration:underline;cursor:pointer;min-height:44px}';
  document.head.appendChild(style);
  var panel=document.createElement('section');panel.id='recording-consent';panel.setAttribute('aria-label','Optional website recording preferences');panel.hidden=choice!==null;
  panel.innerHTML='<p><strong>Optional website analytics</strong></p><p>Allow optional interaction recordings and heatmaps to help us improve this website. Form input and text are masked. <a href="/privacy-policy.html">Privacy policy</a></p><div class="recording-actions"><button type="button" data-choice="allow">Allow</button><button type="button" data-choice="decline">Decline</button></div>';
  document.body.appendChild(panel);
  panel.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){save(b.dataset.choice)})});
  var preferences=document.createElement('button');preferences.id='recording-preferences';preferences.type='button';preferences.textContent='Recording preferences';preferences.addEventListener('click',function(){panel.hidden=false;panel.querySelector('button').focus()});
  (document.querySelector('footer')||document.body).appendChild(preferences);
  // Do not obstruct the enquiry form while it is in use.
  var form=document.getElementById('inquiry');
  if(form){form.addEventListener('focusin',function(){panel.hidden=true});}
  start();
})();