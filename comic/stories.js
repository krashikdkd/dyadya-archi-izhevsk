'use strict';
// Здесь только описания. Контакты кандидат оставляет в анкете на hr.uarchi.ru.
(() => {
  const page=document.body.dataset.page;
  if(!['about','career'].includes(page))return;
  const photos=$$('[data-gallery] img').map(img=>[img.src,img.alt]);
  if(page==='about')photos.push(
    ['../images/lights.webp','Зал с зелёными диванами и вывеской Дяди Арчи'],
    ['../images/tables.webp','Большие окна в зале бара на Макарова']
  );
  const row=$('.snapshot-row');
  if(row){
    const cards=Array.from(row.querySelectorAll('.snapshot'));
    row.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      const i=cards.indexOf(e.target);
      if(i<0)return;
      const target=e.key==='Home'?0:e.key==='End'?cards.length-1:i+(e.key==='ArrowRight'?1:-1);
      e.preventDefault();
      if(!cards[target])return;
      cards[target].focus({preventScroll:true});
      cards[target].scrollIntoView({block:'nearest',inline:'start',behavior:'instant'});
    });
  }
  let photo=0, finger;
  function flipGallery(step) {
    photo=(photo+step+photos.length)%photos.length;
    const [url,label]=photos[photo], img=$('.lightbox img');
    img.src=url;img.alt=label;
    $('.lightbox figcaption').textContent=label;
    $('.lightbox output').textContent=(photo+1)+' / '+photos.length;
  }
  $$('[data-gallery]').forEach(button=>button.onclick=()=>{
    photo=Number(button.dataset.gallery);
    show('lightbox','<h2 class="sr" id="panel-title">Фотографии Дяди Арчи</h2><figure><img alt=""><figcaption aria-live="polite"></figcaption></figure>'+
      '<div class="gallery-controls"><button class="round" data-back aria-label="Предыдущее фото">'+icon('right','flip')+'</button><output></output><button class="round" data-next aria-label="Следующее фото">'+icon('right')+'</button></div>');
    flipGallery(0);
    $('[data-next]').onclick=()=>flipGallery(1);
    $('[data-back]').onclick=()=>flipGallery(-1);
  });
  panel.addEventListener('keydown',e=>{
    if(panel.classList.contains('lightbox')&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();flipGallery(e.key==='ArrowRight'?1:-1);
    }
  });
  panel.addEventListener('touchstart',e=>{finger=e.touches[0]},{passive:true});
  panel.addEventListener('touchend',e=>{
    if(!finger||!panel.classList.contains('lightbox'))return;
    const dx=e.changedTouches[0].clientX-finger.clientX,dy=e.changedTouches[0].clientY-finger.clientY;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)flipGallery(dx<0?1:-1);
  },{passive:true});
  if(page!=='career')return;
  // Название, доход от, отдел, задачи, условия, фотография для витрины.
  const jobs=[
    ['Официант',70000,'hall','Помогай гостям разобраться в меню, принимай заказы и подавай блюда.','Можно начать без опыта. Предусмотрены гибкие смены, питание, форма и развоз после работы.','../images/why-tall.webp'],
    ['Бармен',60000,'hall','Готовь напитки, подсказывай, что подойдёт к заказу, и следи за барной стойкой.','Научим работать с барной картой. Есть чаевые и премии, выдаём форму и обеспечиваем питание.','../images/perk-photo-3.webp'],
    ['Повар на цех пиццы',88000,'kitchen','Работай с тестом и начинками, следи за выпечкой и подачей пиццы.','Фиксированная ставка, обучение на кухне, форма, обеды и медосмотр за счёт компании.','../images/pizza-chef.webp'],
    ['Хостес',25000,'hall','Встречай гостей и помогай им освоиться в зале.','Официальное оформление, гибкий график и развоз после закрытия.','../images/perk-photo-2.webp'],
    ['Повар горячего цеха',92000,'kitchen','Готовь горячие блюда и следи за качеством каждой порции даже в самые загруженные часы.','Стабильная ставка, помощь с медосмотром, питание и развоз после работы.'],
    ['Повар холодного цеха',88000,'kitchen','Собирай салаты и закуски, проверяй свежесть продуктов и подачу.','Обучение, форма, питание, оплаченный медосмотр и развоз.'],
    ['Заготовщик',66000,'kitchen','Готовь продукты к началу смены и обеды для команды. Следи за свежестью заготовок.','Постоянный график и ставка. Предоставляем форму, питание и оплачиваем медосмотр.'],
    ['Повар-универсал',67000,'kitchen','Работай на разных участках кухни. Подхватывай заказы там, где больше всего нужна помощь.','Можно работать по вечерам. Предусмотрены питание, обучение и помощь с медкнижкой.'],
    ['Помощник повара',24000,'kitchen','Помогай поварам готовить продукты к смене и делай наши сырные шарики.','Обучаем с нуля. Смена длится восемь часов, время начала можно обсудить. Выдаём форму.'],
    ['Су-шеф',95000,'kitchen','Распределяй задачи между поварами, отвечай за темп работы кухни и качество готовых блюд.','Постоянная ставка, форма, питание и оплаченный медосмотр.'],
    ['Шеф-повар',100000,'kitchen','Создавай новые блюда, обновляй меню и отвечай за кухню от закупок до выдачи.','Ты сможешь собрать свою команду, выстроить процессы и планировать закупки.'],
    ['Уборщица/мойщица посуды',230,'hall','Поддерживай чистоту в зале и в служебных помещениях, мой посуду.','Можно выбрать утреннюю, вечернюю или полную смену. Выдаём форму и обеспечиваем питание.'],
    ['Администратор ресторана',65000,'hall','Веди смену, координируй работу зала, общайся с гостями и следи за отчётностью.','Есть утренние и вечерние смены, бонусы и развоз.'],
    ['Управляющий рестораном',100000,'hall','Собирай и обучай команду, организуй работу ресторана и отвечай за его результаты.','График 5/2, оклад с премией по результатам и обучение за счёт компании.']
  ];
  const pay=i=>'от '+price(jobs[i][1])+(jobs[i][1]===230?' в час':'');
  function filterJobs(group){
    const cards=[],rows=[];
    jobs.forEach(([name,amount,department,task,terms,pic],i)=>{
      if(group!=='all'&&group!==department)return;
      const label='<span class="job-info"><span class="job-name">'+name.replace('/','/<wbr>')+'</span><span class="pay">'+pay(i)+'</span></span>';
      const detail='<span class="round">'+icon('add')+'</span>';
      if(pic)cards.push('<button data-job="'+i+'" class="portrait-job"><img alt="" loading="lazy" src="'+pic+'">'+label+detail+'</button>');
      else rows.push('<button data-job="'+i+'">'+label+detail+'</button>');
    });
    const target=$('#openings');
    target.classList.toggle('kitchen',group==='kitchen');
    target.innerHTML='<div class="job-cards">'+cards.join('')+'</div><div class="job-rows">'+rows.join('')+'</div>';
    $$('.job-filters button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.team===group)));
    $('#job-summary').textContent='Показано вакансий — '+(cards.length+rows.length)+'.';
  }
  $$('.job-filters button').forEach(b=>b.onclick=()=>filterJobs(b.dataset.team));
  $('#openings').onclick=e=>{
    const button=e.target.closest('[data-job]');
    if(!button)return;
    const i=Number(button.dataset.job);
    const [name,,dept,task,terms]=jobs[i];
    show('drawer job-detail','<span class="ink-note">'+(dept==='hall'?'Зал':'Кухня')+' · Ижевск</span>'+heading(name.replace('/','/<wbr>'))+
      '<p class="job-pay">'+pay(i)+'</p><h3>Чем займёшься</h3><p>'+task+'</p><h3>Условия работы</h3><p>'+terms+'</p>'+
      '<a class="yellow pill" href="https://hr.uarchi.ru/#anketa" rel="noopener" target="_blank">Заполнить анкету '+icon('ne')+'</a>'+
      '<a class="pill outline" href="tel:+73412918711">'+icon('phone')+'+7 (3412) 91-87-11</a>'+
      '<p class="fineprint">В анкете выбери город Ижевск, вакансию «'+name+'» и удобный адрес.</p>');
  };
  filterJobs('all');
})();
