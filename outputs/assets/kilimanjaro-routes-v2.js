/* Kilimanjaro field-photo display. */
const kiliFieldPhotos = window.OutlandKiliPhotos || [];

function kiliFeaturedSrcset(photo) {
  return photo.thumb+' 480w, '+photo.src.replace('-large.webp','-detail.webp')+' 960w';
}

function kiliPhotoAttributes(photo, sizes, detail = false) {
  if (!photo.thumb) return window.OutlandImages.attributes(photo.src, sizes);
  const responsive = detail ? ' srcset="'+kiliFeaturedSrcset(photo)+'" sizes="'+sizes+'"' : '';
  return 'src="'+photo.thumb+'"'+responsive+
    ' width="'+photo.width+'" height="'+photo.height+'" loading="lazy" decoding="async"';
}

function addKiliFieldPhotos() {
  const placements = [
    {target:'.route-intro', panel:'itinerary', ids:[44,60]},
    {target:'.grid', panel:'training', ids:[48]},
    {target:'.grid', panel:'gear', ids:[8,54]},
    {target:'.route-intro', panel:'planning', ids:[32,30]},
  ];
  placements.forEach(({target,panel,ids})=>{
    const section=document.querySelector('[data-panel="'+panel+'"]');
    if(!section)return;
    const selection=ids.map(id=>kiliFieldPhotos.find(photo=>photo.id===id)).filter(Boolean);
    if(!selection.length)return;
    const sizes=selection.length>1?'(min-width: 1280px) 600px, (min-width: 640px) 47vw, 100vw':'(min-width: 1280px) 1200px, 100vw';
    const photos=selection.map(photo=>`<figure class="kili-field-photo"><img ${kiliPhotoAttributes(photo,sizes,true)} alt="${photo.caption}"><figcaption>${photo.title}</figcaption></figure>`).join('');
    const markup=`<div class="kili-photo-set ${selection.length>1?'kili-photo-set--pair':''}">${photos}</div>`;
    const lead=section.querySelector(target);
    if(lead)lead.insertAdjacentHTML('afterend',markup);
    else section.insertAdjacentHTML('beforeend',markup);
  });
}

