'use strict';
// Одни и те же шаблоны для сборки HTML и для живого меню.
function menuView(dishes,state={}) {
const byId = Object.fromEntries(dishes.map(d => [d.id,d]));
const bars = [
  ['Пушкинская, 268Г', '+7 (901) 869-77-58', '163375301799'],
  ['Пушкинская, 165', '+7 (901) 865-22-99', '220257224337'],
  ['Клубная, 47А', '+7 (901) 868-69-12', '71898305415'],
  ['9 Января, 213', '+7 (952) 402-10-77', '6596304657'],
  ['Карла Маркса, 244', '+7 (951) 219-00-10', '28040580289'],
  ['Архитектора Макарова, 2/1', '+7 (901) 865-22-99', '232216249683']
];
const slides = [
  ['02795', 'Свиные рёбра BBQ', 'Арчи рекомендует'],
  ['01070', 'Том-ям', 'С морепродуктами'],
  ['02053', 'Крылышки Баффало', 'С огоньком']
];
const categories = [
  ['hits','Хиты','Хиты меню'], ['goriachie-bliuda','Горячее','Горячие блюда'],
  ['pizza','Пицца'], ['zakuski','Закуски'], ['salaty','Салаты'], ['supy','Супы'],
  ['bouly','Боулы'], ['kombo','Комбо'], ['deserty','Десерты'], ['all','Всё меню']
];
const hitOrder = ['02795','01070','02797','00723','01518','02906','00732'];
const icon = (id,extra = '') => '<svg aria-hidden="true" class="icon '+extra+'"><use href="#'+id+'"/></svg>';
const tel = n => 'tel:+' + n.replace(/\D/g,'');
const mapUrl = b => 'https://yandex.ru/maps/org/dyadya_archi/'+b[2]+'/';
const price = n => n.toLocaleString('ru-RU')+' ₽';
function pic(d, inGrid=false, index=-1) {
  if (d.illustrated) return '<img class="food-sketch" src="'+d.image+'" loading="lazy" decoding="async" alt="Рисунок блюда">';
  if (!d.image) return '<span class="no-picture"><img src="../images/logo.png" alt=""></span>';
  const hit=hitOrder.includes(d.id);
  if(!hit) state.loadCutouts?.();
  const preview=inGrid&&hit;
  const thumbnail=d.image.replace('.webp','-sm.webp');
  const sizes=preview?' srcset="'+thumbnail+' 488w, '+d.image+' 745w" sizes="(max-width: 700px) 46vw, (max-width: 1010px) 31vw, (max-width: 1700px) 22vw, 370px"':'';
  const timing=!inGrid?'loading="eager"':index<2?'fetchpriority="high"':index<4?'loading="eager"':'loading="lazy"';
  const image='<img class="plate'+(hit?'':' extra')+'" data-sku="'+d.id+'" '+timing+' decoding="async" width="752" height="552"'+sizes+' src="'+d.image+'" alt="">';
  return preview?'<picture><source media="(max-width: 540px)" srcset="'+thumbnail+'">'+image+'</picture>':image;
}
function dishName(d,detail=false) {
  if (!d.group.startsWith('pitstsa') || d.id==='03161') return d.name;
  return 'Пицца «'+d.name+'»'+(detail ? (d.group==='pitstsa-mal' ? ', маленькая' : ', большая') : '');
}
function heart(d) {
  const marked = state.favs?.has(d.id) || false;
  return '<button class="like" aria-pressed="'+marked+'" data-favorite="'+d.id+'" aria-label="'+
    (marked?'Убрать из избранного':'В избранное')+' — '+dishName(d,true)+'">'+icon('heart')+'</button>';
}
function qty(d,hero=false) {
  const cart=state.cart||{};
  if(cart[d.id]) return '<div class="qty" role="group" aria-label="Количество — '+dishName(d,true)+'">'+
    '<button data-dec="'+d.id+'" aria-label="Уменьшить количество">'+icon('remove')+'</button><span>'+cart[d.id]+'</span>'+
    '<button data-inc="'+d.id+'" aria-label="Увеличить количество" '+(cart[d.id]>=99?'disabled':'')+'>'+icon('add')+'</button></div>'+
    (hero?'<b>'+price(d.price*cart[d.id])+'</b>':'');
  if(hero) return '<button data-inc="'+d.id+'" class="pill yellow" aria-label="В корзину — '+dishName(d)+', '+price(d.price)+'">'+price(d.price)+icon('add')+'</button>';
  return '<button class="round yellow plus" aria-label="Добавить в корзину — '+dishName(d,true)+'" data-inc="'+d.id+'">'+icon('add')+'</button>';
}
// Фон привязан к блюду. В избранном и в результатах поиска он не меняется.
const artwork = {
  leaf:'00118 00723 02791 02902 00731 00130 01555 00354 00434 00726',
  sea:'01076 01070 00357',
  steam:'02910 03012 03108 02911 02694 02695 00710 02885',
  berry:'00732 02905 02319',
  bolt:'02797 03013 02913 03022 03041 00720 01739 00711 01446 03097',
  gold:'00117 00343 01975 01518 02688 02690 02055 00352 00708 03038',
  pizza:'03011 02691 02692 03161 02883',
  woods:'00721 02892 02908 02914 02884',
  citrus:'02906 02789 01791',
  coffee:'00733',
  fire:'02795 03095 03023 03040 02953 00717 02053 00727'
};
const themeByDish=Object.fromEntries(Object.entries(artwork).flatMap(([theme,ids])=>ids.split(' ').map(id=>[id,theme])));
const themeFor=d=>themeByDish[d.id]||'fire';
function badge(d) {
  const kind={'хит':'hit','новинка':'new','острое':'hot'}[d.labels[0]];
  if(!kind)return '';
  return '<span class="dish-label label-'+kind+'">'+d.labels[0]+'</span>';
}
function card(d,withSize=false,index=0) {
  return '<article class="card menu-item" data-theme="'+themeFor(d)+'"><button class="card-open" data-dish="'+d.id+'">'+
    '<span class="picture clean">'+pic(d,true,index)+badge(d)+'</span>'+
    '<span class="card-info"><span class="dish-name">'+dishName(d,withSize)+'</span>'+
    '<span class="meta">'+d.weight+' г'+(d.kcal?' &nbsp;·&nbsp; '+d.kcal+' ккал':'')+'</span></span></button>'+
    heart(d)+'<div class="card-bottom"><span class="price">'+price(d.price)+'</span><div data-count="'+d.id+'">'+qty(d)+'</div></div></article>';
}
const flame = '<svg aria-hidden="true" viewBox="0 0 42 48" fill="none"><path d="M22 46C9 46 2 38 3 28C3 20 9 15 11 11Q12 18 15 19C21 14 21 7 19 2Q32 6 33 23Q36 21 38 16C44 34 36 45 22 46Z" fill="currentColor"/><path d="M19 46Q6 39 22 24Q22 32 27 33L29 29Q34 42 24 46" fill="#101010"/></svg>';
function venue(b,i) {
  return '<div class="venue"><div><h3>'+b[0]+'</h3><a class="num" href="'+tel(b[1])+'">'+b[1]+'</a></div>'+
    '<div class="venue-links"><a href="'+mapUrl(b)+'" target="_blank" rel="noopener" aria-label="На карте — '+b[0]+'">На карте '+icon('ne')+'</a>'+
    '<button class="round" data-book="'+i+'" aria-label="Бронь — '+b[0]+'">'+icon('calendar')+'</button></div></div>';
}

function tabs(){
  return categories.map(([id,text])=>'<button data-category="'+id+'" aria-pressed="'+(id==='hits')+'">'+text+'</button>').join('');
}
function moreCard() {return '<button class="more-card card" data-category="all"><span class="more-copy"><span>Всё</span>меню</span><span class="round">'+icon('right')+'</span><span class="stamp" aria-hidden="true">× ×</span></button>'}
function grid(list,withSize) {return list.map((dish,i)=>card(dish,withSize,i)).join('')}
function barOptions() {return bars.map((b,i)=>'<option value="'+i+'">'+b[0]+'</option>').join('')}
return {byId,bars,slides,categories,hitOrder,icon,tel,mapUrl,price,pic,dishName,heart,qty,themeFor,flame,venue,tabs,moreCard,grid,barOptions};
}


