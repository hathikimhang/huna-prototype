/* Homepage hero slider: fixed-size horizontal track with a seamless loop clone. */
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
  let position=0,timer,busy=false;
  const setActive=i=>dots.querySelectorAll('.huna-hero-dot').forEach((b,n)=>{b.classList.toggle('is-active',n===i);b.setAttribute('aria-pressed',String(n===i));});
  const goTo=(target)=>{if(busy)return;busy=true;position=target;setActive(target===3?0:target);track.style.setProperty('--huna-slide-index',String(position));};
  track.addEventListener('transitionend',e=>{if(e.target!==track||e.propertyName!=='transform')return;busy=false;if(position===3){track.classList.add('is-resetting');position=0;track.style.setProperty('--huna-slide-index','0');track.getBoundingClientRect();track.classList.remove('is-resetting');}});
  const advance=()=>{if(busy)return;goTo(position===2?3:position+1);};
  const restart=()=>{clearInterval(timer);timer=setInterval(advance,3000);};
  dots.addEventListener('click',e=>{const button=e.target.closest('[data-hero-index]');if(!button)return;const target=Number(button.dataset.heroIndex);if(target===position){restart();return;}goTo(target<position?3:target);restart();});
  hero.addEventListener('mouseenter',()=>clearInterval(timer));hero.addEventListener('mouseleave',restart);
  hero.addEventListener('focusin',()=>clearInterval(timer));hero.addEventListener('focusout',e=>{if(!hero.contains(e.relatedTarget))restart();});
  restart();
})();
