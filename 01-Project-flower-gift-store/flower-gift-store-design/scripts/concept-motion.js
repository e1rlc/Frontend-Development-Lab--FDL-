'use strict';

/* Mona — concept motion (vanilla JS, no dependencies).
   Hover and press effects live in CSS. This file handles the parts CSS cannot:
   the page-load hero sequence, scroll reveal, the header border and missing photos.
   Shop behaviour (basket, filters, wishlist) lives in concept-shop.js. */
(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  root.classList.add('js');

  /* 1. Hero: one orchestrated sequence once fonts are ready (never waits more than 700ms). */
  function initReady() {
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([fontsReady, new Promise((resolve) => setTimeout(resolve, 700))]).then(() => {
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-ready')));
    });
  }

  /* 2. Scroll reveal: [data-reveal] items fade in once, staggered when they arrive together. */
  function initReveal() {
    const items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      const step = reduceMotion.matches ? 0 : 90;
      let index = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.style.transitionDelay = `${Math.min(index++, 5) * step}ms`;
        el.classList.add('is-visible');
        observer.unobserve(el);
        el.addEventListener('transitionend', () => { el.style.transitionDelay = ''; }, { once: true });
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    items.forEach((el) => observer.observe(el));
  }

  /* 3. Header: a thin border fades in after the page scrolls (no scroll listener). */
  function initHeader() {
    const header = document.querySelector('.site-header');
    if (!header || !('IntersectionObserver' in window)) return;
    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'height:1px;margin-bottom:-1px;pointer-events:none';
    header.before(sentinel);
    new IntersectionObserver(([entry]) => {
      header.classList.toggle('is-scrolled', !entry.isIntersecting);
    }).observe(sentinel);
  }

  /* 4. Missing photos: hide a broken image so the labelled placeholder shows instead. */
  function initImages() {
    document.querySelectorAll('.media-slot__img').forEach((img) => {
      const hide = () => img.classList.add('is-missing');
      if (img.complete && img.naturalWidth === 0) hide();
      else img.addEventListener('error', hide, { once: true });
    });
  }

  initImages();
  initReady();
  initReveal();
  initHeader();
})();