'use strict';

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
let framing;
function loadCutouts(){
  if(framing) return;
  framing=document.createElement('link');
  framing.rel='stylesheet';
  framing.href='cutouts.css';
  document.body.classList.add('loading-frames');
  framing.onload=()=>document.body.classList.remove('loading-frames');
  framing.onerror=()=>{framing.onload();framing.remove();framing=null};
  document.head.append(framing);
}
const {byId,bars,slides,categories,hitOrder,icon,tel,mapUrl,price,pic,dishName,heart,qty,themeFor,flame,venue,tabs,moreCard,grid,barOptions}=menuView(dishes,{loadCutouts,get cart(){return cart},get favs(){return favs}});
const getSaved = (name,def) => {
  try {return JSON.parse(localStorage.getItem('archi-comic-'+name)) ?? def} catch {return def}
};
const save = (name,what) => {try {localStorage.setItem('archi-comic-'+name,JSON.stringify(what))} catch {}};
function readCart(fallback={}){
  const storage=getSaved('cart',fallback);
  return Object.fromEntries(dishes.filter(d => Number.isInteger(storage[d.id]) && storage[d.id] > 0 && storage[d.id]<=99).map(d=>[d.id,storage[d.id]]));
}
const readLikes=(fallback=[])=>new Set([].concat(getSaved('likes',fallback)).filter(id => byId[id]));
let cart=readCart();
let favs=readLikes();
const panel = $('#panel'), content = $('#panel-body');
const homePage = document.body.dataset.page==='home';
const daily=homePage && typeof specials!=='undefined' ? specials : null;
const heroControls=d=>daily?daily.controls(d):qty(d,true);
const homeLink = 'index.html';
let category = 'hits', size = 'mal', slide = 0, searching = false;
let branch = Number(getSaved('bar',0));
if (!bars[branch]) branch=0;
let noticeTimer;
function notify(msg) {
  const box = $('#notice');
  box.textContent = msg;
  box.classList.add('visible');
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(()=>box.classList.remove('visible'),1900);
}

