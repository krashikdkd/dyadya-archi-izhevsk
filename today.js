// Обе главные страницы используют календарь Ижевска, в том числе при открытии из другого часового пояса.
const specials = (() => {
  const local = new Intl.DateTimeFormat('en-GB', {
    timeZone:'Europe/Samara', year:'numeric', month:'2-digit', day:'2-digit',
    hourCycle:'h23', hour:'2-digit', minute:'2-digit', second:'2-digit'
  });
  function clock(now=new Date()){
    const {year,month,day,hour,minute,second}=Object.fromEntries(local.formatToParts(now).map(p=>[p.type,p.value]));
    return {date:year+'-'+month+'-'+day, minutes:Number(hour)*60+Number(minute), seconds:Number(second)};
  }
  const sequence=['02795','01070','02053'];
  function pick(date){
    const days=(Date.parse(date)-Date.UTC(2026,11,28))/86400000;
    return sequence[(days%sequence.length+sequence.length)%sequence.length];
  }
  let id=pick(clock().date),timer;
  function first(){return Math.max(0,slides.findIndex(s=>s[0]===id))}
  function refresh(){
    const now=clock(), next=pick(now.date);
    if(next!==id){
      const previous=slides[slide][0]===id;
      id=next;
      setSlide(previous?first():slide);
    }
    clearTimeout(timer);
    timer=setTimeout(refresh,1000*((1440-now.minutes)*60-now.seconds)+100);
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
  addEventListener('pageshow',refresh);
  function present(d){
    const featured=d.id===id, hero=document.querySelector('.hero');
    hero.toggleAttribute('data-daily',featured);
    hero.querySelector('.day-stamp').hidden=!featured;
    hero.setAttribute('aria-label',featured?'Блюдо дня':'Арчи рекомендует');
    const facts=hero.querySelector('.day-facts');
    facts.hidden=!featured;
    if(featured) facts.innerHTML='<strong>'+price(d.price)+'</strong><span>'+d.weight+' г</span>';
  }
  function controls(d){
    if(d.id!==id)return qty(d,true);
    if(cart[d.id])return qty(d);
    return '<button class="pill yellow try" data-inc="'+d.id+'" aria-label="Хочу попробовать — добавить в корзину, '+dishName(d)+', '+price(d.price)+'">Хочу попробовать '+icon('add')+'</button>';
  }
  return {clock,first,present,controls};
})();
