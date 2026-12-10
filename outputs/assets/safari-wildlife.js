(function(){
  const faq=`<details class="rounded-xl border border-white/10 bg-white/[.03] p-5"><summary class="flex cursor-pointer justify-between gap-5 font-black text-white">What wildlife can I expect to see?<i data-lucide="plus" class="chev h-5 w-5 shrink-0"></i></summary><div class="answer"><div class="pt-4 text-sm leading-relaxed text-white/65">Northern Tanzania is known for elephant, giraffe, zebra, wildebeest, buffalo, gazelle, antelope, baboon, blue monkey, hippo, hyena, and a broad range of birdlife. Tarangire, Ngorongoro, Lake Manyara, and the Serengeti each have a different rhythm; lions, leopards, black rhino, tree-climbing lions, and migration scenes are possible but never guaranteed. Your local guide follows current conditions and animal movement to make the most of the day.</div></div></details>`;
  document.addEventListener('DOMContentLoaded',()=>{
    const faqPanel=document.querySelector('[data-panel="faq"] .space-y-3');
    if(faqPanel)faqPanel.insertAdjacentHTML('afterbegin',faq);
    window.lucide?.createIcons();
  });
})();