function normalize(s) {return s.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]+/g,' ').trim()}
function render() {
  let list, title;
  if(searching) {
    const terms = normalize($('#query').value).split(/\s+/);
    list = dishes.filter(d => {
      const corpus = normalize([dishName(d,true), d.description,d.category,...d.labels].join(' '));
      return terms.every(t => corpus.includes(t));
    });
    title = $('#query').value.trim() ? 'Результаты поиска' : 'Всё меню';
  } else if(category==='saved') {
    list = dishes.filter(d => favs.has(d.id));
    title = 'Избранное';
  } else {
    const c = categories.find(c=>c[0]===category);
    title = c[2]||c[1];
    if(category==='hits') {list=hitOrder.map(id=>byId[id]); title+=flame}
    else if(category==='all') list=dishes;
    else if(category==='pizza') list=dishes.filter(d=>d.group==='pitstsa-'+size);
    else if(category==='zakuski') list=dishes.filter(d=>d.group.endsWith('zakuski'));
    else list=dishes.filter(d=>d.group===category);
  }
  $$('#sections button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.category===category));
  $('#favorites').setAttribute('aria-pressed',category==='saved'&&!searching);
  $('#menu-title').innerHTML=title;
  $('#sizes').hidden=category!=='pizza'||searching;
  $$('#sizes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.size===size));
  $('#products').innerHTML=list.length ? grid(list,category==='all'||category==='saved'||searching) :
    '<div class="empty">'+(searching?'<strong>Таких блюд не нашли</strong>Попробуйте другое название или ингредиент.':'<strong>Здесь появятся любимые блюда</strong>Нажмите на сердечко в меню.')+'</div>';
  const featureMore=category==='hits'&&!searching;
  $('.after-menu').hidden=featureMore;
  $('.quick-wallet').hidden=!featureMore;
  refreshArt();
  if(featureMore) $('#products').insertAdjacentHTML('beforeend',moreCard());
  $('#full-menu').innerHTML=category==='all' && !searching ? 'К началу меню '+icon('down','flip') : 'Всё меню '+icon('down');
}
function jumpToMenu(){
  if(!homePage){location.href=homeLink+'#menu';return}
  const y=$('#menu').getBoundingClientRect().top-$('.topbar').offsetHeight;
  if(Math.abs(y)>3) window.scrollBy({top:y,behavior:'instant'});
}
function selectCategory(c,shouldJump=true) {
  if(!homePage){location.href=homeLink+'#'+c;return}
  searching=false;
  $('.search-panel').hidden=true;
  $('#search').setAttribute('aria-expanded',false);
  $('#query').value='';
  category=c;
  render();
  if(shouldJump) jumpToMenu();
  const active=$('#sections [aria-pressed="true"]');
  if(active) {
    const rail=$('#sections');
    if(active.offsetLeft+active.offsetWidth>rail.scrollLeft+rail.clientWidth-25 || active.offsetLeft<rail.scrollLeft+14)
      rail.scrollLeft=active.offsetLeft-rail.offsetLeft-rail.clientWidth/2+active.offsetWidth/2;
  }
}
function enterSearch() {
  searching=true;
  $('.search-panel').hidden=false;
  $('#search').setAttribute('aria-expanded',true);
  render();jumpToMenu();
  $('#query').focus({preventScroll:true});
}
function endSearch(){
  selectCategory(category);
  $('#search').focus({preventScroll:true});
}
if(homePage) {
$('#search').onclick=enterSearch;
$('#end-search').onclick=endSearch;
$('#query').oninput=render;
$('#query').onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();endSearch()}};
$('#favorites').onclick=()=>selectCategory(category==='saved'?'hits':'saved');
$('#full-menu').onclick=()=>selectCategory('all');
$('#sections').addEventListener('scroll',e=>{e.target.classList.toggle('scrolled',e.target.scrollLeft>7)},{passive:true});
if(!$('#sections').children.length) $('#sections').innerHTML=tabs();
}
function like(id) {
  if(favs.has(id)) favs.delete(id); else favs.add(id);
  save('likes',[...favs]);
  if(category==='saved'&&!searching) render();
  $$('[data-favorite="'+id+'"]').forEach(btn=>{
    const yes=favs.has(id);
    btn.setAttribute('aria-pressed',yes);
    btn.setAttribute('aria-label',(yes?'Убрать из избранного':'В избранное')+' — '+dishName(byId[id],true));
  });
}
function loadArt(img) {
  if (img.dataset.srcset) {img.srcset=img.dataset.srcset;delete img.dataset.srcset}
  if (img.dataset.src) {img.src=img.dataset.src;delete img.dataset.src}
}
// Некоторые мобильные браузеры заранее загружают даже очень далёкие loading=lazy.
// Постеры и фотокарточки появляются перед попаданием в область просмотра.
const nearObserver = 'IntersectionObserver' in window ? new IntersectionObserver((entries,obs)=>{
  for (const {target,isIntersecting} of entries) if(isIntersecting) {
    loadArt(target);
    obs.unobserve(target);
  }
},{rootMargin:matchMedia('(max-width:700px)').matches?'260px 0px':'100px 0px'}) : null;
for (const img of $$('img[data-src]:not([data-slide-src])')) {
  if(nearObserver) nearObserver.observe(img); else loadArt(img);
}
const bgObserver='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    entry.target.classList.remove('waiting');
    bgObserver.unobserve(entry.target);
  }
},{rootMargin:'250px 0px'}) : null;
function refreshArt(){
  if(!bgObserver)return;
  bgObserver.disconnect();
  $$('.menu-item').forEach((item,i)=>{
    if(i<4)return;
    item.classList.add('waiting');
    bgObserver.observe(item);
  });
}
function setSlide(i) {
  slide=(i+slides.length)%slides.length;
  const [id,title,caption]=slides[slide];
  document.body.dataset.scene=slide;
  $('.hero').className='hero poster slide-'+slide;
  $$('.hero-images img').forEach((img,j)=>{
    if(slide===j && (j!==0 || !img.hasAttribute('data-src') || i!==0 || !nearObserver))loadArt(img);
    img.classList.toggle('current',j===slide);
  });
  $$('.progress button').forEach((b,j)=>b.setAttribute('aria-current',j===slide));
  $('.hero-name').dataset.dish=id;
  $('.headline').textContent=title;
  $('.annotation').textContent=caption;
  daily?.present(byId[id]);
  $('#hero-actions').innerHTML=heroControls(byId[id]);
  $('.hero').dispatchEvent(new Event('archi:slide'));
}
let lastSwipe=0;
if(homePage){
let startX=0,startY=0;
$('.hero').addEventListener('touchstart',e=>{
  startX=e.touches[0].clientX;startY=e.touches[0].clientY;
},{passive:true});
$('.hero').addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;
  if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.5) {
    lastSwipe=Date.now();setSlide(slide+(dx<0?1:-1));
  }
},{passive:true});
$('.hero').addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
    e.preventDefault();setSlide(slide+(e.key==='ArrowRight'?1:-1));
  }
});
}

