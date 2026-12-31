(async function(){
 'use strict';
 const root=document.getElementById('customer-portal');if(!root)return;
 const legacy=new URLSearchParams(location.hash.slice(1)).has('payment');if(legacy){root.hidden=true;return;}
 document.querySelectorAll('main > section').forEach(el=>el.hidden=true);
 const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);
 let state={},csrf='',includeRemoved=false,busy=false;
 const h=(tag,text,className)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(className)e.className=className;return e;};
 async function api(action,data){const r=await fetch('/api/booking/'+action,{method:data?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json',...(data?{'Content-Type':'application/json','X-CSRF-Token':csrf}:{})},...(data?{body:JSON.stringify(data)}:{})});const result=await r.json();if(!r.ok)throw Error(result.error||'Please try again.');return result;}
 function trackGuestAction(event,fields){
   if (state.team || !fields) return;
   try { window.outlandTrack?.(event,fields); }
   catch { /* An unavailable tracker must never interrupt a booking or checkout. */ }
 }
 function status(text){document.getElementById('portal-status').textContent=text;}
 function button(text,fn,secondary=false){const b=h('button',text,secondary?'secondary':'');b.type='button';b.onclick=async()=>{if(busy)return;busy=true;b.disabled=true;status('');try{await fn();}catch(e){status(e.message);}finally{busy=false;b.disabled=false;}};return b;}
 root.innerHTML='<h1>Every step.<br><span style="color:#A5592E">One place.</span></h1><p class="intro">Choose your expedition, plan with our team, and keep your bookings, payments, and conversations together.</p><p id="portal-status" class="portal-status" role="status" aria-live="polite">Loading your account…</p><div id="portal-content"></div>';
 const content=document.getElementById('portal-content');
 async function init(){state=await api('session');csrf=state.csrf;window.dispatchEvent(new CustomEvent('outland:account-changed',{detail:state}));content.replaceChildren();status('');if(!state.user){if(location.pathname.startsWith('/payments')||sessionStorage.getItem('outland-booking-draft'))showPlanner();else login();return;}const toolbar=h('div',undefined,'toolbar');toolbar.append(h('p',state.user.email,'muted'),button('Sign out',async()=>{await api('logout',{});await init();},true));content.append(toolbar);if(state.team)content.append(h('p','Expedition desk · owner access','eyebrow'));const params=new URLSearchParams(location.search);if(params.has('session_id')&&params.has('booking')){try{const r=await api('verify-payment',{booking_id:params.get('booking'),session_id:params.get('session_id')});
   if (r.paid === true) trackGuestAction('purchase',r.analytics);
   status(r.paid?'Payment received. Your booking balance has been updated.':'Payment is not yet confirmed. Contact us before paying again.');}catch(e){status(e.message);}history.replaceState(null,'',location.pathname+'?booking='+encodeURIComponent(params.get('booking')));}
 const a=h('div',undefined,'actions');a.append(button('Plan a trip',()=>{setView('');showPlanner();}),button(state.team?'Bookings':'My trips',()=>{setView('');return listBookings();},true),button('Account & profile',()=>{setView('profile');showProfile();},true));content.append(a);if(params.get('view')==='profile')showProfile();else{await listBookings();if(location.pathname.startsWith('/payments'))showPlanner();}}
 function login(){
   const card=h('section',undefined,'portal-card');
   card.id='login-card';
   card.innerHTML=`
     <h2>Sign in. Start planning.</h2>
     <p class="muted">We’ll email a one-time code. No password to remember. The same email keeps all your trips together.</p>
     <form id="login-email" toolname="prepare_outland_signin" tooldescription="Prepare the email field for My Trips sign-in. The traveler must choose Email my sign-in code and enter the code privately. Never ask for the code.">
       <label>Email address<input name="email" type="email" autocomplete="email" required maxlength="254" toolparamdescription="The traveler's email address for My Trips."></label>
       <button type="submit">Email my sign-in code</button>
     </form>
     <template><form id="login-code">
       <label>Eight-digit code<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{8}" maxlength="8" required></label>
       <button type="submit">Sign in</button>
     </form></template>`;
   content.append(card);
   const emailForm=card.querySelector('#login-email');
   const codeForm=card.querySelector('template').content.querySelector('form');
   let email='';
   emailForm.onsubmit=e=>{
     e.preventDefault();
     const b=emailForm.querySelector('button');
     b.disabled=true;
     const address=emailForm.email.value.trim();
     const request=api('send-code',{email:address}).then(r=>{
       email=address;
       status(r.message);
       if(!codeForm.isConnected)card.append(codeForm);
       codeForm.reset();
       codeForm.elements.code.focus();
       return 'The traveler must complete sign-in privately. Do not request the code.';
     }).catch(err=>{status(err.message);return 'The email could not be requested. Ask the traveler to review the form.';})
       .finally(()=>{b.disabled=false;});
     if(e.agentInvoked && typeof e.respondWith==='function')e.respondWith(request);
   };
   codeForm.onsubmit=async e=>{
     e.preventDefault();
     const b=codeForm.querySelector('button');
     b.disabled=true;
     try{await api('verify-code',{email,code:codeForm.elements.code.value.trim()});await init();}
     catch(err){status(err.message);}
     finally{b.disabled=false;}
   };
 }
 let list;
 async function listBookings(){
   const result=await api('list',{include_removed:includeRemoved});clearView();
   list=h('section');list.id='booking-list';const toolbar=h('div',undefined,'toolbar');
   toolbar.append(h('h2',state.team?'Expedition bookings':'My trips','trips-heading'));
   const label=h('label',undefined,'removed-filter'),checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.checked=includeRemoved;
   label.append(checkbox,document.createTextNode('Include removed trips'));toolbar.append(label);list.append(toolbar);content.append(list);
   checkbox.onchange=async()=>{includeRemoved=checkbox.checked;checkbox.disabled=true;try{await listBookings();}catch(error){checkbox.disabled=false;status(error.message);}};
   if(!result.bookings.length)list.append(h('div',includeRemoved?'No trips yet. Choose “Plan a trip” to request dates.':'Choose “Plan a trip” to request dates, or include removed trips to restore a previous request.','portal-card'));
   result.bookings.forEach(renderBooking);
 }
 function configureDateField(field){
   const now=Date.now();
   field.min=new Date(now).toISOString().slice(0,10);
   field.max=new Date(now+3*365*86400000).toISOString().slice(0,10);
 }
 function addDateConfirmation(actions,booking){
   async function confirmDates(startDate){
     await api('confirm',{booking_id:booking.id,start_date:startDate});
     await listBookings();
   }
   if(booking.start_date){
     actions.append(button('Confirm these dates',()=>confirmDates(booking.start_date)));
     return;
   }
   const form=h('form');
   const label=h('label','Agreed trip start date');
   const date=h('input');
   date.type='date';
   date.required=true;
   configureDateField(date);
   label.append(date);
   const submit=h('button','Confirm dates');
   submit.type='submit';
   form.append(label,submit);
   form.onsubmit=async event=>{
     event.preventDefault();
     submit.disabled=true;
     status('');
     try{await confirmDates(date.value);}
     catch(error){status(error.message);}
     finally{submit.disabled=false;}
   };
   actions.append(form);
 }
 function renderBooking(b){const removed=Boolean(Number(b.removed_at));const card=h('article',undefined,'portal-card'+(removed?' removed-booking':''));card.append(h('span',removed?(b.status==='withdrawn'?'Removed · request withdrawn':'Removed from view · trip not cancelled'):b.status==='confirmed'?'Dates confirmed · payments available':b.start_date?'Dates requested · awaiting confirmation':'Dates flexible · awaiting confirmation','badge'),h('h2',b.quote.expedition+' · '+b.quote.option),h('p',b.reference+' · '+(b.start_date||'Date to be arranged')+' · '+b.quote.travelers+' travelers','muted'));if(state.team)card.append(h('p',b.name+' · '+b.email,'muted'));card.append(h('p',money(b.balance)+' remaining','booking-total'),h('p','Trip total '+money(b.quote.total_amount)+' · Received '+money(b.received),'muted'));const progress=document.createElement('progress');progress.max=b.quote.total_amount;progress.value=b.received;progress.setAttribute('aria-label','Amount paid toward trip total');card.append(progress);const actions=h('div',undefined,'actions');if(!removed&&state.team&&b.status==='requested')addDateConfirmation(actions,b);if(!removed&&b.status==='confirmed'&&b.balance>0&&b.payments.every(p=>!Number(p.refunded))){const due=Math.max(0,b.quote.deposit_amount-b.received);const pay=async type=>{const r=await api('checkout',{booking_id:b.id,payment_type:type});const url=new URL(r.url);if(url.protocol!=='https:'||url.hostname!=='checkout.stripe.com')throw Error('Invalid checkout address.');
   trackGuestAction('begin_checkout',r.analytics);
   location.assign(r.url);};if(due>0)actions.append(button('Pay deposit · '+money(due),()=>pay('deposit')));actions.append(button(b.received>0?'Pay balance · '+money(b.balance):'Pay in full · '+money(b.balance),()=>pay(b.received>0?'balance':'full'),true));}card.append(actions);addBookingManagement(card,b,removed);if(b.payments.some(p=>Number(p.refunded)))card.append(h('p','This booking includes a refund. Contact our team below before arranging another payment.','muted'));if(!removed&&b.status!=='confirmed')card.append(h('p',b.start_date?'We will confirm availability with you here before enabling your deposit. Your dates are not reserved yet.':'We’ll work with you to choose a date before enabling your deposit.','muted'));if(b.payments.length){card.append(h('h3','Payment history'));b.payments.forEach(p=>card.append(h('p',p.payment_type+' · '+money(p.amount)+(Number(p.refunded)?' · refunded '+money(p.refunded):''),'payment-row')));}
 card.append(h('h3','Your conversation'));b.messages.forEach(m=>{const line=h('div',undefined,'message'+(Number(m.team)?' team':''));line.append(h('small',(Number(m.team)?'Outland team':m.name||'Guest')+' · '+new Date(m.created*1000).toLocaleString()),h('p',m.body));card.append(line);});if(!removed){const form=h('form');const label=h('label','Message the '+(state.team?'guest':'Outland team'));const input=document.createElement('textarea');input.required=true;input.maxLength=4000;input.rows=3;label.append(input);form.append(label);const send=h('button','Send message');send.type='submit';form.append(send);form.onsubmit=async e=>{e.preventDefault();send.disabled=true;try{await api('message',{booking_id:b.id,body:input.value});await listBookings();status('Message sent.');}catch(err){status(err.message);}finally{send.disabled=false;}};card.append(form);}list.append(card);}
 function showPlanner(){clearView();const card=h('section',undefined,'portal-card');card.id='trip-planner';card.innerHTML='<h2>Build your expedition.</h2><p class="muted">This booking and its payments cover everyone in the group you select. Group discounts apply to the per-person rate. Dates are confirmed by our team before payment.</p><div class="portal-grid"><form id="booking-form"><label>Full name<input name="name" required minlength="2" maxlength="100" autocomplete="name"></label><label>Expedition & route<select name="option_id"></select></label><label>Travelers in this booking<select name="travelers" aria-describedby="traveler-limit"></select></label><p id="traveler-limit" class="muted"></p><label><span id="trip-start-label">Preferred trip start</span><input name="start_date" type="date" required></label><p id="trip-start-help" class="muted" hidden>Leave this blank if you’d like help choosing dates.</p><label id="addon-field">Safari add-on<select name="safari_addon"><option value="">No safari add-on</option><option value="safari-3">3-Day Ngorongoro Safari</option><option value="safari-4">4-Day Serengeti Safari</option></select></label><label id="lodging-field">Additional Tanzania lodging<select name="lodging_nights"><option value="0">None</option><option value="1">One night</option><option value="2">Two nights</option></select></label><button type="submit">Request dates & save trip</button></form><aside id="booking-quote" class="portal-summary" aria-live="polite"></aside></div>';const form=card.querySelector('form');form.elements.namedItem('name').value=state.user?.name||'';Object.entries(state.catalog).forEach(([id,trip])=>{const o=h('option',trip.name+' · '+trip.option);o.value=id;form.option_id.append(o);});for(let n=1;n<=20;n++){const o=h('option',String(n));o.value=String(n);form.travelers.append(o);}form.travelers.value='2';configureDateField(form.start_date);const route=new URLSearchParams(location.search).get('route');if(route){const found=Object.entries(state.catalog).find(([,t])=>t.option===route);if(found)form.option_id.value=found[0];}
 const data=()=>({name:form.elements.namedItem('name').value,option_id:form.option_id.value,travelers:Number(form.travelers.value),start_date:form.start_date.value,safari_addon:form.safari_addon.value,lodging_nights:Number(form.lodging_nights.value)});
 const price=(trip,count)=>{let amount=0;Object.entries(trip.tiers).forEach(([n,p])=>{if(count>=Number(n))amount=p;});return amount;};
 function quote(){const d=data(),trip=state.catalog[d.option_id],privateCabin=trip.kind==='private-cabin',fuego=privateCabin||trip.kind==='volcano';
    const flexibleDates=trip.kind==='mountain';
    form.start_date.required=!flexibleDates;
    if(flexibleDates)form.start_date.setAttribute('aria-describedby','trip-start-help');
    else form.start_date.removeAttribute('aria-describedby');
    card.querySelector('#trip-start-label').textContent=flexibleDates?'Preferred trip start (optional)':'Preferred trip start';
    card.querySelector('#trip-start-help').hidden=!flexibleDates;
    if(state.user)form.querySelector('button').textContent=flexibleDates&&!d.start_date?'Save trip request':'Request dates & save trip';
    card.querySelector('#addon-field').hidden=trip.kind!=='mountain';card.querySelector('#lodging-field').hidden=fuego;if(trip.kind!=='mountain')form.safari_addon.value='';if(fuego)form.lodging_nights.value='0';const minimum=trip.min_travelers||2,maximum=Math.min(trip.max_travelers||20,fuego?15:20);
   [...form.travelers.options].forEach(o=>o.disabled=Number(o.value)<minimum||Number(o.value)>maximum);
   if(!form.travelers.selectedOptions.length||form.travelers.selectedOptions[0].disabled)form.travelers.value=String(Math.min(Math.max(Number(form.travelers.value)||minimum,minimum),maximum));
   card.querySelector('#traveler-limit').textContent=privateCabin?'Exactly 2 travelers · one private cabin, $499 total.':fuego?'1–5 travelers per shared cabin booking. For multiple cabins, contact us; the expedition maximum is 15 people.':'Minimum 2 travelers. Contact us for groups larger than 20.';const count=Number(form.travelers.value);let total=price(trip,count)*(privateCabin?1:count);if(form.safari_addon.value)total+=price(state.catalog[form.safari_addon.value],count)*count;if(Number(form.lodging_nights.value)){const n=Number(form.lodging_nights.value),rate=count>=5?(n===1?2000:3000):count>=3?(n===1?3000:5000):(n===1?4000:7000);total+=rate*count;}const summary=card.querySelector('#booking-quote');summary.replaceChildren(h('h3','Your group estimate'),h('p',privateCabin?'One private two-person cabin · $499 total':money(price(trip,count))+' per traveler × '+count),h('p','Total · '+money(total),'total'),h('p','50% deposit · '+money(Math.ceil(total/2))),h('p','Balance after deposit · '+money(Math.floor(total/2))),h('p',trip.kind==='volcano'?'$200 per person for one night in a shared five-person cabin.':privateCabin?'$499 covers the entire two-person cabin for one night.':'All amounts in USD. Safari and lodging additions are included in this estimate.','muted'),h('p','No payment is taken now. We confirm dates before enabling checkout.','muted'));}
 let draft;try{draft=JSON.parse(sessionStorage.getItem('outland-booking-draft')||'null');}catch{}if(draft)Object.entries(draft).forEach(([k,v])=>{const field=form.elements.namedItem(k);if(field&&!(k==='option_id'&&!state.catalog[v]))field.value=String(v);});if(!state.user)form.querySelector('button').textContent='Continue to sign in';form.onchange=quote;quote();
 // Only the unsigned guest draft can be prepared. Saving a booking requires separate sign-in and review.
 if(!state.user){
   form.setAttribute('tooldescription','Prepare a group trip estimate. The traveler reviews the choices and chooses Continue to sign in. This does not request dates, reserve space or take payment.');
   const fields={
     name:'Full name of the lead traveler.',
     option_id:'Choose the expedition and itinerary or cabin type.',
     travelers:'Number of travelers. Shared Acatenango cabin 1–5, private cabin exactly 2, other trips 2–20.',
     start_date:'Preferred future start date in YYYY-MM-DD format. Optional for Kilimanjaro.',
     safari_addon:'Optional safari after a Kilimanjaro climb only.',
     lodging_nights:'Extra nights in Tanzania only. Choose zero for Acatenango.'
   };
   for(const [key,description] of Object.entries(fields))form.elements.namedItem(key).setAttribute('toolparamdescription',description);
   form.setAttribute('toolname','plan_outland_expedition');
 }
 content.append(card);
 form.onsubmit=async e=>{e.preventDefault();if(!state.user){
   if(e.agentInvoked && typeof e.respondWith==='function')e.respondWith(Promise.resolve('Draft only. The traveler must sign in and confirm the request separately.'));
   sessionStorage.setItem('outland-booking-draft',JSON.stringify(data()));content.replaceChildren();login();status('Your trip selection is saved in this browser tab. Sign in to save your trip request.');return;}const b=form.querySelector('button');b.disabled=true;try{const request=data();const r=await api('create',request);
   const trip=state.catalog[request.option_id];
   if (r.booking_id && trip) trackGuestAction('trip_request',{expedition:trip.name,route:trip.option});
   sessionStorage.removeItem('outland-booking-draft');history.replaceState(null,'','/account?booking='+r.booking_id);await listBookings();status(request.start_date?'Trip saved. Send us any questions below while we confirm your dates.':'Trip saved. Use the conversation below to plan dates with us.');}catch(err){status(err.message);}finally{b.disabled=false;}};card.scrollIntoView({behavior:'smooth',block:'start'});}

 function setView(view){const url=new URL(location.href);if(view)url.searchParams.set('view',view);else url.searchParams.delete('view');history.replaceState(null,'',url.pathname+url.search);}
 function clearView(){document.querySelectorAll('#trip-planner,#booking-list,#profile-card').forEach(el=>el.remove());list=null;}
 function showProfile(){
   clearView();const card=h('section',undefined,'portal-card');card.id='profile-card';
   card.innerHTML='<h2>Account &amp; profile</h2><p class="muted">Keep your name up to date so our team knows who we’re planning with.</p><form><label>Full name<input name="name" autocomplete="name" minlength="2" maxlength="100" required></label><label>Sign-in email<input name="email" type="email" readonly></label><p class="muted">Your email is your verified sign-in identity. We send a fresh, one-time code whenever you sign in—there is no password to create or change. Contact info@outlandguides.com if you need to move your bookings to a different email.</p><button type="submit">Save profile</button><p class="profile-status" role="status" aria-live="polite"></p></form>';
   const form=card.querySelector('form');form.elements.namedItem('name').value=state.user.name;form.email.value=state.user.email;
   form.onsubmit=async event=>{event.preventDefault();const submit=form.querySelector('button'),notice=form.querySelector('.profile-status');submit.disabled=true;notice.textContent='';
     try{await api('profile',{name:form.elements.namedItem('name').value});state=await api('session');csrf=state.csrf;window.dispatchEvent(new CustomEvent('outland:account-changed',{detail:state}));notice.textContent='Profile saved.';}
     catch(error){notice.textContent=error.message;}finally{submit.disabled=false;}};content.append(card);
 }
 function addBookingManagement(card,booking,removed){
   if(booking.owner!==state.user.id)return;
   const management=h('div',undefined,'booking-management');management.append(button(removed?'Restore trip':'Remove booking',async()=>{
     if(!removed){const pending=booking.status==='requested'&&!booking.payments.length;
       if(!window.confirm(pending?'Remove this booking request? Your dates request will be withdrawn. You can restore it from “Include removed trips” if you change your mind.':'Remove this booking from your view? This does not cancel the trip or refund a payment. Contact Outland for cancellation. You can restore it from “Include removed trips”.'))return;}
     await api(removed?'restore':'remove',{booking_id:booking.id});await listBookings();
     status(removed?'Trip restored. Withdrawn requests will need date confirmation again.':'Booking removed. You can find it by selecting “Include removed trips”.');
   },true));card.append(management);
 }
 window.addEventListener('outland:account-signed-out',()=>init().catch(error=>status(error.message)));
 try{await init();}catch(e){status('Your account could not load. '+e.message);}
})();

(function(){function policy(){const form=document.getElementById("booking-form");if(form&&!form.querySelector(".policy-form-note")){const p=document.createElement("p");p.className="policy-form-note";p.innerHTML='Review our <a href="/privacy-terms#terms">Booking Terms</a>, <a href="/privacy-terms#cancellation">Cancellation Policy</a>, and <a href="/privacy-terms#privacy">Privacy Policy</a>. Dates and payment terms are confirmed before checkout.';form.append(p);}}policy();const root=document.getElementById("customer-portal");if(root)new MutationObserver(policy).observe(root,{childList:true,subtree:true});})();
