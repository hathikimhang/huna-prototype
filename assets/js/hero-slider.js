/* Homepage hero slider: fixed-size horizontal track with a seamless loop clone. */
(() => {
  const hero=document.getElementById('hero-banner');
  if(!hero||hero.dataset.sliderReady==='true')return;
  const image=hero.querySelector(':scope > img'),overlay=hero.querySelector('#hero-overlay'),content=hero.querySelector('#hero-content');
  const cta=content?.querySelector('a');
  const original={image:image?.src,alt:image?.alt,title:content?.querySelector('h1')?.textContent.trim(),eyebrow:content?.querySelector('[data-design-text-token="label-md"]')?.textContent.trim(),description:content?.querySelector('p')?.textContent.trim(),href:cta?.href,label:cta?.querySelector('[data-design-text-token]')?.textContent.trim()};
  const cards=[...document.querySelectorAll('#featured-collections article')].slice(0,2);
  const slides=[original,...cards.map((card,i)=>({image:card.querySelector('img')?.src,alt:card.querySelector('img')?.alt||card.querySelector('h3')?.textContent.trim(),title:card.querySelector('h3')?.textContent.trim()||original.title,eyebrow:i===0?'BỘ SƯU TẬP HUNA • PHONG CÁCH TINH TẾ':'THIẾT KẾ ĐỘC BẢN • CHẾ TÁC TỈ MỈ',description:i===0?'Khám phá những thiết kế được tuyển chọn để tạo nên dấu ấn riêng trong từng khoảnh khắc.':'Chọn phong cách bạn yêu thích và khám phá những thiết kế Huna dành riêng cho bạn.',href:card.querySelector('a[href*="collection-detail"]')?.href||original.href,label:'Khám phá bộ sưu tập'}))].filter(s=>s.image);
  const dots=hero.querySelector('.absolute.bottom-unit-lg');
  if(!image||!content||!dots||slides.length<2)return;
  hero.dataset.sliderReady='true';
  const track=document.createElement('div');track.className='huna-hero-track';track.setAttribute('aria-live','polite');
  const renderSlide=(slide)=>{
    const frame=document.createElement('div');frame.className='huna-hero-slide';
    const img=image.cloneNode();img.removeAttribute('id');img.src=slide.image;img.alt=slide.alt||'';img.className='huna-hero-slide-image';
    const shade=overlay.cloneNode(true);shade.removeAttribute('id');shade.className='absolute inset-0 bg-gradient-to-r from-light-on-surface/85 via-light-on-surface/55 to-transparent';
    const copy=content.cloneNode(true);copy.removeAttribute('id');
    copy.querySelector('h1').textContent=slide.title;
    const kicker=copy.querySelector('[data-design-text-token="label-md"]');if(kicker)kicker.textContent=slide.eyebrow;
    const desc=copy.querySelector('p');if(desc)desc.textContent=slide.description;
    const link=copy.querySelector('a');if(link){link.href=slide.href;const label=link.querySelector('[data-design-text-token]');if(label)label.textContent=slide.label;}
    frame.append(img,shade,copy);return frame;
  };
  slides.forEach(s=>track.append(renderSlide(s)));
  track.append(renderSlide(slides[0]));
  image.remove();overlay.remove();content.remove();hero.prepend(track);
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
