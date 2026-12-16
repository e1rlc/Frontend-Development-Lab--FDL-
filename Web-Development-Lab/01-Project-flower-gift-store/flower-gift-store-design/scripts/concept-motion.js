'use strict';

/* Kayla Rose — concept motion and interactions (vanilla JS, no dependencies).
   Hover/lift effects live in CSS. This file handles what CSS cannot:
   reveal-on-scroll, header state, basket count and the card preview. */
(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  root.classList.add('js');

  /* 1. Reveal on scroll: elements with [data-reveal] fade in once. */
  function initReveal() {
    const items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      const step = reduceMotion.matches ? 0 : 80; // stagger items that appear together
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

  /* 2. Header: a thin border fades in after the page scrolls (no scroll listener). */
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

  /* 3. Basket count (kept in localStorage so it survives page changes). */
  const COUNT_KEY = 'kayla-rose-basket-count';
  const readCount = () => { try { return parseInt(localStorage.getItem(COUNT_KEY), 10) || 0; } catch (e) { return 0; } };
  const writeCount = (n) => { try { localStorage.setItem(COUNT_KEY, String(n)); } catch (e) { /* storage unavailable */ } };

  function initBasket() {
    const outputs = document.querySelectorAll('[data-basket-count]');
    const status = document.querySelector('[data-basket-status]');
    let count = readCount();

    const render = (pulse) => outputs.forEach((el) => {
      el.textContent = String(count);
      if (pulse && !reduceMotion.matches) {
        el.classList.remove('is-pulsing');
        void el.offsetWidth; // restart the animation
        el.classList.add('is-pulsing');
      }
    });
    outputs.forEach((el) => el.addEventListener('animationend', () => el.classList.remove('is-pulsing')));
    render(false);

    document.querySelectorAll('[data-add-to-basket]').forEach((button) => {
      button.addEventListener('click', () => {
        count += 1;
        writeCount(count);
        render(true);
        if (status) status.textContent = `Added to basket. ${count} ${count === 1 ? 'item' : 'items'} in your basket.`;
      });
    });
  }

  /* 4. Gift card preview: live text, style switch, character count. */
  function initCardPreview() {
    const textarea = document.querySelector('[data-card-message]');
    const preview = document.querySelector('[data-card-preview]');
    if (!textarea || !preview) return;
    const text = preview.querySelector('[data-card-text]');
    const counter = document.querySelector('[data-card-count]');
    const styles = document.querySelectorAll('input[name="card-style"]');

    const update = () => {
      const value = textarea.value.trim();
      text.textContent = value || 'Your message will appear here.';
      text.classList.toggle('is-placeholder', !value);
      if (counter) counter.textContent = `${textarea.value.length}/${textarea.maxLength}`;
    };
    textarea.addEventListener('input', update);
    styles.forEach((radio) => radio.addEventListener('change', () => { preview.dataset.style = radio.value; }));
    const checked = document.querySelector('input[name="card-style"]:checked');
    if (checked) preview.dataset.style = checked.value;
    update();
  }

  /* 5. Missing photos: hide a broken image so the labelled placeholder shows instead. */
  function initImages() {
    document.querySelectorAll('.media-slot__img').forEach((img) => {
      const hide = () => img.classList.add('is-missing');
      if (img.complete && img.naturalWidth === 0) hide();
      else img.addEventListener('error', hide, { once: true });
    });
  }

  initImages();
  initReveal();
  initHeader();
  initBasket();
  initCardPreview();
})();
