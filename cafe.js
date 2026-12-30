(() => {
  'use strict';
  const $ = (selector, el = document) => el.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const menu = $('#menu');
  const toggle = $('.toggle');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('open', open);
  }
  toggle.hidden = false;
  document.body.classList.add('js');
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!toggle.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('focusin', e => {
    if (!e.target.closest('.site-head')) setMenu(false);
  });
  matchMedia('(max-width: 980px)').addEventListener('change', () => setMenu(false));

  // The full announcement stays in normal flow. Only its contents move,
  // so collapsing it cannot shift an anchor or cause a scroll feedback loop.
  const header = $('.site-head');
  const launch = $('.launch');
  const bar = $('.launch-bar');
  let foldRange = 0;
  let lastFold = -1;
  function measureHeader() {
    if (bar) {
      document.documentElement.style.setProperty('--bar-height', bar.offsetHeight + 'px');
      if (launch) foldRange = Math.max(1, launch.offsetHeight - bar.offsetHeight);
    }
  }
  function foldLaunch() {
    if (!launch || !foldRange) return;
    const fold = Math.max(0, Math.min(1, window.scrollY / foldRange));
    if (fold === lastFold) return;
    lastFold = fold;
    launch.style.setProperty('--fold', fold);
    launch.classList.toggle('folded', fold >= 0.85);
    bar.setAttribute('aria-hidden', String(fold < 0.85));
    bar.style.opacity = Math.max(0, Math.min(1, (fold - 0.74) / 0.26));
  }
  measureHeader();
  foldLaunch();

  // Keep links shared from the previous website useful.
  const legacy = {top:'inicio','que-es':'inicio',areas:'servicios',faq:'preguntas',
    enfoque:'proceso',cobertura:'servicios',paquetes:'servicios',popup:'cafeterias'};
  const oldLink = location.hash.slice(1);
  if (Object.prototype.hasOwnProperty.call(legacy, oldLink)) {
    const id = legacy[oldLink];
    if (document.getElementById(id)) {
      history.replaceState(null, '', '#' + id);
      document.getElementById(id).scrollIntoView({behavior:'instant'});
    }
  }
  const navLinks = $$('#menu a[href^="#"]');
  const sections = navLinks.map(a => document.getElementById(a.hash.slice(1)));
  let scheduled = false;
  function updateCurrent() {
    foldLaunch();
    const offset = header.getBoundingClientRect().bottom + 34;
    let active = -1;
    sections.forEach((section, i) => {
      if (section && section.getBoundingClientRect().top <= offset) active = i;
    });
    if ($('#contacto').getBoundingClientRect().top < innerHeight * 0.52) active = -1;
    navLinks.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    scheduled = false;
  }
  const refresh = () => {
    if (!scheduled) requestAnimationFrame(updateCurrent);
    scheduled = true;
  };
  addEventListener('scroll', refresh, {passive: true});
  function resizeHeader() {
    measureHeader();
    refresh();
  }
  addEventListener('resize', resizeHeader);
  addEventListener('pageshow', resizeHeader);
  if (bar && 'ResizeObserver' in window) {
    const observer = new ResizeObserver(resizeHeader);
    observer.observe(bar);
    if (launch) observer.observe(launch);
  }
  refresh();

  $$('[data-dialog]').forEach(button => {
    const dialog = document.getElementById(button.dataset.dialog);
    button.hidden = false;
    if (!dialog || typeof dialog.showModal !== 'function') {
      button.textContent = 'Consultar';
      button.addEventListener('click', () => {location.hash = 'contacto';});
      return;
    }
    button.addEventListener('click', () => {
      dialog.showModal();
      dialog.scrollTop = 0;
      document.body.classList.add('modal-open');
    });
    dialog.addEventListener('close', () => {
      document.body.classList.remove('modal-open');
      button.focus({preventScroll:true});
    });
    dialog.addEventListener('click', e => {
      const rect = dialog.getBoundingClientRect();
      if (e.target === dialog && (e.clientX < rect.left || e.clientY < rect.top ||
          e.clientX > rect.right || e.clientY > rect.bottom)) dialog.close();
    });
  });

  const copy = $('[data-copy]');
  if (navigator.clipboard && copy) {
    copy.hidden = false;
    const label = $('span', copy);
    let reset;
    copy.addEventListener('click', async () => {
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(copy.dataset.copy);
        label.textContent = 'Correo copiado';
      } catch {
        label.textContent = 'Selecciona el correo para copiarlo';
      }
      reset = setTimeout(() => {label.textContent = 'Copiar correo';}, 3500);
    });
  }
})();
