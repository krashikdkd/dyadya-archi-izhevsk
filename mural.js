// Фотография зала в буквах названия. Без анимации надпись видна сразу.
(() => {
  const title = document.querySelector('.mural-title');
  if (!title || !title.animate || !window.IntersectionObserver) return;
  const [left, cross, right] = title.children;
  const replay = document.querySelector('.mural-replay');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let effects = [];

  function reveal() {
    if (reduce.matches || effects.some(a => a.playState === 'running')) return;
    const options = {duration: 600, easing: 'cubic-bezier(.18,.7,.3,1)'};
    effects = [
      left.animate([{transform:'translateX(-15%)', opacity:0}, {transform:'none', opacity:1}], options),
      right.animate([{transform:'translateX(15%)', opacity:0}, {transform:'none', opacity:1}], options),
      cross.animate([{transform:'rotate(-45deg) scale(.3)'}, {transform:'rotate(45deg)'}], options)
    ];
  }
  function updateMotion() {
    replay.hidden = reduce.matches;
    if (reduce.matches) effects.forEach(a => a.cancel());
  }
  updateMotion();
  reduce.addEventListener('change', updateMotion);
  replay.addEventListener('click', reveal);
  const watcher = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      watcher.disconnect();
      reveal();
    }
  }, {threshold:.2});
  watcher.observe(title);
})();
