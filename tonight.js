// Параметры пожелания остаются в браузере. Бронь подтверждает сам бар.
function quickBooking(index) {
  changeBranch(index);
  const now=specials.clock();
  const roundUp=Math.ceil((now.minutes+1)/15)*15;
  const initial=Math.max(19*60,roundUp);
  const date=new Date(now.date);
  if(initial>=1440)date.setUTCDate(date.getUTCDate()+1);
  const pad=n=>String(n).padStart(2,'0');
  const hour=pad(Math.floor(initial/60)%24)+':'+pad(initial%60);
  const dateLabel=iso=>new Date(iso).toLocaleDateString('ru-RU',{timeZone:'UTC',day:'numeric',month:'long'});
  const vk=$('.social-links .write-vk').href;

  show('quick-book booking',
    '<div class="quick-title"><span>Ижевск</span><h2 id="panel-title">Столик на сегодня</h2></div>'+
    '<div class="quick-fields">'+
      '<div class="quick-row"><label for="bar-select">Бар</label><a class="quick-map" target="_blank" rel="noopener">На карте '+icon('ne')+'</a></div>'+
      '<div class="quick-field">'+icon('pin')+'<select id="bar-select">'+barOptions()+'</select>'+icon('down')+'</div>'+
      '<div class="quick-when">'+
        '<label>Дата<span class="quick-field"><span id="quick-day" aria-hidden="true"></span>'+icon('calendar')+
          '<input aria-label="Дата брони" type="date" required min="'+now.date+'" value="'+date.toISOString().slice(0,10)+'"></span></label>'+
        '<label>Время в Ижевске<span class="quick-field"><span id="quick-hour" aria-hidden="true"></span>'+
          '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg>'+
          '<input aria-label="Время в Ижевске" type="time" required value="'+hour+'"></span></label>'+
      '</div>'+
      '<div class="quick-row quick-guests"><label for="quick-count">Гостей</label><div class="stepper">'+
        '<button type="button" aria-label="Уменьшить число гостей">'+icon('remove')+'</button>'+
        '<input type="number" id="quick-count" inputmode="numeric" min="1" max="99" required value="2">'+
        '<button type="button" aria-label="Увеличить число гостей">'+icon('add')+'</button>'+
      '</div></div>'+
      '<div class="quick-message">'+
        '<div class="quick-row"><span>Текст для VK</span><button type="button" id="quick-copy">'+icon('copy')+'Скопировать</button></div>'+
        '<p id="quick-text"></p><p id="quick-status" role="status"></p>'+
      '</div>'+
      '<a class="pill yellow quick-call">'+icon('phone')+'<span></span></a>'+
      '<a class="pill outline quick-chat" href="'+vk+'" target="_blank" rel="noopener noreferrer">Открыть чат в VK '+icon('ne')+'</a>'+
      '<p class="quick-note">Позвони или отправь текст в чат. Столик забронирован после подтверждения бара.</p>'+
    '</div>');
  const venue=$('#bar-select'),day=$('.quick-when [type=date]'),time=$('.quick-when [type=time]');
  const count=$('#quick-count'),[minus,plus]=$$('.stepper button');
  const message=$('#quick-text'),status=$('#quick-status'),copy=$('#quick-copy');
  const call=$('.quick-call');
  venue.value=String(branch);
  function sync(){
    const current=specials.clock(),[address,number]=bars[Number(venue.value)];
    const guests=count.valueAsNumber;
    const iso=day.value, at=time.value;
    const when=dateLabel(iso||current.date);
    day.min=current.date;
    $('#panel-title').textContent=iso===current.date?'Столик на сегодня':'Бронь стола';
    $('.quick-map').href=mapUrl(bars[Number(venue.value)]);
    call.href=tel(number);
    call.querySelector('span').textContent='Позвонить · '+number;
    $('#quick-day').textContent=iso?when:'Выбрать';
    $('#quick-hour').textContent=at||'Выбрать';
    minus.disabled=guests<=1;plus.disabled=guests>=99;
    let error='';
    if(!iso||!at)error='Выбери дату и время.';
    else if(!day.validity.valid||iso===current.date&&time.valueAsNumber/60000<=current.minutes)
      error='Это время уже прошло. Выбери другое время или дату.';
    else if(!count.validity.valid)error='Укажи число гостей от 1 до 99.';
    const group=['','одного','двоих','троих','четверых'][guests] ||
      guests+(guests%10===1&&guests%100!==11?' человека':' человек');
    const request='Здравствуйте! Можно забронировать столик на '+group+' '+when+' в '+at+'? Адрес — '+address+'.';
    const text=error||request;
    if(message.textContent!==text) status.textContent='';
    message.textContent=text;
    message.classList.toggle('warning',Boolean(error));
    copy.disabled=Boolean(error);
    return !error;
  }
  venue.onchange=()=>{changeBranch(venue.value);sync()};
  minus.onclick=()=>{count.stepDown();sync()};
  plus.onclick=()=>{count.stepUp();sync()};
  for(const input of [day,time,count])input.oninput=input.onchange=sync;
  for(const input of [day,time])input.onclick=()=>{try{input.showPicker?.()}catch{}};
  copy.onclick=async()=>{
    if(!sync())return;
    const text=message.textContent;
    try{
      await navigator.clipboard.writeText(text);
      if(message.textContent===text)status.textContent='Скопировано. Вставь текст в чат с баром.';
    }catch{
      const selection=window.getSelection();
      selection.selectAllChildren(message);
      let done=false;
      try{done=document.execCommand('copy')}catch{}
      status.textContent=done?'Скопировано. Вставь текст в чат с баром.':'Скопируй выделенный текст и вставь его в чат.';
    }
  };
  sync();
}