function show(kind,markup) {
  content.innerHTML=markup;
  panel.className=kind;
  if(!panel.open) panel.showModal();
  panel.scrollTop=0;
}
function heading(t) {return '<h2 class="drawer-title" id="panel-title">'+t+'</h2>'}
function showDish(id) {
  const d=byId[id];
  const choices=dishes.filter(s=>d.group.startsWith('pitstsa') && d.name===s.name);
  let choose='';
  if(choices.length>1) choose='<div class="choose-size">'+choices.map(s=>'<button data-dish="'+s.id+'" aria-pressed="'+(s.id===d.id)+'">'+(s.group.endsWith('mal')?'Маленькая':'Большая')+'</button>').join('')+'</div>';
  show('details','<div class="picture clean" data-theme="'+themeFor(d)+'">'+pic(d)+heart(d)+'</div>'+
    '<div class="dish-content"><h2 class="dish-title" id="panel-title">'+dishName(d)+'</h2>'+
    '<p class="nutrition">'+d.weight+' г &nbsp;·&nbsp; '+d.kcal+' ккал'+(d.labels.length?' &nbsp;·&nbsp; '+d.labels.join(', '):'')+'</p>'+
    (d.description?'<p>'+d.description+'</p>':'')+(d.illustrated?'<p class="illustration-note">Блюдо показано на рисунке. Подача в баре может отличаться.</p>':'')+choose+
    '<div class="dialog-foot"><span class="price">'+price(d.price)+'</span><div data-choice="'+d.id+'">'+dishControl(d)+'</div></div></div>');
}
function dishControl(d){
  return cart[d.id]?qty(d):'<button class="pill yellow" data-inc="'+d.id+'">'+icon('add')+'В корзину</button>';
}
function locations(){
  show('drawer',heading('Бары Ижевска')+'<p>Выберите бар, чтобы посмотреть его на карте или забронировать столик.</p>'+bars.map(venue).join(''));
}
function book(i=branch) {
  changeBranch(i);
  const b=bars[branch];
  show('drawer booking', heading('Бронь стола')+
    '<p>Выберите бар и позвоните нам или напишите ВКонтакте. Укажите дату, время и количество гостей.</p>'+
    '<label for="bar-select">Бар</label><select id="bar-select">'+bars.map((a,j)=>'<option value="'+j+'" '+(branch===j?'selected':'')+'>'+a[0]+'</option>').join('')+'</select>'+
    '<a class="map-link" target="_blank" rel="noopener" href="'+mapUrl(b)+'">'+icon('pin')+' На карте '+icon('ne')+'</a>'+
    '<div class="schedule"><p>Вс – чт <b>до 02:00</b></p><p>Пт и сб <b>до 04:00</b></p></div>'+
    '<a class="yellow pill" href="'+tel(b[1])+'">'+icon('phone')+b[1]+'</a>'+
    '<a class="pill outline" target="_blank" rel="noopener" href="https://vk.me/uncle_archi_bar">Написать ВКонтакте '+icon('ne')+'</a>'+
    '<p class="fineprint">Бронь действует после подтверждения сотрудником бара.</p>');
  $('#bar-select').onchange=e=>{book(e.target.value);$('#bar-select').focus()};
}
function navigation() {
  const phone=$('.footer-contact .foot-phone').cloneNode(true);
  phone.querySelector('select').removeAttribute('id');
  const vk=$('.social-links .vk').cloneNode(true);
  vk.replaceChildren(vk.querySelector('svg'));

  show('navigation',
    '<h2 class="sr" id="panel-title">Навигация по сайту «Дядя Арчи»</h2>'+
    '<div class="nav-head">'+$('.tools .city').outerHTML+$('.tools .book').outerHTML+'</div>'+
    '<nav aria-label="Разделы сайта">'+$('.main-nav').innerHTML+'</nav>'+
    '<div class="nav-contacts">'+phone.outerHTML+
      '<a class="nav-mail" href="mailto:archidad7@gmail.com"><span>По вопросам Карты Арчи</span>archidad7@gmail.com</a>'+
      '<div class="nav-social">'+
        '<a href="https://t.me/UncleArchie_bot" target="_blank" rel="noopener noreferrer" aria-label="Бонусный бот Дяди Арчи в Telegram" title="Бонусный бот в Telegram">'+
          '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M21.7 3.2 2.8 10.5c-1.6.6-1.6 1.5-.3 1.9l4.8 1.5 10.9-6.8c.5-.3.9-.1.6.2L10 15.4l-.3 4.7c.5 0 .7-.2 1-.5l2.4-2.3 5.2 3.9c1 .5 1.6.2 1.9-1l3.1-15.5c.3-1.5-.5-2-1.6-1.5Z"/></svg></a>'+vk.outerHTML+
      '</div>'+
    '</div>'+
    '<div class="nav-perks">'+
      '<p>Копи до&nbsp;10% бонусами на&nbsp;Карте Арчи и&nbsp;оплачивай ими до&nbsp;половины счёта.</p>'+
      '<div class="nav-passes">'+$('.footer-menu .wallet-button').outerHTML+
        '<button type="button" class="wallet-button" data-panel="wallet" aria-label="Показать QR-код бонусной карты">'+
          '<svg class="wallet-icon" viewBox="0 0 26 26" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linejoin="round" aria-hidden="true"><path d="M2 2h8v8H2zM16 2h8v8h-8zM2 16h8v8H2z"/><path stroke-width="2.8" d="M5 6h2m12 0h2M5 20h2m7-5h5v4h5m-10 0v5h5m4-8v-3m0 12v-3"/></svg><span>Показать <b>QR-код</b></span>'+
        '</button>'+
      '</div>'+
    '</div>'+
    '<div class="nav-foot">'+$('.topbar .brand').outerHTML+
      '<div>'+$('.legal-links a[href="privacy.html"]').outerHTML+'<p>'+$('.credits').textContent+'</p></div>'+
    '</div>');

  const picker=content.querySelector('.address-picker select');
  picker.value=String(branch);
  picker.onchange=()=>changeBranch(picker.value);
  if(homePage) content.querySelector('nav .active')?.setAttribute('aria-current','location');
  content.scrollTop=0;
}
function total() {return Object.keys(cart).reduce((sum,id)=>sum+byId[id].price*cart[id],0)}
function basketBadge(){
  const count=Object.values(cart).reduce((n,k)=>n+k,0);
  $('.basket b').textContent=count;
  $('.basket b').hidden=!count;
  $('.basket span').textContent=count?price(total()):'Корзина';
  $('.basket').setAttribute('aria-label',count?'Корзина, '+ count+' шт., '+price(total()):'Корзина');
}
function change(id,step){
  const n=(cart[id]||0)+step;
  if(n>99)return;
  if(n>0)cart[id]=n;else delete cart[id];
  save('cart',cart);basketBadge();
  const d=byId[id], selected=$('[data-choice="'+id+'"]');
  $$('[data-count="'+id+'"]').forEach(item=>item.innerHTML=qty(d));
  if(selected) selected.innerHTML=dishControl(d);
  if(homePage && slides[slide][0]===id) $('#hero-actions').innerHTML=heroControls(d);
  if(panel.open && panel.classList.contains('bag')) {
    const y=panel.scrollTop;showCart();panel.scrollTop=y;
  } else if(!panel.open && step>0 && n===1) notify('В корзине — '+dishName(d));
}
function showCart() {
  const list=Object.keys(cart).map(id=>byId[id]);
  const markup=list.map(d=>'<div class="cart-row">'+
    '<span class="picture clean" data-theme="'+themeFor(d)+'">'+pic(d)+'</span><div><h3>'+dishName(d,true)+'</h3><p class="meta">'+d.weight+' г &nbsp;·&nbsp; '+price(d.price)+'</p>'+
    '<div class="row">'+qty(d)+'<b>'+price(d.price*cart[d.id])+'</b></div></div></div>').join('');
  show('drawer bag',heading('Корзина')+(list.length?
    '<p>Покажите список официанту или скопируйте его для сообщения в бар.</p>'+markup+
    '<div class="total row"><b>Итого</b><strong>'+price(total())+'</strong></div>'+
    '<button class="pill yellow" id="copy-list">'+icon('copy')+'Скопировать заказ</button>'+
    '<textarea readonly id="copy-fallback" hidden aria-label="Список блюд"></textarea>'+
    '<a class="pill outline" href="https://vk.me/uncle_archi_bar" target="_blank" rel="noopener">Написать ВКонтакте '+icon('ne')+'</a>'+
    '<button class="more" data-to-menu>Вернуться в меню</button>':
    '<div class="cart-empty"><img class="cart-art" width="760" height="760" alt="" src="../images/comic-bag.webp"><h3>В корзине пока пусто</h3><p>Выберите блюда в меню, и мы посчитаем сумму.</p>'+
    '<button class="pill yellow" data-to-menu>Смотреть меню</button></div>'));
  if(list.length)$('#copy-list').onclick=async()=>{
    const order=['Здравствуйте! Подскажите, можно ли заказать эти блюда?',...list.map(d=>dishName(d,true)+' — '+cart[d.id]+' шт. × '+price(d.price)),'Итого '+price(total())].join('\n');
    const btn=$('#copy-list'),fallback=$('#copy-fallback');
    try{await navigator.clipboard.writeText(order);btn.textContent='Заказ скопирован'}
    catch{
      fallback.hidden=false;fallback.value=order;fallback.select();
      let done=false;try{done=document.execCommand('copy')}catch{}
      if(done){fallback.hidden=true;btn.textContent='Заказ скопирован'}else{btn.textContent='Скопируйте текст ниже'}
    }
  };
}
const panels={locations,booking:book,navigation,cart:showCart};
panel.addEventListener('click',e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a');
  if(Date.now()-lastSwipe<330 && e.target.closest('.hero')) {e.preventDefault();return}
  if(!b){if(e.target.closest('.hero') && !e.target.closest('.hero-controls, #hero-actions'))showDish(slides[slide][0]);return}
  if(panel.open && (b.matches('a[href^="#"]')||b.closest('.navigation')))panel.close();
  const data=b.dataset;
  if(data.panel)panels[data.panel]();
  else if(b.hasAttribute('data-close'))panel.close();
  else if(b.hasAttribute('data-to-menu')){panel.close();jumpToMenu()}
  else if(!data.jump && b.matches('a[href="#menu"]')){e.preventDefault();selectCategory('hits')}
  else if(data.jump){e.preventDefault();if(data.jump==='pizza')size='mal';selectCategory(data.jump)}
  else if(data.book!==undefined)book(data.book);
  else if(data.dish)showDish(data.dish);
  else if(data.inc||data.dec) {
    const parent=b.closest('[data-count],[data-choice],#hero-actions')||panel;
    change(data.inc||data.dec,data.inc?1:-1);
    if(e.detail===0)parent.querySelector('button[data-'+(data.inc?'inc':'dec')+'="'+(data.inc||data.dec)+'"]')?.focus({preventScroll:true});
  }
  else if(data.favorite)like(data.favorite);
  else if(data.step)setSlide(slide+Number(data.step));
  else if(data.slide!==undefined)setSlide(Number(data.slide));
  else if(data.category)selectCategory(data.category);
  else if(data.size){size=data.size;render();jumpToMenu()}
});
function updateAnchor() {
  const showBars=$('#bars').getBoundingClientRect().top<innerHeight*.44;
  $('.main-nav [href="#bars"]').classList.toggle('active',showBars);
  $('.main-nav [href="#menu"]').classList.toggle('active',!showBars);
}
if(homePage){
  $('#from-pizza').textContent=Math.min(...dishes.filter(d=>d.group.startsWith('pitstsa')).map(d=>d.price));
  if(!$('#venues').children.length) $('#venues').innerHTML=bars.map(venue).join('');
  window.addEventListener('scroll',updateAnchor,{passive:true});
  const section=location.hash.slice(1);
  if(section==='saved'||categories.some(([key])=>key===section)){
    selectCategory(section);
    requestAnimationFrame(jumpToMenu);
  }else if(!$('#products').children.length) render();
  else {
    // До загрузки JS все семь хитов и цены уже есть в HTML.
    for(const node of $$('[data-count]')) {
      const id=node.dataset.count;
      if(cart[id]) node.innerHTML=qty(byId[id]);
    }
    for(const node of $$('[data-favorite]')) {
      const id=node.dataset.favorite;
      if (favs.has(id)) node.outerHTML=heart(byId[id]);
    }
    refreshArt();
  }
  setSlide(daily?daily.first():0);updateAnchor();
}
basketBadge();