(function(){
  const mToFt=m=>Math.round(m*3.28084);
  const routes=[
    {id:'machame6',name:'Machame 6-Day',route:'Machame Route',duration:'6 days on trail',benefit:'A compact Machame itinerary for climbers with a strong hiking base and limited time. It keeps the essential high-and-low acclimatization day at Lava Tower, then makes a longer push from Barranco directly to Barafu.',start:'Machame Gate · 1,800 m',points:[[0,1800,'Machame Gate'],[1,3000,'Machame Camp'],[2,3840,'Shira 2'],[3,4630,'Lava Tower'],[3.35,3960,'Barranco'],[4,4640,'Barafu'],[5,5895,'Uhuru Peak'],[5.7,3100,'Mweka'],[6,1640,'Mweka Gate']],days:[['Day 1','Machame Gate to Machame Camp','Transfer from Arusha or Moshi to Machame Gate for registration, then climb through rainforest of fig trees, ferns, vines, birds, and possible monkey sightings to Machame Camp at 3,000 m.'],['Day 2','Machame Camp to Shira 2 Camp','Leave the forest for heather and moorland, crossing ridges and valleys with views toward Kibo and the Shira Plateau. Sleep at Shira 2 Camp, 3,840 m.'],['Day 3','Shira 2 to Lava Tower to Barranco','Climb to Lava Tower, 4,630 m, for lunch before descending to Barranco Camp, 3,960 m. This climb-high, sleep-lower day is central to acclimatization.'],['Day 4','Barranco Camp to Barafu Camp','Scramble the non-technical Barranco Wall, then continue through alpine desert directly to Barafu Camp, 4,640 m. This itinerary does not overnight at Karanga, so the day is longer; rest, eat early, and prepare for summit night.'],['Day 5','Barafu to Uhuru Peak to Mweka Camp','Begin around midnight for the steep climb to Stella Point, 5,739 m, and Uhuru Peak, 5,895 m. Descend via Barafu for a short rest, then continue to Mweka Camp, 3,100 m.'],['Day 6','Mweka Camp to Mweka Gate','Descend through rainforest to Mweka Gate, 1,640 m, receive your summit certificate, and transfer to your hotel.']]},
    {id:'machame7',name:'Machame 7-Day',route:'Machame Route',tag:'A more measured southern circuit',duration:'7 days on trail',fit:'Strong hiking base with more acclimatization time',benefit:'The same varied Machame approach with an extra overnight at Karanga. Splitting the move to Barafu creates a more deliberate rhythm before summit night.',start:'Machame Gate · 1,800 m',points:[[0,1800,'Machame Gate'],[1,3000,'Machame Camp'],[2,3840,'Shira Camp'],[3,4630,'Lava Tower'],[3.35,3960,'Barranco'],[4,4035,'Karanga'],[5,4640,'Barafu'],[6,5895,'Uhuru Peak'],[6.7,3100,'Mweka'],[7,1640,'Mweka Gate']],days:[['Day 1','Machame Gate to Machame Camp','Register at Machame Gate, then hike 5–7 hours through rainforest alive with birds and monkeys to Machame Camp at 3,000 m.'],['Day 2','Machame Camp to Shira Camp','Leave the forest for moorland, heather, and volcanic rock. Climb 4–6 hours to Shira Camp, 3,840 m, with broad views of Kibo and the Shira Plateau.'],['Day 3','Shira Camp to Lava Tower to Barranco','Ascend to Lava Tower, 4,630 m, for lunch and acclimatization, then descend to Barranco Camp, 3,960 m. Expect 6–7 hours on the move.'],['Day 4','Barranco Camp to Karanga Camp','Make the adventurous but non-technical Barranco Wall scramble, then cross ridges and valleys to Karanga Camp, 4,035 m. The shorter 4–5 hour day creates another acclimatization pause.'],['Day 5','Karanga Camp to Barafu Camp','Move 3–4 hours through dry, rocky alpine desert to Barafu Camp, 4,640 m. Use the afternoon for rest, hydration, a hot meal, and summit preparation.'],['Day 6','Barafu to Uhuru Peak to Mweka Camp','Begin at midnight, climb toward Stella Point, 5,739 m, and continue to Uhuru Peak, 5,895 m. Descend to Barafu for rest, then continue to Mweka Camp, 3,100 m; allow 11–14 hours.'],['Day 7','Mweka Camp to Mweka Gate','Descend 3–4 hours through rainforest to Mweka Gate, collect your summit certificate, and transfer to the hotel.']]},
    {id:'lemosho6',name:'Lemosho 6-Day',route:'Lemosho Route',tag:'Western approach, compact pace',duration:'6 days on trail',fit:'Strong hikers who want Lemosho scenery',benefit:'A compact way to experience the quieter western forest and Shira Plateau. It combines Karanga and Barafu into one longer day, so route readiness and efficient daily habits matter.',start:'Londorossi Gate · 2,100 m',points:[[0,2100,'Londorossi Gate'],[1,2780,'Big Tree'],[2,3850,'Shira 2'],[3,4600,'Lava Tower'],[3.35,3950,'Barranco'],[4,4050,'Karanga'],[4.65,4680,'Barafu'],[5,5895,'Uhuru Peak'],[5.7,3100,'Mweka'],[6,1640,'Mweka Gate']],days:[['Day 1','Londorossi Gate to Big Tree Camp','Drive to Londorossi Gate, 2,100 m, for registration and continue to the Lemosho trailhead. Trek 3–4 hours through rainforest, with possible monkeys and birdlife, to Big Tree Camp (Mti Mkubwa), 2,780 m.'],['Day 2','Big Tree Camp to Shira 2 Camp','Leave rainforest for rolling moorland and open views across the Shira Plateau. Trek 5–6 hours to Shira 2 Camp, 3,850 m.'],['Day 3','Shira 2 to Lava Tower to Barranco','Cross the plateau and climb to Lava Tower, 4,600 m, for lunch. Descend into Barranco Valley to sleep at Barranco Camp, 3,950 m, after roughly 7–8 hours.'],['Day 4','Barranco to Karanga to Barafu','Climb the non-technical Barranco Wall, continue to Karanga Camp, 4,050 m, for lunch, then move onward to Barafu Camp, 4,680 m. This is a demanding 7–8 hour day before the summit attempt.'],['Day 5','Barafu to Uhuru Peak to Mweka Camp','Set out around midnight for Stella Point, 5,739 m, and Uhuru Peak, 5,895 m. After summit time, descend to Barafu for a break and then to Mweka Camp, 3,100 m. Allow 11–14 hours.'],['Day 6','Mweka Camp to Mweka Gate','Make the 3–4 hour rainforest descent to Mweka Gate, 1,640 m, collect your certificate, and transfer to the hotel.']]},
    {id:'lemosho7',name:'Lemosho 7-Day',route:'Lemosho Route',tag:'Western approach with a fuller rhythm',duration:'7 days on trail',fit:'Most balanced Lemosho option',benefit:'The longer Lemosho option separates Karanga and Barafu into two days, giving the body more time to settle into altitude after the western approach and southern circuit.',start:'Londorossi Gate · 2,100 m',points:[[0,2100,'Londorossi Gate'],[1,2780,'Big Tree'],[2,3850,'Shira 2'],[3,4600,'Lava Tower'],[3.35,3950,'Barranco'],[4,4050,'Karanga'],[5,4680,'Barafu'],[6,5895,'Uhuru Peak'],[6.7,3100,'Mweka'],[7,1640,'Mweka Gate']],days:[['Day 1','Londorossi Gate to Big Tree Camp','Register at Londorossi Gate, 2,100 m, then begin through rainforest toward Big Tree Camp (Mti Mkubwa), 2,780 m. Expect 3–4 hours of hiking.'],['Day 2','Big Tree Camp to Shira 2 Camp','Rise through moorland, rolling hills, volcanic terrain, lobelias, and groundsels to Shira 2 Camp, 3,850 m. Allow 5–6 hours.'],['Day 3','Shira 2 to Lava Tower to Barranco','Climb steadily to Lava Tower, 4,600 m, for lunch, then descend to Barranco Camp, 3,950 m. The 6–7 hour day pairs elevation gain with a lower sleeping altitude.'],['Day 4','Barranco Camp to Karanga Camp','Start with the Barranco Wall scramble, then travel through ridges and valleys to Karanga Camp, 4,050 m. This 4–5 hour day is an important acclimatization stop.'],['Day 5','Karanga Camp to Barafu Camp','Climb 3–4 hours through high alpine terrain to Barafu Camp, 4,680 m. Rest, hydrate, and prepare for the midnight summit departure.'],['Day 6','Barafu to Uhuru Peak to Mweka Camp','Climb overnight to Stella Point, 5,739 m, then along the crater rim to Uhuru Peak, 5,895 m. Descend via Barafu to Mweka Camp, 3,100 m, completing 11–14 hours of trekking.'],['Day 7','Mweka Camp to Mweka Gate','Descend through dense rainforest to Mweka Gate, 1,640 m, receive your certificate, and transfer to your hotel in Moshi or Arusha.']]}
,
{"id": "marangu5", "name": "Marangu 5-Day", "route": "Marangu Route", "tag": "The eastern hut approach", "duration": "5 days on trail", "fit": "Compact altitude schedule", "benefit": "Follow the eastern approach through rainforest, moorland, and alpine desert, sleeping in shared mountain huts rather than tents. Five days leaves little acclimatization margin; discuss previous altitude experience and readiness with us before choosing this option.", "start": "Marangu Gate · 1,860 m", "points": [[0, 1860, "Marangu Gate"], [1, 2700, "Mandara Huts"], [2, 3720, "Horombo Huts"], [3, 4700, "Kibo Huts"], [4, 5895, "Uhuru Peak"], [4.65, 3720, "Horombo Huts"], [5, 1860, "Marangu Gate"]], "days": [["Day 1", "Marangu Gate to Mandara Huts", "Transfer from Arusha to Marangu Gate (1,860 m) for registration. Walk through rainforest with birds and possible monkey sightings to Mandara Huts (2,700 m). Allow 4–5 hours; settle in, eat, and prepare for the next day."], ["Day 2", "Mandara Huts to Horombo Huts", "Climb from rainforest into open moorland with increasingly broad views toward Mawenzi. Reach Horombo Huts (3,720 m), then spend the afternoon resting, hydrating, and acclimatizing before dinner and overnight."], ["Day 3", "Horombo Huts to Kibo Huts", "Cross the exposed alpine desert and saddle toward Kibo Huts (4,700 m). Allow 5–6 hours. Eat early, organize warm layers and your headlamp, and rest before the overnight summit attempt."], ["Day 4", "Kibo Huts to Uhuru Peak to Horombo Huts", "Depart around midnight for the steep ascent to the crater rim via Gilman’s Point and onward to Uhuru Peak (5,895 m). Return down the same approach to Horombo Huts (3,720 m). This is the longest day: roughly 12–14 hours, subject to pace and conditions."], ["Day 5", "Horombo Huts to Marangu Gate", "Descend through moorland and rainforest to Marangu Gate (1,860 m), collect your certificate, and transfer to your hotel in Arusha for a shower, rest, and your final evening."]], "difference": "Shared hut accommodation; ascent and descent follow the Marangu corridor. No dedicated acclimatization day."},
{"id": "marangu6", "name": "Marangu 6-Day", "route": "Marangu Route", "tag": "The eastern hut approach", "duration": "6 days on trail", "fit": "Extra acclimatization day at Horombo", "benefit": "Follow the eastern approach through rainforest, moorland, and alpine desert, sleeping in shared mountain huts rather than tents. A second night at Horombo adds a climb-high, sleep-lower acclimatization day before the move to Kibo. Summit success is never guaranteed.", "start": "Marangu Gate · 1,860 m", "points": [[0, 1860, "Marangu Gate"], [1, 2700, "Mandara Huts"], [2, 3720, "Horombo Huts"], [2.6, 4000, "Acclimatization walk"], [3, 3720, "Horombo Huts"], [4, 4700, "Kibo Huts"], [5, 5895, "Uhuru Peak"], [5.65, 3720, "Horombo Huts"], [6, 1860, "Marangu Gate"]], "days": [["Day 1", "Marangu Gate to Mandara Huts", "Transfer from Arusha to Marangu Gate (1,860 m) for registration. Walk through rainforest with birds and possible monkey sightings to Mandara Huts (2,700 m). Allow 4–5 hours; settle in, eat, and prepare for the next day."], ["Day 2", "Mandara Huts to Horombo Huts", "Climb from rainforest into open moorland with increasingly broad views toward Mawenzi. Reach Horombo Huts (3,720 m), then spend the afternoon resting, hydrating, and acclimatizing before dinner and overnight."], ["Day 3", "Acclimatization day at Horombo", "Spend a second night at Horombo Huts (3,720 m). Take a guide-led acclimatization walk toward Zebra Rocks, approximately 4,000 m, then return to sleep lower. The exact high point and walking time depend on how the group feels and current conditions."], ["Day 4", "Horombo Huts to Kibo Huts", "Cross the exposed alpine desert and saddle toward Kibo Huts (4,700 m). Allow 5–6 hours. Eat early, organize warm layers and your headlamp, and rest before the overnight summit attempt."], ["Day 5", "Kibo Huts to Uhuru Peak to Horombo Huts", "Depart around midnight for the steep ascent to the crater rim via Gilman’s Point and onward to Uhuru Peak (5,895 m). Return down the same approach to Horombo Huts (3,720 m). This is the longest day: roughly 12–14 hours, subject to pace and conditions."], ["Day 6", "Horombo Huts to Marangu Gate", "Descend through moorland and rainforest to Marangu Gate (1,860 m), collect your certificate, and transfer to your hotel in Arusha for a shower, rest, and your final evening."]], "difference": "Shared hut accommodation; ascent and descent follow the Marangu corridor. An extra acclimatization day and second overnight at Horombo."}
  ];
  const shared='Airport pickup and dropoff, shared camp equipment, meals, park fees, oxygen, local guide and porter team, and applicable taxes.';
  const dots=(route)=>route.points.map(([day,alt,label],i)=>{const x=64+(day/route.points.at(-1)[0])*1072;const y=470-((alt-1600)/(5900-1600))*385;return {x,y,day,alt,label,i}});
  function stageBlocks(route){
    const total=route.points.at(-1)[0];
    return Array.from({length:total},(_,index)=>{
      const day=index+1;
      const isSummit=day===total-1;
      const isDescent=day===total;
      const point=isSummit?route.points.find(point=>point[2]==='Uhuru Peak'):route.points.filter(point=>point[0]<=day+.4).at(-1);
      const title=isSummit?'Uhuru Peak':isDescent?route.points.at(-1)[2]:point[2];
      const phase=isSummit?'Summit attempt':isDescent?'Descent':'Approach';
      return `<div class="profile-stage ${isSummit?'is-summit':isDescent?'is-descent':''}"><span>${phase} · Day ${day}</span><b>${title}</b><small>${mToFt(point[1]).toLocaleString()} ft</small></div>`;
    }).join('');
  }
  function ruggedPath(pts){
    let path=`M 64 470 L ${pts[0].x} ${pts[0].y}`;
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i];
      for(let step=1;step<=8;step++){
        const t=step/8,x=a.x+(b.x-a.x)*t,base=a.y+(b.y-a.y)*t,wiggle=(Math.sin((i*11+step)*1.87)*8)+(Math.sin((i*7+step)*.71)*4);
        path+=` L ${x.toFixed(1)} ${(base+wiggle).toFixed(1)}`;
      }
    }
    return path+' L 1136 470 Z';
  }
  function profile(route){
    const pts=dots(route),line=pts.map(p=>`${p.x},${p.y}`).join(' '),terrain=ruggedPath(pts),labels=pts.filter((_,i)=>i===0||i===pts.length-1||i===Math.floor(pts.length/2)||i===pts.length-3).map(p=>`<g><circle cx="${p.x}" cy="${p.y}" r="6" fill="#FDFDFD"/><text x="${p.x}" y="${Math.max(34,p.y-18)}" text-anchor="middle" fill="#26292A" stroke="#FDFDFD" stroke-width="4" paint-order="stroke" font-size="15" font-weight="900">${p.label}</text><text x="${p.x}" y="${Math.max(53,p.y+23)}" text-anchor="middle" fill="#26292A" stroke="#FDFDFD" stroke-width="4" paint-order="stroke" font-size="12" font-weight="800">${mToFt(p.alt).toLocaleString()} ft</text></g>`).join('');
    return `<div class="elevation-profile kili-profile" data-route="${route.id}" role="img" aria-label="${route.name} interactive elevation profile"><svg viewBox="0 0 1200 520" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="520" fill="#FBFCFC"/><g stroke="#C8D3DA" stroke-width="1"><path d="M64 80H1136M64 177H1136M64 274H1136M64 371H1136M64 470H1136"/></g><g fill="#0B4777" font-weight="800"><text x="14" y="84" font-size="14">19,000</text><text x="14" y="181" font-size="14">15,000</text><text x="14" y="278" font-size="14">11,000</text><text x="14" y="375" font-size="14">7,000</text></g><path d="${terrain}" fill="#07396B"/><path d="${terrain}" fill="none" stroke="#052E57" stroke-width="2"/><polyline points="${line}" fill="none" stroke="#FDFDFD" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${labels}<text x="600" y="498" text-anchor="middle" fill="#0B4777" font-size="13" font-weight="900" letter-spacing="3">${route.name.toUpperCase()} · ROUTE ELEVATION</text></svg><div class="profile-dot"></div><div class="profile-tip"></div></div><div class="profile-stages" style="--stage-count:${route.points.at(-1)[0]}" aria-label="${route.name} day and elevation stages">${stageBlocks(route)}</div><div class="profile-caption"><strong>Interactive profile:</strong> move across the route to inspect approximate elevation and day. The route blocks show each day’s primary stage.</div>`;
  }
  function markup(route){return `<article id="${route.id}" class="route-card"><div class="route-copy">${route.tag?`<p class="route-eyebrow">${route.tag}</p>`:''}<h3 class="route-title">${route.name}</h3><div class="route-meta"><span>${route.duration}</span><span>${route.start}</span>${route.fit?`<span>${route.fit}</span>`:''}</div><p>${route.benefit}</p><div class="route-highlights"><div><b>What makes it different</b><br>${route.difference||(route.id.endsWith('6')?'Compact pacing and longer transition days.':'A more measured approach with Karanga and Barafu separated.')}</div><div><b>Summit profile</b><br>All options reach Uhuru Peak at 5,895 m / 19,341 ft after a pre-dawn ascent.</div><div><b>What is included</b><br>${shared}</div></div><div class="route-days">${route.days.map(d=>`<div class="route-day"><span>${d[0]}</span><p><b>${d[1]}</b><br>${d[2]}</p></div>`).join('')}</div><p class="mt-5 text-sm leading-relaxed text-white/65"><b class="text-white">Travel bookends:</b> Arrive before the climb for airport pickup, briefing, gear check, and rest. Depending on your preferences and arrival time, you can rest a day before the climb or start on the day your flight arrives.</p></div><div>${profile(route)}</div></article>`}
  function setItinerary(){const panel=document.querySelector('[data-panel="itinerary"]');if(!panel)return;panel.innerHTML=`<div class="route-intro"><div><h2 class="mt-4 font-display text-4xl font-black uppercase leading-none tracking-[-.04em] text-white sm:text-6xl">Three routes.<br>5–7 days.</h2></div><p class="text-base leading-relaxed text-white/70">Machame and Lemosho each offer six- and seven-day itineraries. Marangu adds five- and six-day options with shared hut accommodation.</p></div><div class="route-layout"><aside class="route-side" aria-label="Kilimanjaro route jump links">${routes.map((r,i)=>`<a class="${i===0?'active':''}" href="#${r.id}">${r.name}</a>`).join('')}</aside><div class="route-list">${routes.map(markup).join('')}</div></div><div class="route-note"><b>Still unsure?</b> <a class="font-bold text-summit underline" data-itinerary-finder href="#trip-panel-route-finder">Take the route finder quiz</a> for a recommendation.</div>`;bindProfiles(panel);bindLinks(panel);
    panel.querySelector('[data-itinerary-finder]').addEventListener('click',event=>{
      const finder=document.querySelector('[data-tab="route-finder"]');
      if(!finder)return;
      event.preventDefault();
      finder.focus({preventScroll:true});
      finder.click();
    });
  }
  function bindProfiles(scope){scope.querySelectorAll('.kili-profile').forEach(el=>{const route=routes.find(r=>r.id===el.dataset.route),dot=el.querySelector('.profile-dot'),tip=el.querySelector('.profile-tip'),last=route.points.at(-1)[0];const move=e=>{const rect=el.getBoundingClientRect(),t=Math.max(0,Math.min(1,((e.clientX-rect.left)/rect.width*1200-64)/1072)),day=t*last;let a=route.points[0],b=route.points.at(-1);for(let i=1;i<route.points.length;i++){if(day<=route.points[i][0]){a=route.points[i-1];b=route.points[i];break}}const k=(day-a[0])/(b[0]-a[0]||1),alt=Math.round(a[1]+(b[1]-a[1])*k),y=(470-((alt-1600)/(5900-1600))*390)/520*100;dot.style.left=`${(64+t*1072)/1200*100}%`;dot.style.top=`${y}%`;tip.style.left=`${Math.min(88,Math.max(12,t*100))}%`;tip.style.top=`${Math.max(15,y)}%`;tip.innerHTML=`Day ${Math.min(last,Math.max(1,Math.ceil(day)))}<br><span style="color:#D68456">${mToFt(alt).toLocaleString()} ft</span>`;el.classList.add('is-probing')};el.addEventListener('pointermove',move);el.addEventListener('pointerenter',move);el.addEventListener('pointerleave',()=>el.classList.remove('is-probing'))})}
  function bindLinks(scope){const links=[...scope.querySelectorAll('.route-side a')];links.forEach(link=>link.addEventListener('click',e=>{e.preventDefault();links.forEach(a=>a.classList.remove('active'));link.classList.add('active');document.querySelector(link.getAttribute('href')).scrollIntoView({behavior:'smooth',block:'start'})}))}
  function addOverviewSlideshow(){
    const overview=document.querySelector('[data-panel="overview"]');
    if(!overview||overview.querySelector('#overview-gallery-preview'))return;
    const slides=[26, 6, 60, 42].map(id=>kiliFieldPhotos.find(photo=>photo.id===id)).filter(Boolean);
    if(!slides.length)return;
    overview.insertAdjacentHTML('beforeend',`<section id="overview-gallery-preview" class="mt-14 border-t border-white/10 pt-12"><div class="flex flex-wrap items-end justify-between gap-5"><div><h3 class="mt-3 font-display text-3xl font-black uppercase tracking-[-.04em] text-white sm:text-4xl">See what your future holds</h3></div><button type="button" data-open-gallery class="rounded-full border border-summit px-5 py-3 text-xs font-black uppercase tracking-[.12em] text-summit transition hover:bg-summit hover:text-white">Open full gallery</button></div><div class="mt-7 overflow-hidden rounded-2xl border border-white/10 bg-white/[.03]"><div class="grid md:grid-cols-[1.25fr_.75fr]"><div class="relative aspect-[16/10] overflow-hidden bg-black"><img data-overview-slide-image ${kiliPhotoAttributes(slides[0],"(min-width: 768px) 740px, 100vw",true)} alt="${slides[0].caption}" class="h-full w-full object-cover transition duration-500"/><div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-6"><p data-overview-slide-title class="font-display text-3xl font-black uppercase tracking-[-.04em] text-white">${slides[0].title}</p><p data-overview-slide-caption class="mt-1 text-sm text-white/70">${slides[0].caption}</p></div></div><div class="flex flex-col justify-center gap-6 p-6"><div class="grid grid-cols-4 gap-2">${slides.map((photo,index)=>`<button type="button" class="overview-slide-thumb ${index===0?'ring-2 ring-summit':''} aspect-square overflow-hidden rounded-md border border-white/10" data-slide="${index}" aria-label="Show ${photo.title}"><img ${kiliPhotoAttributes(photo,"100px")} alt="" class="h-full w-full object-cover"/></button>`).join('')}</div><div class="flex gap-3"><button type="button" data-overview-prev class="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-lg text-white transition hover:border-summit hover:text-summit" aria-label="Previous photo">←</button><button type="button" data-overview-next class="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-lg text-white transition hover:border-summit hover:text-summit" aria-label="Next photo">→</button></div></div></div></div></section>`);
    let index=0;const image=overview.querySelector('[data-overview-slide-image]'),title=overview.querySelector('[data-overview-slide-title]'),caption=overview.querySelector('[data-overview-slide-caption]'),thumbs=[...overview.querySelectorAll('.overview-slide-thumb')];
    const setSlide=next=>{index=(next+slides.length)%slides.length;const photo=slides[index];image.srcset=kiliFeaturedSrcset(photo);image.src=photo.thumb;image.width=photo.width;image.height=photo.height;image.alt=photo.caption;title.textContent=photo.title;caption.textContent=photo.caption;thumbs.forEach((thumb,i)=>thumb.classList.toggle('ring-2',i===index));thumbs.forEach((thumb,i)=>thumb.classList.toggle('ring-summit',i===index))};
    thumbs.forEach((thumb,i)=>thumb.addEventListener('click',()=>setSlide(i)));overview.querySelector('[data-overview-prev]').addEventListener('click',()=>setSlide(index-1));overview.querySelector('[data-overview-next]').addEventListener('click',()=>setSlide(index+1));overview.querySelector('[data-open-gallery]').addEventListener('click',()=>document.querySelector('[data-tab="gallery"]')?.click());
  }
  document.addEventListener('DOMContentLoaded', () => {
    setItinerary();
    addOverviewSlideshow();
    const pricing = document.querySelector('[data-panel="pricing"]');
    if (pricing) bindLinks(pricing);
    addKiliFieldPhotos();
  });
})();

