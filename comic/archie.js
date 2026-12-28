// У каждого исходного постера свой контур головы, оправа и положение глаз.
// Оригинал остаётся под прозрачным слоем на всё время анимации.
(() => {
  const stage=document.querySelector('.hero'), touch=stage.querySelector('.greet');
  const pictures=Array.from(stage.querySelectorAll('.hero-images img'));
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if(!ctx||!window.Path2D)return;
  canvas.className='acting-layer';
  stage.querySelector('.hero-images').append(canvas);
  const poses=[
    {
      size:1040, pivot:[510,304],height:64, accent:'#ffdf29',
      face:'M376 135 Q395 92 466 69 C541 43 626 73 644 150 C692 98 777 175 706 245 L696 275 Q759 331 713 413 Q672 476 575 507 L524 506 Q406 497 368 478 Q267 424 277 346 Q213 343 219 302 Q225 266 315 232 Q264 194 308 146 Q341 116 376 135Z',
      frame:'M410 206 Q450 202 539 223 L574 227 Q666 227 704 246 L706 262 L697 266 Q685 306 665 307 L626 305 Q618 276 594 267 Q555 253 530 267 Q503 291 454 281 Q424 277 418 232 L407 223Z',
      left:[482,247,42,27,.14],right:[642,265,36,25,.13],hinge:[345,268,415,217],
      gleam:[688,252],sparks:[778,211]
    },
    {
      size:1024,pivot:[519,252],height:61,accent:'#81f2ff',
      face:'M337 175 C291 103 384 46 425 93 Q457 24 549 33 Q623 33 652 106 C697 66 763 142 697 204 L684 241 Q740 291 711 361 Q684 420 606 445 L522 446 Q404 442 396 431 L441 411 L456 381 L434 349 L381 327 L320 322 L332 270 Q228 254 337 175Z',
      frame:'M434 171 Q467 168 552 200 L583 205 Q643 207 690 224 L691 238 L683 242 C674 281 663 281 622 274 Q605 240 567 236 Q543 231 527 240 Q496 256 458 241 Q441 237 439 193 L431 186Z',
      left:[494,213,36,23,.21],right:[636,241,34,23,.18],hinge:[375,203,438,184],
      gleam:[676,233],sparks:[755,178]
    },
    {
      size:1024,pivot:[446,303],height:65,accent:'#ffd327',
      face:'M282 114 Q356 45 469 55 Q552 57 581 136 Q645 113 637 193 L625 254 Q667 264 663 340 L642 399 Q575 455 493 506 Q441 557 360 530 Q268 491 230 405 Q202 336 251 272 L251 235 C177 206 204 97 282 114Z',
      frame:'M339 226 Q385 208 459 213 L496 210 Q568 195 633 198 L637 212 L628 218 Q625 264 602 268 L566 271 Q548 253 514 256 Q482 259 464 285 Q415 304 375 286 L352 248 L338 242Z',
      left:[411,251,43,28,-.095],right:[565,233,39,25,-.055],hinge:[294,295,345,236],
      gleam:[621,207],sparks:[707,130]
    }
  ];
  for(const pose of poses){
    pose.face=new Path2D(pose.face);
    pose.frame=new Path2D(pose.frame);
    // Штрихи под оправой строим один раз, чтобы фактура не дрожала при движении.
    const [x,y]=pose.left,[rx,ry]=pose.right;
    pose.hatching=['#331002b0','#ffcd6eab','#5d19069e'].map(color=>({color,path:new Path2D()}));
    for(let i=0;i<285;i++){
      const a=x-76+((i*89.7)%(rx-x+148));
      const b=y+((ry-y)*(a-x)/(rx-x))+(i*39.83%83)-41;
      const edge=Math.abs(a-(x+rx)/2)/(rx-x);
      const length=(a<(x+rx)/2?-1:1)*(5+9*edge)*(1+.42*Math.sin(i*5));
      const {path}=pose.hatching[i%3];
      path.moveTo(a,b);
      path.quadraticCurveTo(a+length*.7,b+1,a+length,b+4+i%6);
      path.lineTo(a,b+1+edge*2.6);
      path.closePath();
    }
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=n=>Math.max(0,Math.min(n,1));
  const ease=n=>{const p=clamp(n);return p*p*(3-2*p)};
  const pulse=(t,a,b,c,d)=>ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)));
  function ink(path,color,width){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';
    ctx.stroke(path);
  }
  function oval(x,y,w,h,color){
    ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);
    ctx.fillStyle=color;ctx.fill();
  }
  function eye([x,y,w,h,angle],open,gaze){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.scale(w/40,h/26);
    // Веки сходятся по дуге. Радужка остаётся внутри контура глаза.
    const lid=new Path2D();
    lid.moveTo(-34,5);lid.bezierCurveTo(-17,-14-13*open,15,-14-13*open,34,5);
    const contour=new Path2D(lid);
    contour.bezierCurveTo(17,-14+38*open,-16,-14+38*open,-34,5);
    if(open>.05){
      ctx.fillStyle='#ffe8b5';ctx.fill(contour);
      ctx.save();ctx.clip(contour);
      const cx=4*gaze;
      oval(cx,0,17.5,21,'#461b0b');
      oval(cx,0,13,17,'#0c0806');
      oval(cx-5,-7,5,5,'#fff');
      oval(cx+7,4,2.4,2.4,'#fff2c9');
      ctx.restore();
      ink(contour,'#180b03',4.5);
    }
    ink(lid,'#0b0805',8.2);
    ctx.restore();
  }
  function star(x,y,r,angle,color){
    if(r<.5)return;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.beginPath();ctx.moveTo(0,-r);
    for(let i=0;i<4;i++){ctx.quadraticCurveTo(r*.08,-r*.08,r,0);ctx.rotate(Math.PI/2)}
    ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.restore();
  }
  function glasses(s,img,lift,blink,glint){
    const [x,y]=s.left;
    const [rx,ry]=s.right;
    const [ax,ay,bx,by]=s.hinge;
    const rise=lift*s.height,tip=-.045*lift;
    if(lift>0){
      ctx.save();ctx.clip(s.frame);
      const slope=(ry-y)/(rx-x);
      const fur=ctx.createLinearGradient(x+45*slope,y-45,x-38*slope,y+38);
      fur.addColorStop(0,'#4f1d05');fur.addColorStop(.42,'#d75a16');fur.addColorStop(.74,'#f79135');fur.addColorStop(1,'#9d380b');
      ctx.fillStyle=fur;ctx.fillRect(0,0,s.size,s.size);
      for(const {color,path} of s.hatching){
        ctx.fillStyle=color;ctx.fill(path);
      }
      eye(s.left,1-blink,1);eye(s.right,1-blink*.08,-1);
      ctx.restore();
      const arm=new Path2D();arm.moveTo(ax,ay);arm.lineTo(bx,by-rise+4*lift);
      ink(arm,'#090705',14);ink(arm,'#49311c',3);
    }
    ctx.save();
    ctx.translate(x,y-rise);ctx.rotate(tip);ctx.translate(-x,-y);
    if(lift>0){
      ctx.save();ctx.clip(s.frame);ctx.drawImage(img,0,0,s.size,s.size);ctx.restore();
      ink(s.frame,'#070605',5);
    }
    if(glint>0&&glint<1){
      ctx.save();ctx.clip(s.frame);
      const a=x-120+(rx-x+225)*glint;
      const sheen=ctx.createLinearGradient(a-38,y-27,a+38,y+27);
      sheen.addColorStop(0,'#fff0');sheen.addColorStop(.41,'#fffeccb5');sheen.addColorStop(.55,'#fffde5d0');sheen.addColorStop(1,'#fff0');
      ctx.fillStyle=sheen;ctx.fill(s.frame);ctx.restore();
      const shine=Math.sin(clamp((glint-.5)*2)*Math.PI);
      star(...s.gleam,49*shine,glint*.63,s.accent);
      star(...s.gleam,36*shine,glint*.63,'#fff');
    }
    ctx.restore();
  }
  let visible=true,timer=0,frame=0,round=0;
  function clear(){
    clearTimeout(timer);cancelAnimationFrame(frame);
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
  }
  function play(tapped=false){
    clear();
    const img=stage.querySelector('img.current'),s=poses[pictures.indexOf(img)];
    if(!s||!visible||motion.matches||document.hidden)return;
    if(!img.naturalWidth||document.querySelector('dialog[open]')){
      timer=setTimeout(()=>play(),1200);return;
    }
    const wink=tapped||round++%2===0;
    const size=Math.min(s.size,Math.ceil(stage.clientWidth*Math.max(1.5,devicePixelRatio)));
    if(canvas.width!==size)canvas.width=canvas.height=size;
    const scale=size/s.size,start=performance.now();
    let last=-40;
    function tick(now){
      const t=now-start;
      if(t>(wink?1560:1210)){
        clear();timer=setTimeout(()=>play(),wink?4800:5200);return;
      }
      frame=requestAnimationFrame(tick);
      if(t-last<23)return;
      last=t;
      ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,s.size,s.size);
      const nod=pulse(t,0,390,565,wink?1470:1130)*(tapped?1:wink?.76:.45);
      const lift=wink?pulse(t,105,391,932,1170):0;
      const blink=pulse(t,450,558,754,913);
      const [x,y]=s.pivot;
      ctx.save();
      ctx.translate(x+3*nod,y+6*nod);
      ctx.rotate(-.045*nod);
      ctx.scale(1+nod*.053,1+nod*.053);
      ctx.translate(-x,-y);
      if(nod>0){
        ctx.save();ctx.clip(s.face);ctx.drawImage(img,0,0,s.size,s.size);ctx.restore();
      }
      glasses(s,img,lift,blink,wink?(t-940)/560:(t-80)/860);
      ctx.restore();
      if(wink){
        const [sx,sy]=s.sparks;
        const progress=clamp((t-440)/590),growth=Math.sin(progress*Math.PI);
        const r=(tapped?42:29)*growth;
        star(sx+progress*31,sy-progress*46,r,.04+t*.0005,'#100a04');
        star(sx+progress*31,sy-progress*46,r*.8,.04+t*.0005,s.accent);
        star(sx+progress*64,sy+31-progress*19,r*.54,-.3+t*.0002,'white');
        star(sx-34+progress*9,sy-32-progress*51,r*.45,.23,s.accent);
      }
    }
    frame=requestAnimationFrame(tick);
  }
  function reset(){
    clear();
    touch.hidden=motion.matches;
    if(visible&&!motion.matches&&!document.hidden){
      round=0;timer=setTimeout(()=>play(),790);
    }
  }
  touch.addEventListener('click',()=>{
    if(Date.now()-lastSwipe>=330)play(true);
  });
  stage.addEventListener('archi:slide',reset);
  document.addEventListener('visibilitychange',reset);
  window.addEventListener('pagehide',clear);
  window.addEventListener('pageshow',reset);
  motion.addEventListener('change',reset);
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;reset();
    },{threshold:.12}).observe(stage);
  }
  reset();
})();
