import { footerMarkup } from '../../public/site-chrome.mjs';
/** The same trusted static markup is used in standalone Academy pages. */
export function SiteFooter(){return <footer id="tia-site-footer" dangerouslySetInnerHTML={{__html:footerMarkup()}}/>;}