/* Kilimanjaro photo gallery */
(function(){
  const earlierPhotos=[
    ['/assets/kili-gallery-karanga.png','Karanga Camp','Alpine desert · a pause before the final push'],
    ['/assets/kili-gallery-little-meru-sunrise.png','Little Meru','First light above the clouds'],
    ['/assets/kili-gallery-hikers.png','On the trail','Mountain rhythm starts well below the summit'],
    ['/assets/kili-gallery-uhuru.png','Uhuru Peak','Summit day · 19,341 ft / 5,895 m'],
    ['/assets/kili-gallery-little-meru-group.png','Little Meru team','Shared effort, local leadership'],
    ['/assets/kili-gallery-little-meru-family.png','Little Meru','The long way up'],
    ['/assets/kili-gallery-camp.png','Camp life','A good meal matters at altitude']
  ].map(([src,title,caption])=>({src,title,caption}));
  const photos=[...kiliFieldPhotos];
  earlierPhotos.forEach((photo,index)=>photos.splice(Math.min(photos.length,5+index*8),0,photo));
  const pageSize=15;
  function photoCard({src,title,caption,...rendition}){
    return `<button type="button" class="kili-gallery-card group overflow-hidden rounded-xl border border-white/10 bg-white/[.03] text-left transition hover:-translate-y-1 hover:border-summit/70" data-gallery-src="${src}" data-gallery-title="${title}" data-gallery-caption="${caption}"><div class="kili-gallery-thumb"><img ${kiliPhotoAttributes({src,...rendition},"(min-width: 1280px) 365px, (min-width: 640px) 48vw, 100vw")} alt="${caption}"></div><div class="p-5"><p class="font-black text-white">${title}</p><p class="mt-2 text-sm leading-relaxed text-white/70">${caption}</p></div></button>`;
  }
  function galleryMarkup(){return `<div class="mx-auto max-w-6xl"><div class="border-b border-white/10 pb-10 text-center"><p class="text-xs font-black uppercase tracking-[.2em] text-summit">Kilimanjaro gallery</p><h2 class="mt-4 font-display text-4xl font-black uppercase leading-none tracking-[-.04em] text-white sm:text-6xl">The mountain as it really is</h2></div><section class="mt-12 overflow-hidden rounded-2xl border border-summit/45 bg-slatepeak/30 shadow-ember"><div class="grid lg:grid-cols-[.86fr_1.14fr]"><div class="min-h-[380px] overflow-hidden bg-black"><img ${window.OutlandImages.attributes("/assets/kili-guide-renga.png")} alt="Renga, Outland Guides local Kilimanjaro guide" class="h-full w-full object-cover object-center transition duration-500 hover:grayscale"/></div><div class="flex flex-col justify-center p-7 sm:p-10"><p class="text-xs font-black uppercase tracking-[.2em] text-summit">Your local Kilimanjaro guide</p><h3 class="mt-4 font-display text-4xl font-black uppercase tracking-[-.04em] text-white sm:text-5xl">Meet Renga.</h3><p class="mt-5 max-w-xl text-base leading-relaxed text-white/75">Renga is the leader of the local team that brings expertise, mountain judgment, camp rhythm, and day-to-day care to your climb. Renga speaks fluent English and has been guiding in Tanzania for over 10 years. Coming from a family of guides, Renga understands what it takes to successfully summit Kilimanjaro.</p></div></div></section><section class="mt-16"><div class="flex flex-wrap items-end justify-between gap-4"><div><p class="text-xs font-black uppercase tracking-[.2em] text-summit">On the mountain</p><h3 class="mt-3 font-display text-3xl font-black uppercase tracking-[-.04em] text-white sm:text-4xl">From trailhead to summit.</h3></div><p class="max-w-sm text-sm leading-relaxed text-white/55">Tap any image for a closer look.</p></div><div data-gallery-grid class="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3"></div><div class="mt-8 text-center"><button type="button" data-gallery-more class="rounded-full border border-summit px-6 py-3 text-sm font-bold text-white hover:bg-summit">Show more photos</button><p data-gallery-status class="mt-3 text-sm text-white/65" role="status"></p></div></section></div><div id="kili-gallery-lightbox" class="fixed inset-0 z-[80] hidden items-center justify-center bg-black/90 p-5" role="dialog" aria-modal="true" aria-label="Gallery image"><button type="button" data-gallery-close class="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full border border-white/25 text-xl text-white transition hover:border-summit hover:text-summit" aria-label="Close image">×</button><figure class="max-h-full max-w-5xl"><img data-gallery-image alt="" class="max-h-[82vh] w-auto max-w-full rounded-lg object-contain"/><figcaption data-gallery-caption class="pt-4 text-center text-sm text-white/75"></figcaption></figure></div>`}
  function openGallery(){
    const originalTabs=[...document.querySelectorAll('[data-tab]')];
    const originalPanels=[...document.querySelectorAll('[data-panel]')];
    const tabList=document.querySelector('[role="tablist"]');
    const content=tabList?.closest('section')?.nextElementSibling?.querySelector('.mx-auto');
    if(!tabList||!content||document.querySelector('[data-tab="gallery"]'))return;
    const tab=document.createElement('button');
    tab.className='tab whitespace-nowrap px-5 py-5 text-xs font-black uppercase tracking-[.12em] text-white/60';
    tab.dataset.tab='gallery';tab.setAttribute('aria-selected','false');tab.textContent='Gallery';
    tabList.insertBefore(tab,tabList.querySelector('[data-tab="faq"]'));
    const panel=document.createElement('div');panel.className='panel hidden';panel.dataset.panel='gallery';panel.innerHTML=galleryMarkup();content.insertBefore(panel,content.querySelector('[data-panel="faq"]'));
    originalTabs.forEach(originalTab=>originalTab.addEventListener('click',()=>{tab.setAttribute('aria-selected','false');panel.classList.add('hidden');panel.classList.remove('panel')}));
    tab.addEventListener('click',()=>{[...document.querySelectorAll('[data-tab]')].forEach(t=>t.setAttribute('aria-selected','false'));[...document.querySelectorAll('[data-panel]')].forEach(p=>{p.classList.add('hidden');p.classList.remove('panel')});tab.setAttribute('aria-selected','true');panel.classList.remove('hidden');panel.classList.add('panel');window.scrollTo({top:tabList.offsetTop-80,behavior:'smooth'});window.lucide?.createIcons()});
    const lightbox=panel.querySelector('#kili-gallery-lightbox');document.body.appendChild(lightbox);const image=lightbox.querySelector('[data-gallery-image]');const caption=lightbox.querySelector('[data-gallery-caption]');
    const grid=panel.querySelector('[data-gallery-grid]');
    const more=panel.querySelector('[data-gallery-more]');
    const status=panel.querySelector('[data-gallery-status]');
    let shown=0;
    function showMore(focusNew=false){
      const previous=shown;
      const batch=photos.slice(shown,shown+pageSize);
      grid.insertAdjacentHTML('beforeend',batch.map(photoCard).join(''));
      shown+=batch.length;
      more.hidden=shown>=photos.length;
      status.textContent=`Showing ${shown} of ${photos.length} photos`;
      if(focusNew)grid.children[previous]?.focus();
    }
    showMore();
    more.addEventListener('click',()=>showMore(true));

    let activePhoto;
    const closeButton=lightbox.querySelector('[data-gallery-close]');
    grid.addEventListener('click',event=>{
      const card=event.target.closest('[data-gallery-src]');
      if(!card)return;
      activePhoto=card;
      image.src=card.dataset.gallerySrc;
      image.alt=card.dataset.galleryCaption;
      caption.textContent=card.dataset.galleryTitle+' · '+card.dataset.galleryCaption;
      lightbox.classList.remove('hidden');
      lightbox.classList.add('flex');
      document.body.classList.add('overflow-hidden');
      closeButton.focus({preventScroll:true});
    });
    const close=()=>{
      lightbox.classList.add('hidden');
      lightbox.classList.remove('flex');
      document.body.classList.remove('overflow-hidden');
      activePhoto?.focus({preventScroll:true});
    };
    closeButton.addEventListener('click',close);
    lightbox.addEventListener('click',event=>{if(event.target===lightbox)close()});
    lightbox.addEventListener('keydown',event=>{
      if(event.key==='Escape')close();
      if(event.key==='Tab'){event.preventDefault();closeButton.focus();}
    });
  }
  document.addEventListener('DOMContentLoaded',openGallery);
})();
