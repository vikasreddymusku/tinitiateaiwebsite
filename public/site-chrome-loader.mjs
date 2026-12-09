import {contactMarkup,footerMarkup} from './site-chrome.mjs';
// Chrome only. Do not alter Academy navigation, modules, dashboard links, scripts or access.
function mount(){
 if(!document.body)return;
 if(!document.getElementById('tia-contact-strip')){
  const bar=document.createElement('div');bar.id='tia-contact-strip';bar.innerHTML=contactMarkup();
  const legacy=document.querySelector('.sql-contact-strip, .master-contact-strip, .master-contact-bar');
  if(legacy)legacy.replaceWith(bar);else document.body.prepend(bar);
 }
 if(!document.getElementById('tia-site-footer')){
  const footer=document.createElement('footer');footer.id='tia-site-footer';footer.innerHTML=footerMarkup();
  const sql=document.getElementById('sql-site-footer');
  if(sql){sql.replaceChildren(footer);return;}
  const legacy=document.querySelector('footer.site-footer, footer.sql-footer, footer:has([data-footer-phones])');
  if(legacy)legacy.replaceWith(footer);else document.body.append(footer);
 }
}
// Wait for the legacy SQL/Python chrome and other deferred scripts to initialize.
if(document.readyState==='complete')mount();else window.addEventListener('load',mount,{once:true});
