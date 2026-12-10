/* Desktop quick navigation. Existing controls remain in their original containers. */
(function(){
  'use strict';
  const side=document.querySelector('.side');
  if(!side)return;
  const nav=document.createElement('nav');
  nav.id='hvDesktopNav';
  nav.setAttribute('aria-label','Разделы редактора / Editor sections');
  const sections=[
    {ru:'Профили',en:'Profiles',get:()=>document.getElementById('presets')?.closest('.group')},
    {ru:'Свет',en:'Light',get:()=>document.querySelector('#controls > .group')},
    {ru:'Цвет',en:'Color',get:()=>document.querySelectorAll('#controls > .group')[1]},
    {ru:'Кривые',en:'Curves',pro:true,get:()=>document.getElementById('curve')?.closest('details')},
    {ru:'Ретушь',en:'Retouch',pro:true,get:()=>document.getElementById('localPanel')},
    {ru:'Экспорт',en:'Export',get:()=>document.getElementById('save')?.closest('.group')},
    {ru:'Гистограмма',en:'Histogram',get:()=>document.getElementById('advancedHead')},
    {ru:'Пресеты',en:'Presets',get:()=>document.getElementById('presetName')?.closest('details')},
    {ru:'Проекты',en:'Projects',get:()=>document.getElementById('projectPanel')}
  ];
  for(const s of sections){
    const button=document.createElement('button');button.type='button';
    if(s.pro)button.dataset.hvPro='true';
    button.setAttribute('aria-pressed','false');
    for(const [lang,label] of [['ru',s.ru],['en',s.en]]){const span=document.createElement('span');span.lang=lang;span.textContent=label;button.append(span);}
    button.addEventListener('click',()=>{
      if(!matchMedia('(min-width:851px)').matches)return;
      const target=s.get();
      if(!target||target.getClientRects().length===0)return;
      if(target.tagName==='DETAILS')target.open=true;
      for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
      const offset=target.getBoundingClientRect().top-side.getBoundingClientRect().top+side.scrollTop-nav.offsetHeight-8;
      side.scrollTop=Math.max(0,offset);
    });
    nav.append(button);
  }
  side.prepend(nav);
})();