/* Нижняя часть страницы и быстрый выбор бара */
const addressSelect = $('#footer-bar');
if(!addressSelect.children.length) addressSelect.innerHTML=barOptions();
function changeBranch(index,persist=true) {
  branch = Number(index);
  const [address, number] = bars[branch];
  for(const block of $$('.foot-phone')) {
    block.querySelector('select').value=String(branch);
    block.querySelector('.selected-address').textContent=address;
    const phone=block.querySelector('.call-bar');
    phone.href=tel(number);
    phone.querySelector('.phone-number').textContent=number;
    phone.setAttribute('aria-label','Позвонить в бар на улице '+address+', '+number);
  }
  if(persist) save('bar',branch);
}
addressSelect.addEventListener('change',()=>changeBranch(addressSelect.value));
changeBranch(branch,false);

// При возврате назад браузер может восстановить старую корзину и значение select.
window.addEventListener('pageshow', event=>{
  if(event.persisted){
    cart=readCart();
    favs=readLikes();
    basketBadge();
    if(homePage){render();setSlide(slide)}
    if(panel.open&&panel.classList.contains('bag'))showCart();
  }
  requestAnimationFrame(()=>{
    const selected=Number(getSaved('bar',0));
    if(bars[selected]&&selected!==branch)changeBranch(selected,false);
    if(addressSelect.value!==String(branch))addressSelect.value=String(branch);
  });
});

