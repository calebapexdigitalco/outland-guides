/* Google Analytics is optional. No Google tag, cookies or queued events before opt-in. */
(() => {
  'use strict';
  const id = 'G-59PSXRJV06';
  if (location.origin !== 'https://outlandguides.com' || window.outlandTrack) return;
  const canonical = document.querySelector('link[rel="canonical"]')?.href;
  if (!canonical || new URL(canonical).origin !== location.origin) return;

  const preference = 'outland.analytics.v1';
  const receipts = 'outland.analytics.receipts';
  const lifetime = 180 * 86400;
  const disabled = 'ga-disable-' + id;
  const pageTrip = new Map([['/kilimanjaro','kilimanjaro'], ['/safari','safari'], ['/volcan-de-fuego','fuego']]).get(new URL(canonical).pathname);
  const trips = new Map([
    ['Mount Kilimanjaro','kilimanjaro'], ['Wildlife Safari','safari'], ['Volcán de Fuego','fuego'],
    ['Mount Kilimanjaro + Wildlife Safari Add-On','kilimanjaro_safari'], ['Custom / Private Expedition','custom']
  ]);
  const categories = new Set([...trips.values(), 'general', 'other']);
  const routes = new Map([
    ['Machame 6-Day','machame-6'], ['Machame 7-Day','machame-7'], ['Lemosho 6-Day','lemosho-6'],
    ['Lemosho 7-Day','lemosho-7'], ['Marangu 5-Day','marangu-5'], ['Marangu 6-Day','marangu-6'],
    ['Shared five-person cabin','fuego-shared'], ['Private two-person cabin','fuego-private'],
    ['3-Day Ngorongoro Safari','safari-3'], ['4-Day Serengeti Safari','safari-4']
  ]);
  const routeIds = new Set(routes.values());
  const paymentTypes = new Map([['Deposit','deposit'], ['Remaining balance','balance'], ['Full payment','full']]);
  const events = new Set(['inquiry_open','form_start','generate_lead','click_to_call','email_click',
    'view_pricing','route_finder_complete','trip_request','begin_checkout','purchase']);
  const adsOff = {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};
  let enabled = false;
  let loaded = false;
  let current;
  let seen = [];

  function savedChoice() {
    try {
      const record = JSON.parse(localStorage.getItem(preference));
      if (record?.until > Date.now() && typeof record.allow === 'boolean') return record.allow;
    } catch { /* Storage may be disabled. */ }
    return null;
  }

  function firstReceipt(key) {
    if (typeof key !== 'string' || !/^og_[a-f0-9]{32}$/.test(key)) return false;
    try {
      const saved = JSON.parse(localStorage.getItem(receipts));
      if (Array.isArray(saved)) seen = [...new Set([...seen, ...saved])];
    } catch {}
    if (seen.includes(key)) return false;
    seen = [...seen.slice(-49), key];
    try { localStorage.setItem(receipts, JSON.stringify(seen)); } catch {}
    return true;
  }

  // Canonical addresses exclude private links, Stripe session IDs and query strings.
  // Only send a referring origin. The Stripe return is part of the original trip.
  let referrer = '';
  try {
    const source = new URL(document.referrer);
    if (/^https?:$/.test(source.protocol) && !/(^|\.)stripe\.com$/.test(source.hostname)) referrer = source.origin + '/';
  } catch {}
  const page = {page_location:canonical, page_referrer:referrer, page_title:document.title};
  function tag() { window.dataLayer.push(arguments); }

  window.outlandTrack = function (event, data = {}) {
    if (!enabled || !events.has(event) || !data) return;
    try {
      // Never forward raw form data, link text, guest IDs, quiz answers or URL values.
      const params = {...page, send_to:id};
      const expedition = trips.get(data.expedition) || (categories.has(data.expedition) ? data.expedition : pageTrip);
      const route = routes.get(data.route) || (routeIds.has(data.route) ? data.route : undefined);
      if (expedition) params.expedition = expedition;
      if (route) params.route = route;
      if (['contact','expedition_inquiry'].includes(data.form_name)) {
        params.inquiry_form = data.form_name;
        params.form_name = data.form_name;
      }
      if (event === 'begin_checkout' || event === 'purchase') {
        const category = paymentTypes.get(data.payment_type);
        if (!category || !expedition || data.currency !== 'USD' || !Number.isFinite(data.value)
            || data.value < 0.5 || data.value > 100000) return;
        if (event === 'purchase') {
          if (!firstReceipt(data.transaction_id)) return;
          params.transaction_id = data.transaction_id;
        }
        params.payment_category = category;
        params.currency = 'USD';
        params.value = data.value;
        params.items = [{item_id:route || expedition, item_name:route || expedition,
          item_category:expedition, item_variant:category, quantity:1, price:data.value}];
      }
      tag('event',event,params);
    } catch { /* A blocked analytics tag must not affect guest actions. */ }
  };

  function enable() {
    if (enabled) return;
    window[disabled] = false;
    window.dataLayer = window.dataLayer || [];
    if (!loaded) {
      tag('consent','default',{...adsOff, analytics_storage:'denied'});
      tag('set','ads_data_redaction',true);
      tag('set',{...page, allow_google_signals:false, allow_ad_personalization_signals:false,
        cookie_expires:lifetime, cookie_update:false});
    }
    tag('consent','update',{...adsOff, analytics_storage:'granted'});
    if (!loaded) {
      tag('js',new Date());
      // Standard Google tag setup sends the page view on initial configuration.
      tag('config',id,page);
      const script = document.createElement('script');
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.append(script);
      loaded = true;
    }
    enabled = true;
    if (document.querySelector('[data-tab="pricing"][aria-selected="true"]')) window.outlandTrack('view_pricing');
  }

  function disable() {
    enabled = false;
    window[disabled] = true;
    if (loaded) tag('consent','update',{...adsOff, analytics_storage:'denied'});
    seen = [];
    try {
      localStorage.removeItem(receipts);
      for (const name of ['_ga', '_ga_' + id.slice(2)]) {
        for (const domain of ['', '; Domain=outlandguides.com']) {
          document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax' + domain;
        }
      }
    } catch {}
  }

  const options = document.querySelector('[data-cookie-settings]');
  const banner = document.createElement('aside');
  banner.id = 'analytics-choice';
  banner.hidden = true;
  banner.setAttribute('aria-label','Analytics cookie settings');
  banner.innerHTML = '<div><strong>Help us improve trip planning</strong><p>May we use Google Analytics cookies to see which trips people explore, how they contact us and what they book? <a href="/privacy-terms#choices">Privacy details</a></p></div>' +
    '<div class="choice-buttons"><button type="button" data-choice="no">Decline</button><button type="button" data-choice="yes">Allow analytics</button></div>';
  document.body.append(banner);
  let editing = false;
  function apply(choice) {
    current = choice;
    banner.hidden = choice !== null;
    if (choice === true) enable();
    else disable();
    if (options) options.setAttribute('aria-expanded',String(!banner.hidden));
  }
  if (options) {
    options.hidden = false;
    options.setAttribute('aria-controls',banner.id);
    options.addEventListener('click',() => {
      editing = true;
      banner.hidden = false;
      options.setAttribute('aria-expanded','true');
      banner.querySelector(current ? '[data-choice="yes"]' : '[data-choice="no"]').focus({preventScroll:true});
    });
  }
  banner.addEventListener('click',e => {
    const choice = e.target.closest('[data-choice]');
    if (!choice) return;
    const allow = choice.dataset.choice === 'yes';
    try { localStorage.setItem(preference, JSON.stringify({allow, until:Date.now()+lifetime*1000})); } catch {}
    apply(allow);
    if (editing) options.focus({preventScroll:true});
    editing = false;
  });
  window.addEventListener('storage',e => { if (e.key === preference || e.key === null) apply(savedChoice()); });
  window.addEventListener('pageshow',e => { if (e.persisted) apply(savedChoice()); });
  apply(savedChoice());

  // Contact clicks are intent, not confirmed leads. Never send the recipient or link URL.
  window.addEventListener('click',e => {
    const link = e.target.closest?.('a[href]');
    if (link?.protocol === 'tel:') window.outlandTrack('click_to_call');
    if (link?.protocol === 'mailto:') window.outlandTrack('email_click');
  },true);
  const started = new WeakSet();
  document.addEventListener('input', e => {
    const form = e.target.closest('#contact-form, #inquiry-form');
    if (!enabled || !form || started.has(form)) return;
    started.add(form);
    window.outlandTrack('form_start',{form_name:form.id === 'contact-form' ? 'contact' : 'expedition_inquiry'});
  },true);
  document.addEventListener('reset',e => started.delete(e.target),true);
})();
