/* One booking form shared by every Outland Guides page. */
(function () {
  const markup = "<div id=\"inquiry-modal\" class=\"fixed inset-0 z-50 hidden items-center justify-center p-4 sm:p-6\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"inquiry-title\"><div data-close-modal class=\"absolute inset-0 bg-black/75 backdrop-blur-sm\"></div><div class=\"drawer-enter relative max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#111925] shadow-2xl\"><button data-close-modal class=\"absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white\" aria-label=\"Close inquiry form\"><i data-lucide=\"x\" class=\"h-5 w-5\"></i></button><div class=\"border-b border-white/10 px-6 py-7 sm:px-9\"><h2 id=\"inquiry-title\" class=\"pr-9 text-3xl font-black text-white\">Tell us where you want to go.</h2><p class=\"mt-2 text-sm text-white/60\">We’ll review your objective and send the right next step—not an automated pitch.</p></div><form id=\"inquiry-form\" toolname=\"inquire_about_expedition\" tooldescription=\"Prepare a trip inquiry for the traveler to review and send to Outland Guides. This does not reserve a place or take payment.\" method=\"post\" action=\"https://formspree.io/f/meaawnoq\" class=\"grid gap-5 px-6 py-7 sm:grid-cols-2 sm:px-9\"><label class=\"text-xs font-bold uppercase tracking-wider text-white/65\">Full Name<input required name=\"name\" toolparamdescription=\"Full name of the person requesting a reply.\" autocomplete=\"name\" type=\"text\" class=\"mt-2 w-full rounded-lg border border-white/15 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-summit\" placeholder=\"Your name\" /></label><label class=\"text-xs font-bold uppercase tracking-wider text-white/65\">Email Address<input required name=\"email\" toolparamdescription=\"Email address where the traveler wants to receive a reply.\" autocomplete=\"email\" type=\"email\" class=\"mt-2 w-full rounded-lg border border-white/15 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-summit\" placeholder=\"you@example.com\" /></label><label class=\"text-xs font-bold uppercase tracking-wider text-white/65\">Selected Expedition<select id=\"expedition-select\" required name=\"expedition\" toolparamdescription=\"Expedition or trip the traveler is asking about.\" class=\"mt-2 w-full rounded-lg border border-white/15 bg-[#111925] px-4 py-3 text-sm text-white outline-none focus:border-summit\"><option>Mount Kilimanjaro</option><option>Volcán de Fuego</option><option>Mount Kilimanjaro + Wildlife Safari Add-On</option><option>Wildlife Safari</option><option>Custom Expedition</option><option>General Inquiry</option></select></label><label class=\"text-xs font-bold uppercase tracking-wider text-white/65\">Target Travel Window<input required name=\"window\" toolparamdescription=\"Preferred travel dates or approximate season. Enter Flexible if undecided.\" type=\"text\" class=\"mt-2 w-full rounded-lg border border-white/15 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-summit\" placeholder=\"e.g., January–February 2027\" /></label><label class=\"sm:col-span-2 text-xs font-bold uppercase tracking-wider text-white/65\">Group Size<select id=\"inquiry-group-size\" required name=\"group_size\" toolparamdescription=\"Total number of travelers, including the person inquiring if they are going.\" class=\"mt-2 w-full rounded-lg border border-white/15 bg-[#111925] px-4 py-3 text-sm text-white outline-none focus:border-summit\"><option value=\"\">Select your group size</option><option value=\"1\">1 person</option><option value=\"2\">2 people</option><option value=\"3\">3 people</option><option value=\"4\">4 people</option><option value=\"5\">5 people</option><option value=\"6\">6 people</option><option value=\"7\">7 people</option><option value=\"8\">8 people</option><option value=\"9\">9 people</option><option value=\"10\">10 people</option><option value=\"11\">11 people</option><option value=\"12\">12 people</option><option value=\"13\">13 people</option><option value=\"14\">14 people</option><option value=\"15\">15 people</option><option value=\"16\">16 people</option><option value=\"17\">17 people</option><option value=\"18\">18 people</option><option value=\"19\">19 people</option><option value=\"20\">20 people</option><option value=\"21+\">21+ people</option><option value=\"Not sure yet\">Not sure yet</option></select></label><label class=\"sm:col-span-2 text-xs font-bold uppercase tracking-wider text-white/65\">Notes / Questions<textarea name=\"notes\" toolparamdescription=\"Optional questions and trip preferences. Exclude payment and sensitive personal details.\" rows=\"4\" class=\"mt-2 w-full resize-none rounded-lg border border-white/15 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-summit\" placeholder=\"Tell us about your trip, questions, or anything else we should know.\"></textarea></label><div class=\"sm:col-span-2 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center\"><p class=\"max-w-xs text-xs leading-relaxed text-white/45\">Your inquiry goes directly to Outland Guides. We will follow up personally.</p><button type=\"submit\" class=\"inline-flex items-center gap-2 rounded-full bg-summit px-6 py-3.5 text-xs font-black uppercase tracking-[.12em] text-white shadow-ember transition hover:bg-orange-700\">Send Inquiry <i data-lucide=\"send\" class=\"h-4 w-4\"></i></button></div></form></div></div>";
  const endpoint = 'https://formspree.io/f/meaawnoq';
  // Only these fixed categories may leave the inquiry form for analytics.
  const expeditionCodes = new Map([
    ['Mount Kilimanjaro', 'kilimanjaro'],
    ['Volcán de Fuego', 'fuego'],
    ['Mount Kilimanjaro + Wildlife Safari Add-On', 'kilimanjaro_safari'],
    ['Wildlife Safari', 'safari'],
    ['Custom Expedition', 'custom'],
    ['General Inquiry', 'general']
  ]);
  let modal, previousFocus;
  function prepareForm(form) {
    const status = document.createElement('p');
    status.dataset.deliveryStatus = '';
    status.className = 'sm:col-span-2 text-sm leading-relaxed text-white';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.hidden = true;
    form.append(status);
    const privacy=document.createElement("p");privacy.className="policy-form-note";privacy.innerHTML='We use your details to respond and plan your trip. Read our <a href="/privacy-terms#privacy">Privacy Policy</a> and <a href="/privacy-terms#terms">Booking Terms</a>. An inquiry does not reserve or charge for a trip.';form.append(privacy);
  }
  function deliver(event) {
    const form = event.target;
    if (!form.matches('#inquiry-form, #contact-form')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const delivery = sendInquiry(form, event.agentInvoked);
    if (event.agentInvoked && typeof event.respondWith === 'function') {
      event.respondWith(delivery);
    }
  }
  async function sendInquiry(form, agentInvoked) {
    if (form.dataset.sending === 'true') return {status: 'sending'};
    const status = form.querySelector('[data-delivery-status]');
    const button = form.querySelector('button[type="submit"]');
    const originalLabel = button.innerHTML;
    const data = new FormData(form);
    const expedition = data.get('expedition') || data.get('interest') || 'General Inquiry';
    data.set('expedition', expedition);
    data.set('travel_window', data.get('travel_window') || data.get('window') || 'Flexible');
    data.set('message', data.get('message') || data.get('notes') || '');
    data.set('source_page', window.location.origin + window.location.pathname);
    data.set('form_type', form.id === 'contact-form' ? 'Contact page' : 'Expedition inquiry');
    data.set('_subject', 'Outland Guides inquiry: ' + expedition);
    form.dataset.sending = 'true';
    form.setAttribute('aria-busy', 'true');
    button.disabled = true;
    button.textContent = 'Sending…';
    status.hidden = false;
    status.textContent = 'Sending your inquiry…';
    try {
      const response = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        const reason = Array.isArray(result.errors) ? result.errors.map(error => error.message).filter(Boolean).join(' ') : '';
        throw new Error(reason || 'Your inquiry could not be sent. Please try again or email info@outlandguides.com.');
      }
      // Resetting an active WebMCP form before its response settles cancels the invocation.
      if (agentInvoked) setTimeout(() => form.reset(), 0);
      else form.reset();
      status.textContent = 'Thanks—your inquiry has been sent. We will be in touch personally.';
      // Only count a direct success from Formspree. Tracking must never change delivery feedback.
      if (!response.redirected) {
        try {
          window.outlandTrack?.('generate_lead', {
            form_name: form.id === 'contact-form' ? 'contact' : 'expedition_inquiry',
            expedition: expeditionCodes.get(expedition) || 'other'
          });
        } catch {}
      }
      return {status: 'sent', message: 'Outland Guides received the inquiry. No booking or payment was made.'};
    } catch (error) {
      status.textContent = error instanceof TypeError ? 'We could not confirm delivery. Your details are still here. Please check your connection and try again, or email info@outlandguides.com.' : error.message;
      // Do not return private fields or third-party response text to an agent.
      return {status: 'unconfirmed', message: 'Delivery could not be confirmed. Ask the traveler to review the form.'};
    } finally {
      delete form.dataset.sending;
      form.removeAttribute('aria-busy');
      button.disabled = false;
      button.innerHTML = originalLabel;
    }
  }
  function close() {
    if (!modal) return;
    const activeForm = CSS.supports('selector(:tool-form-active)') && modal.querySelector('form:tool-form-active');
    if (activeForm && !activeForm.dataset.sending) activeForm.reset();
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.classList.remove('modal-open', 'overflow-hidden');
    previousFocus?.focus();
  }
  function open(trigger) {
    if (modal.classList.contains('hidden')) previousFocus = trigger || document.activeElement;
    const selected = modal.querySelector('[name="expedition"]');
    const requested = trigger?.hasAttribute('data-custom-inquiry') ? 'Custom Expedition' : trigger?.dataset.expedition;
    if (requested) {
      const options = [...selected.options];
      const match = options.find(option => option.value === requested) || options.find(option => requested.includes(option.value) || option.value.includes(requested));
      if (match) selected.value = match.value;
    }
    if (trigger?.dataset.routeFinderSummary) modal.querySelector('[name="notes"]').value = trigger.dataset.routeFinderSummary;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    try { window.outlandTrack?.('inquiry_open', {form_name: 'expedition_inquiry', expedition: expeditionCodes.get(requested)}); } catch {}
    document.body.classList.add('modal-open');
    modal.querySelector('input')?.focus({preventScroll:true});
  }
  function initialize() {
    // Keep the homepage's existing registration and any values entered before this script loads.
    if (!document.getElementById('inquiry-modal')) document.body.insertAdjacentHTML('beforeend', markup);
    modal = document.getElementById('inquiry-modal');
    modal.dataset.sharedInquiry = 'ready';
    // Capture booking actions before older page-specific handlers can open another form.
    document.addEventListener('click', event => {
      const payment=event.target.closest('[data-book-route], [data-payment-link]');
      if(payment){
        event.preventDefault();
        event.stopImmediatePropagation();
        const query=payment.dataset.bookRoute?'?route='+encodeURIComponent(payment.dataset.bookRoute):'';
        window.location.href='/payments'+query;
        return;
      }
      const trigger = event.target.closest('[data-open-modal], [data-custom-inquiry], .mobile-book-cta');
      if (!trigger) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      open(trigger);
    }, true);
    modal.addEventListener('click', event => {
      if (event.target.closest('[data-close-modal]')) close();
    });
    document.addEventListener('keydown', event => {
      if (modal.classList.contains('hidden')) return;
      if (event.key === 'Escape') { event.preventDefault(); close(); }
      if (event.key === 'Tab') {
        const controls = [...modal.querySelectorAll('button,input,select,textarea,a[href]')].filter(el => !el.disabled);
        const first = controls[0], last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });
    document.querySelectorAll('#inquiry-form, #contact-form').forEach(prepareForm);
    // Agent-filled inquiries always wait for the traveler to review and click Send.
    const context = window.toolManager || document.modelContext;
    const eventTarget = context && 'ontoolactivated' in context ? context : window;
    eventTarget.addEventListener('toolactivated', ({ toolName }) => {
      const form = [...document.forms].find(el => el.getAttribute('toolname') === toolName);
      if (!form?.matches('#inquiry-form, #contact-form') || form.dataset.sending) return;
      form.querySelector('[data-delivery-status]').hidden = true;
      if (form.id === 'inquiry-form') open();
      else if (!modal.classList.contains('hidden')) close();
    });
    document.querySelectorAll('[data-book-route] > span:last-child').forEach(label=>label.textContent='View payment options →');
    document.querySelectorAll('footer').forEach(footer=>{
      if(footer.querySelector('[data-payment-link]'))return;
      footer.insertAdjacentHTML('beforeend','<div class="mx-auto mt-6 max-w-7xl border-t border-white/10 pt-5"><a href="/payments" data-payment-link class="text-xs font-black uppercase tracking-[.12em] text-summit transition hover:text-[#D68456]">Make a Payment →</a><a href="/account" class="ml-6 text-xs font-black uppercase tracking-wider text-summit">My Trips / Sign In →</a></div>');
    });
    document.addEventListener('submit', deliver, true);
    window.lucide?.createIcons();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize);
  else initialize();
})();

