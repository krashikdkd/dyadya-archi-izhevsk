// Арчи наносит граффити поверх чистой стены. Если движение отключено,
// пользователь сразу видит законченную иллюстрацию из элемента picture.
(() => {
  const scene=document.querySelector('.mural');
  if (!scene || !window.IntersectionObserver) return;
  const layer=scene.querySelector('.mural-effects');
  const image=scene.querySelector('.mural-art');
  const replay=scene.querySelector('.paint-again');
  const narrow=matchMedia('(max-width:650px)');
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const wall=new Image();
  const cover=document.createElement('canvas'), mist=document.createElement('canvas');
  const ink=cover.getContext('2d'), light=mist.getContext('2d');
  if(!ink || !light) return;
  let running=0,painted=false,ready=false,nearby=false,visible=false,revision=0;
  let width,height,lines,source;

  function finish() {
    cancelAnimationFrame(running);
    running=0;
    scene.classList.remove('playing');
    layer.replaceChildren();
    layer.style.opacity='';
  }
  function reset() {
    cover.width=mist.width=width;
    cover.height=mist.height=height;
    ink.drawImage(wall,0,0,width,height);
    // Убираем края второго изображения, чтобы контуры персонажей оставались неподвижными.
    ink.globalCompositeOperation='destination-in';
    const fade=ink.createLinearGradient(0,0,width,0);
    const edge=narrow.matches?[.21,.26,.80,.85]:[.255,.295,.71,.75];
    edge.forEach((v,i)=>fade.addColorStop(v,i===0||i===3?'transparent':'black'));
    ink.fillStyle=fade;
    ink.fillRect(0,0,width,height);
    ink.globalCompositeOperation='destination-out';
    layer.replaceChildren(cover,mist);
  }
  function spray(x,y,r) {
    const paint=ink.createRadialGradient(x,y,0,x,y,r);
    paint.addColorStop(0,'black');
    paint.addColorStop(.58,'black');
    paint.addColorStop(.86,'#0006');
    paint.addColorStop(1,'#0000');
    ink.fillStyle=paint;
    ink.fillRect(x-r,y-r,2*r,2*r);
  }
  function start(manual=false) {
    if(!ready||still.matches||running||(!manual&&painted))return;
    painted=true;
    if(manual)reset();
    scene.classList.add('playing');
    const started=performance.now();
    let through=-1;
    const frame=now=>{
      const t=now-started;
      const duration=1780;
      const progress=Math.max(0,Math.min(1,(t-145)/duration));
      const stop=Math.floor(progress*(lines.length-1));
      for(let j=through+1;j<=stop;j++)spray(...lines[j]);
      through=stop;
      const [x,y,r]=lines[stop], [sx,sy]=source;
      light.clearRect(0,0,width,height);
      if(progress>0&&progress<1){
        const halo=light.createRadialGradient(x,y,0,x,y,r*.92);
        halo.addColorStop(0,'#ffec7a73');
        halo.addColorStop(.68,'#ffb90026');
        halo.addColorStop(1,'#ffbd0000');
        light.fillStyle=halo;
        light.fillRect(x-r,y-r,r*2,r*2);
        for(let i=0;i<82;i++){
          const a=(i*.618+t*.0023)%1;
          const angle=10.6*i;
          const offset=(.06+.94*a)*r*(.15+.68*((i*7.7)%1));
          const px=sx+(x-sx)*a+Math.cos(angle)*offset;
          const py=sy+(y-sy)*a+Math.sin(angle)*offset;
          light.fillStyle=i%4?'#ffcd14ca':'#fff3a7da';
          light.beginPath();light.arc(px,py,1+(i%4)*.83,0,2*Math.PI);light.fill();
        }
      }
      if(progress===1)layer.style.opacity=String(Math.max(0,1-(t-145-duration)/190));
      if(t>=duration+335){finish();return}
      running=requestAnimationFrame(frame);
    };
    running=requestAnimationFrame(frame);
  }
  async function prepare(){
    const batch=++revision;
    finish();ready=false;replay.hidden=true;
    if(still.matches||!nearby)return;
    const phone=narrow.matches;
    width=phone?1152:1512;
    height=phone?768:560;
    wall.src=phone?'../images/yard-base-mobile.webp':'../images/yard-base.webp';
    image.loading='eager';
    try {await Promise.all([image.decode(),wall.decode()])}catch{return}
    if(batch!==revision)return;
    // Траектория задана в долях кадра. Каждый ряд и росчерк рисуются отдельно.
    const path=phone
      ? [[.32,.29,.135],[.5,.20,.14],[.69,.2,.13],[.72,.34,.15],[.55,.37,.14],[.34,.40,.14],[.33,.57,.17],[.53,.53,.15],[.71,.51,.15],[.68,.64,.12],[.44,.71,.115],[.31,.69,.10],[.55,.65,.1],[.69,.67,.085]]
      : [[.34,.23,.19],[.48,.13,.20],[.65,.16,.17],[.64,.32,.18],[.50,.34,.17],[.37,.37,.165],[.36,.63,.20],[.5,.55,.18],[.655,.51,.2],[.655,.65,.16],[.51,.66,.155],[.35,.76,.14],[.50,.75,.14],[.61,.80,.13]];
    source=phone?[.314*width,.32*height]:[.334*width,.23*height];
    lines=[];
    path.slice(1).forEach(([x,y,r],j)=>{
      const [a,b,c]=path[j];
      const count=Math.ceil(Math.hypot((x-a)*width,(y-b)*height)/7);
      for(let i=0;i<count;i++){
        const f=i/count;
        lines.push([(a+(x-a)*f)*width,(b+(y-b)*f)*height,
          (c+(r-c)*f)*height*(1+Math.sin(lines.length*.56)*.065)]);
      }
    });
    ready=true;replay.hidden=false;
    if(!painted)reset();
    if(visible)start();
  }
  new IntersectionObserver(([entry],observer)=>{
    if(!entry.isIntersecting)return;
    observer.disconnect();nearby=true;prepare();
  },{rootMargin:'540px 0px'}).observe(scene);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting&&entry.intersectionRatio>=.25;
    if(visible)start();
    if(!entry.isIntersecting&&running)finish();
  },{threshold:[0,.25]}).observe(scene);
  replay.addEventListener('click',()=>start(true));
  narrow.addEventListener('change',prepare);
  still.addEventListener('change',prepare);
})();
