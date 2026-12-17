/* Slider banner trang chủ: rãnh trượt ngang kích thước cố định kèm slide nhân bản để lặp mượt. */
(() => {
  const hero=document.getElementById('hero-banner');
  if(!hero||hero.dataset.sliderReady==='true')return;
  const image=hero.querySelector(':scope > img'),content=hero.querySelector('#hero-content');
  const original={image:image?.src,alt:image?.alt};
  const cards=[...document.querySelectorAll('#featured-collections article')].slice(0,2);
  const slides=[original,...cards.map(card=>({image:card.querySelector('img')?.src,alt:card.querySelector('img')?.alt}))].filter(s=>s.image);
  const dots=hero.querySelector('.absolute.bottom-unit-lg');
  if(!image||!content||!dots||slides.length<2)return;
  hero.dataset.sliderReady='true';
  const track=document.createElement('div');track.className='huna-hero-track';track.setAttribute('aria-live','polite');
  const renderSlide=(slide)=>{
    const frame=document.createElement('div');frame.className='huna-hero-slide';
    const img=image.cloneNode();img.removeAttribute('id');img.src=slide.image;img.alt=slide.alt||'';img.className='huna-hero-slide-image';
    frame.append(img);return frame;
  };
  slides.forEach(s=>track.append(renderSlide(s)));
  track.append(renderSlide(slides[0]));
  image.remove();hero.prepend(track);
  dots.replaceChildren(...slides.map((_,i)=>{const b=document.createElement('button');b.type='button';b.className='huna-hero-dot'+(i===0?' is-active':'');b.dataset.heroIndex=String(i);b.setAttribute('aria-label',`Chuyển đến slide ${i+1}`);b.setAttribute('aria-pressed',String(i===0));return b;}));
  let position=0,timer=null,settleTimer=null,hovered=false;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  track.style.width=`${(slides.length+1)*100}%`;
  track.querySelectorAll('.huna-hero-slide').forEach(el=>{el.style.flexBasis=el.style.width=`${100/(slides.length+1)}%`;});
  const setActive=i=>dots.querySelectorAll('.huna-hero-dot').forEach((b,n)=>{b.classList.toggle('is-active',n===i);b.setAttribute('aria-pressed',String(n===i));});
  const settle=()=>{clearTimeout(settleTimer);if(position===slides.length){track.classList.add('is-resetting');position=0;track.style.transform='translateX(0)';track.getBoundingClientRect();track.classList.remove('is-resetting');}};
  const goTo=target=>{settle();position=target;setActive(position%slides.length);track.style.transform=`translateX(${-position*100/(slides.length+1)}%)`;clearTimeout(settleTimer);settleTimer=setTimeout(settle,650);};
  track.addEventListener('transitionend',e=>{if(e.target===track&&e.propertyName==='transform')settle();});
  const stop=()=>{clearTimeout(timer);timer=null;};
  const restart=()=>{stop();if(document.hidden||hovered||reducedMotion.matches||slides.length<2)return;timer=setTimeout(()=>{goTo(position+1);restart();},2500);};
  dots.addEventListener('click',e=>{const b=e.target.closest('[data-hero-index]');if(b){goTo(Number(b.dataset.heroIndex));restart();}});
  hero.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=true;stop();}});
  hero.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hovered=false;restart();}});
  document.addEventListener('visibilitychange',restart);
  reducedMotion.addEventListener('change',restart);
  window.addEventListener('pagehide',stop);window.addEventListener('pageshow',restart);
  restart();
})();
