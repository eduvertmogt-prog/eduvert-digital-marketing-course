/**
 * Analytics and ad tracking for eduvert.co: Google Tag Manager, Google Analytics 4, Microsoft Clarity and the
 * Meta Pixel (IDs supplied by EduVert, Dec 2026). The Search Console verification tag is in app/layout.tsx metadata.
 *
 * Plain words: one small script in <head> loads the four trackers on real visitor pages only. It skips local
 * development (localhost), the editor and admin pages, and any page shown inside the editor's preview frame, so staff
 * edits and test visits never count as visitors.
 *
 * GA4 is loaded directly here. If GA4 is also set up as a tag inside the GTM container, remove one of the two, or
 * every page view is counted twice.
 */
const GTM_ID = "GTM-NT2R86D"
const GA4_ID = "G-3E882L9NE0"
const CLARITY_ID = "h67bgglwot"
const META_PIXEL_ID = "179519520621149"

const bootstrap = `(function(w,d){
var h=w.location.hostname,p=w.location.pathname;
if(h==="localhost"||h==="127.0.0.1"||h==="[::1]")return;
if(/^\\/(edit|admin|api|media)(\\/|$)/.test(p))return;
try{if(w.self!==w.top)return}catch(e){return}
function load(src){var s=d.createElement("script");s.async=true;s.src=src;d.head.appendChild(s)}
w.dataLayer=w.dataLayer||[];
w.gtag=function(){w.dataLayer.push(arguments)};
w.dataLayer.push({"gtm.start":new Date().getTime(),event:"gtm.js"});
load("https://www.googletagmanager.com/gtm.js?id=${GTM_ID}");
load("https://www.googletagmanager.com/gtag/js?id=${GA4_ID}");
w.gtag("js",new Date());
w.gtag("config","${GA4_ID}");
w.clarity=w.clarity||function(){(w.clarity.q=w.clarity.q||[]).push(arguments)};
load("https://www.clarity.ms/tag/${CLARITY_ID}");
if(!w.fbq){var n=w.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!w._fbq)w._fbq=n;n.push=n;n.loaded=true;n.version="2.0";n.queue=[];
load("https://connect.facebook.net/en_US/fbevents.js")}
w.fbq("init","${META_PIXEL_ID}");
w.fbq("track","PageView");
})(window,document);`

/** In <head>: starts the trackers (see above). */
export function TrackingScripts() {
  return <script id="eduvert-tracking" dangerouslySetInnerHTML={{ __html: bootstrap }} />
}

/** First thing in <body>: the GTM and Meta Pixel fallbacks for visitors without JavaScript. */
export function TrackingNoScript() {
  return (
    <noscript>
      <iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} title="Google Tag Manager" />
      <img height="1" width="1" style={{ display: "none" }} alt="" src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`} />
    </noscript>
  )
}