function showCode(isCard) {
  const title=isCard?'Бонусная карта':'Меню с собой';
  const imageURL=isCard?'../images/wallet-qr.png':'../images/menu-qr.png';
  const url=isCard?$('.footer-menu .wallet-button').href:'https://unclearchie.myresto.online/ru/';
  const message=isCard?'Наведи камеру телефона на QR-код и открой страницу карты. Подтверди номер по СМС и добавь карту в Wallet.':'Наведи камеру телефона на QR-код или открой меню по ссылке.';
  show('code-dialog',heading(title)+'<p>'+message+'</p>'+
    '<img class="large-qr" width="492" height="492" alt="QR-код — '+title+'" src="'+imageURL+'">'+
    '<a class="yellow pill" href="'+url+'" target="_blank" rel="noopener noreferrer">'+(isCard?'Добавить в Wallet':'Открыть меню')+' '+icon('ne')+'</a>');
}
panels.wallet=()=>showCode(true);
panels.qr=()=>showCode(false);
panels.reset=()=>{
  show('drawer data-notice',heading('Очистить данные?')+
    '<p>Корзина, избранное и выбор бара удалятся из этого браузера. Бонусная карта и баланс сохранятся.</p>'+
    '<button class="pill yellow" data-close>Отмена</button><button class="pill outline" id="reset-now">Очистить данные сайта</button>');
  $('#reset-now').onclick=()=>{
    try {
      ['bar','cart','likes'].forEach(key=>localStorage.removeItem('archi-comic-'+key));
    }catch{
      show('drawer',heading('Доступ ограничен')+'<p>Проверь настройки хранения данных в браузере.</p><button class="pill outline" data-close>Закрыть</button>');
      return;
    }
    favs.clear();cart={};changeBranch(0,false);basketBadge();
    if(homePage){render();setSlide(slide)}
    panel.close();notify('Корзина и настройки очищены');
  };
};
