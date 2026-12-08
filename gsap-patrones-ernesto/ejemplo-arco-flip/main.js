gsap.registerPlugin(ScrollTrigger, Flip, SplitText);

const arch = document.getElementById('arch');
const mm = gsap.matchMedia();
let current = arch.parentElement;

// Mueve el arco al hueco indicado con Flip. scale:false conserva el borde redondeado.
// Durante el vuelo el arco va por encima de las tarjetas (z-index alto) y al llegar vuelve a su capa.
function moveArch(slot, duration) {
  if (!slot || slot === current) return;
  const state = Flip.getState(arch);
  slot.appendChild(arch);
  current = slot;
  arch.classList.add('is-flying');
  Flip.from(state, {
    duration, ease: 'power3.inOut', scale: false, overwrite: true,
    onComplete: () => arch.classList.remove('is-flying')
  });
}

// Un trigger por sección, solo con "start": al bajar el arco va al hueco de la sección que entra,
// al subir vuelve al hueco de la anterior. Así no depende de "end" (que falla con el pin).
function archTriggers(duration) {
  const secs = [...document.querySelectorAll('[data-slot-section]')];
  const slots = secs.map((sec) => sec.querySelector('[data-slot]'));
  const triggers = secs.map((sec, i) => ScrollTrigger.create({
    trigger: sec, start: 'top 80%',
    onEnter: () => moveArch(slots[i], duration),
    onLeaveBack: () => moveArch(slots[Math.max(0, i - 1)], duration)
  }));
  // Si la página se recarga o se salta a media altura, coloca el arco sin animar
  const sync = () => {
    const y = window.scrollY;
    let idx = 0;
    triggers.forEach((t, i) => { if (y >= t.start) idx = i; });
    if (slots[idx] !== current) { slots[idx].appendChild(arch); current = slots[idx]; }
  };
  ScrollTrigger.addEventListener('refresh', sync);
  sync();
  return () => ScrollTrigger.removeEventListener('refresh', sync);
}

// SplitText por líneas con máscara. onSplit devuelve la animación para que autoSplit la reinicie sin duplicar.
function lines(el, vars = {}, st) {
  return SplitText.create(el, {
    type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true,
    onSplit: (self) => gsap.from(self.lines, {
      yPercent: 110, duration: 1, ease: 'power4.out', stagger: .1,
      ...(st ? { scrollTrigger: st } : {}), ...vars
    })
  });
}

document.fonts.ready.then(() => {
  mm.add({
    isDesktop: '(min-width: 800px)',
    isMobile: '(max-width: 799px)',
    reduceMotion: '(prefers-reduced-motion: reduce)'
  }, (ctx) => {
    const { isDesktop, reduceMotion } = ctx.conditions;

    // Movimiento reducido: sin animación; el arco salta al hueco
    if (reduceMotion) return archTriggers(0);

    const d = isDesktop;

    /* Hero: timeline de entrada */
    lines('.hero h1', { duration: d ? 1 : .8, delay: .25 });
    const tl = gsap.timeline({ delay: .1, defaults: { ease: 'power3.out' } });
    tl.from('.hero .eyebrow', { y: 20, autoAlpha: 0, duration: .7 })
      .from('.hero [data-fade]', { y: 24, autoAlpha: 0, duration: .8, stagger: .12 }, '-=.6')
      .from('#arch', { y: 60, autoAlpha: 0, duration: 1.2, ease: 'power4.out' }, 0.1);

    if (d) {
      /* Filosofía: pin + scrub, las palabras se encienden */
      const words = SplitText.create('[data-scrub-words]', { type: 'words' }).words;
      const idea = gsap.timeline({
        scrollTrigger: { trigger: '.idea', start: 'top top', end: '+=160%', pin: true, scrub: .4 }
      });
      idea.fromTo(words, { opacity: .15 }, { opacity: 1, ease: 'none', stagger: .1 }, .3); // .3 = respiro para que el arco llegue antes

      /* Residencias */
      lines('.residences h2', {}, { trigger: '.residences', start: 'top 70%' });
      gsap.set('[data-card]', { autoAlpha: 0, y: 120 });
      ScrollTrigger.batch('[data-card]', {
        start: 'top 88%', once: true,
        onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out', stagger: .14 })
      });
      gsap.utils.toArray('.card img').forEach((img) => {
        gsap.fromTo(img, { scale: 1.2 }, { scale: 1, ease: 'none',
          scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } });
      });

      /* Cierre: el bloque azul crece con scale (transform) ligado al scroll */
      gsap.fromTo('.closing__block', { scale: .86 }, { scale: 1, ease: 'none',
        scrollTrigger: { trigger: '.closing', start: 'top 85%', end: 'top 20%', scrub: true } });
      gsap.from('.closing [data-fade]', { y: 30, autoAlpha: 0, duration: .8, stagger: .15, ease: 'power3.out',
        scrollTrigger: { trigger: '.closing', start: 'top 40%' } });
      SplitText.create('.wordmark span', {
        type: 'chars', mask: 'chars', autoSplit: true,
        onSplit: (self) => gsap.from(self.chars, { yPercent: 110, duration: 1, ease: 'power4.out', stagger: .05,
          scrollTrigger: { trigger: '.wordmark', start: 'top 95%' } })
      });
    } else {
      /* Móvil: sin pin ni scrub, solo fundidos cortos */
      gsap.set('[data-card]', { autoAlpha: 0, y: 40 });
      ScrollTrigger.batch('[data-card]', {
        start: 'top 92%', once: true,
        onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: .7, stagger: .1 })
      });
      gsap.from('.closing__block', { autoAlpha: 0, y: 30, duration: .8,
        scrollTrigger: { trigger: '.closing', start: 'top 80%' } });
      gsap.from('.closing [data-fade]', { y: 20, autoAlpha: 0, duration: .7, stagger: .12,
        scrollTrigger: { trigger: '.closing', start: 'top 50%' } });
    }

    // Al final: los triggers del arco se crean después del pin (orden de refresco)
    return archTriggers(d ? 1.1 : .7);
  });
});
