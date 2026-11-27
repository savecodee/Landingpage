(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const arabicDigits = (value, pad = 2) => String(value).padStart(pad, '0');

  /* ---------- Theme ---------- */
  const themeToggle = document.getElementById('theme-toggle');
  const syncThemeState = () => {
    const dark = root.dataset.theme === 'dark';
    themeToggle?.setAttribute('aria-pressed', String(dark));
    themeToggle?.setAttribute('aria-label', dark ? 'تبديل المظهر الفاتح' : 'تبديل المظهر الداكن');
  };
  syncThemeState();

  themeToggle?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      root.dataset.theme = next;
      syncThemeState();
    };

    if (document.startViewTransition && !reduceMotion) {
      const box = themeToggle.getBoundingClientRect();
      root.style.setProperty('--vt-x', `${box.left + box.width / 2}px`);
      root.style.setProperty('--vt-y', `${box.top + box.height / 2}px`);
      document.startViewTransition(apply);
    } else {
      apply();
    }

    try { localStorage.setItem('md3-theme', next); } catch (e) { /* storage may be blocked */ }
  });

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', (event) => {
    let saved = null;
    try { saved = localStorage.getItem('md3-theme'); } catch (e) { /* ignore */ }
    if (!saved) {
      root.dataset.theme = event.matches ? 'dark' : 'light';
      syncThemeState();
    }
  });

  /* ---------- Entrance + reveal ---------- */
  if (!reduceMotion) root.classList.add('has-motion');

  const markLoaded = () => root.classList.add('is-loaded');
  if (document.readyState === 'complete') markLoaded();
  else {
    window.addEventListener('load', markLoaded, { once: true });
    window.setTimeout(markLoaded, 3000); // safety net if a slow asset delays load
  }

  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    revealItems.forEach((item) => observer.observe(item));
  }

  /* ---------- Header + scroll progress + hero parallax ---------- */
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress');
  const heroMedia = document.getElementById('hero-media');
  const quickOrder = document.getElementById('quick-order');
  const orderTarget = document.getElementById('order');
  let scrollQueued = false;

  const onScrollFrame = () => {
    scrollQueued = false;
    const y = window.scrollY;

    header?.classList.toggle('is-scrolled', y > 40);

    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = `${max > 0 ? clamp((y / max) * 100, 0, 100) : 0}%`;
    }

    if (heroMedia && !reduceMotion) {
      heroMedia.style.transform = `translate3d(0, ${Math.min(y * 0.14, 110)}px, 0)`;
    }

    if (quickOrder && orderTarget) {
      const orderTop = orderTarget.getBoundingClientRect().top;
      const show = y > window.innerHeight * 0.85 && orderTop > window.innerHeight * 0.35;
      quickOrder.classList.toggle('is-visible', show);
      quickOrder.toggleAttribute('inert', !show);
      quickOrder.setAttribute('aria-hidden', String(!show));
    }
  };

  const requestScroll = () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(onScrollFrame);
  };
  window.addEventListener('scroll', requestScroll, { passive: true });
  onScrollFrame();

  /* ---------- Manifesto: words light up with reading progress ---------- */
  const manifesto = document.querySelector('[data-manifesto]');
  const manifestoWords = manifesto ? Array.from(manifesto.querySelectorAll('span')) : [];
  let manifestoQueued = false;

  const updateManifesto = () => {
    manifestoQueued = false;
    if (!manifesto || reduceMotion) return;
    const rect = manifesto.getBoundingClientRect();
    const viewport = window.innerHeight;
    const progress = clamp((viewport * 0.88 - rect.top) / (rect.height + viewport * 0.3), 0, 1);
    const lit = Math.round(progress * manifestoWords.length);
    manifestoWords.forEach((word, index) => word.classList.toggle('is-lit', index < lit));
  };

  const requestManifesto = () => {
    if (manifestoQueued) return;
    manifestoQueued = true;
    requestAnimationFrame(updateManifesto);
  };

  if (manifesto && !reduceMotion) {
    window.addEventListener('scroll', requestManifesto, { passive: true });
    window.addEventListener('resize', requestManifesto);
    updateManifesto();
  }

  /* ---------- Sticky showcase ---------- */
  const showcase = document.querySelector('[data-showcase]');
  const showcaseSticky = showcase?.querySelector('.showcase__sticky');
  const showcaseSlides = showcase ? Array.from(showcase.querySelectorAll('.showcase__slide')) : [];
  const showcaseBar = document.getElementById('showcase-bar');
  const showcaseCurrent = document.getElementById('showcase-current');
  let activeSlide = 0;
  let showcaseQueued = false;

  const setSlide = (index) => {
    if (index === activeSlide) return;
    activeSlide = index;
    showcaseSlides.forEach((slide, i) => {
      const isActive = i === index;
      slide.classList.toggle('is-active', isActive);
      slide.setAttribute('aria-hidden', String(!isActive));
      if (isActive) slide.removeAttribute('inert');
      else slide.setAttribute('inert', '');
    });
    if (showcaseCurrent) showcaseCurrent.textContent = arabicDigits(index + 1);
  };

  const updateShowcase = () => {
    showcaseQueued = false;
    if (!showcase || !showcaseSticky || reduceMotion) return;
    const total = showcase.offsetHeight - window.innerHeight;
    const progress = total > 0 ? clamp(-showcase.getBoundingClientRect().top / total, 0, 1) : 0;
    showcaseSticky.style.setProperty('--showcase-progress', progress.toFixed(4));
    if (showcaseBar) showcaseBar.style.width = `${progress * 100}%`;
    const index = Math.min(showcaseSlides.length - 1, Math.floor(progress * showcaseSlides.length));
    setSlide(index);
  };

  const requestShowcase = () => {
    if (showcaseQueued) return;
    showcaseQueued = true;
    requestAnimationFrame(updateShowcase);
  };

  if (showcase && showcaseSlides.length) {
    if (reduceMotion) {
      showcaseSlides.forEach((slide) => {
        slide.classList.add('is-active');
        slide.removeAttribute('aria-hidden');
        slide.removeAttribute('inert');
      });
    } else {
      showcaseSlides.forEach((slide, index) => {
        const isActive = index === 0;
        slide.classList.toggle('is-active', isActive);
        if (isActive) slide.removeAttribute('aria-hidden');
        else {
          slide.setAttribute('aria-hidden', 'true');
          slide.setAttribute('inert', '');
        }
      });
      window.addEventListener('scroll', requestShowcase, { passive: true });
      window.addEventListener('resize', requestShowcase);
      updateShowcase();
    }
  }

  /* ---------- Lookbook carousel ---------- */
  const track = document.getElementById('gallery-track');
  const prev = document.getElementById('gallery-prev');
  const next = document.getElementById('gallery-next');
  const counter = document.getElementById('gallery-counter');

  if (track && prev && next && counter) {
    const items = Array.from(track.querySelectorAll('.lookbook__item'));
    let active = 0;
    let scheduled = false;
    let dragging = false;
    let dragStartX = 0;
    let dragStartScroll = 0;

    const currentIndex = () => {
      const trackBox = track.getBoundingClientRect();
      let best = 0;
      let bestDistance = Infinity;
      items.forEach((item, index) => {
        const distance = Math.abs(item.getBoundingClientRect().right - trackBox.right);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      });
      return best;
    };

    const refresh = () => {
      active = currentIndex();
      counter.textContent = `${arabicDigits(active + 1)} / ${arabicDigits(items.length)}`;
      prev.disabled = active === 0;
      next.disabled = active === items.length - 1;
    };

    const goTo = (index) => {
      const target = items[clamp(index, 0, items.length - 1)];
      if (!target) return;
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest', inline: 'start' });
      active = items.indexOf(target);
      counter.textContent = `${arabicDigits(active + 1)} / ${arabicDigits(items.length)}`;
      prev.disabled = active === 0;
      next.disabled = active === items.length - 1;
    };

    prev.addEventListener('click', () => goTo(active - 1));
    next.addEventListener('click', () => goTo(active + 1));

    track.addEventListener('scroll', () => {
      if (scheduled || dragging) return;
      scheduled = true;
      requestAnimationFrame(() => { scheduled = false; refresh(); });
    }, { passive: true });

    track.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(active + 1); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); goTo(active - 1); }
      else if (event.key === 'Home') { event.preventDefault(); goTo(0); }
      else if (event.key === 'End') { event.preventDefault(); goTo(items.length - 1); }
    });

    track.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'touch') return; // native touch scrolling is smoother
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      dragging = true;
      dragStartX = event.clientX;
      dragStartScroll = track.scrollLeft;
      track.classList.add('is-dragging');
      track.setPointerCapture?.(event.pointerId);
    });
    track.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      track.scrollLeft = dragStartScroll - (event.clientX - dragStartX);
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      track.classList.remove('is-dragging');
      refresh();
    };
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('pointerleave', endDrag);

    refresh();
  }

  /* ---------- Film ---------- */
  const filmFrame = document.querySelector('.film__frame');
  const filmVideo = document.getElementById('film-video');
  const playButton = document.getElementById('play-button');

  if (filmFrame && filmVideo && playButton) {
    playButton.addEventListener('click', () => {
      filmVideo.play().catch(() => { /* autoplay policies can block; native controls remain */ });
    });
    filmVideo.addEventListener('play', () => filmFrame.classList.add('is-playing'));
    filmVideo.addEventListener('pause', () => filmFrame.classList.remove('is-playing'));
    filmVideo.addEventListener('ended', () => filmFrame.classList.remove('is-playing'));
  }

  /* ---------- Order form: quick checkout ---------- */
  const form = document.getElementById('order-form');
  const status = document.getElementById('form-status');
  const statusText = document.getElementById('form-status-text');
  const submitButton = document.getElementById('submit-order');
  const successPanel = document.getElementById('order-success');
  const newOrderButton = document.getElementById('new-order');
  const qtyInput = document.getElementById('customer-qty');
  const qtyValue = document.getElementById('qty-value');
  const qtyMinus = document.getElementById('qty-minus');
  const qtyPlus = document.getElementById('qty-plus');

  const toLatinDigits = (value) => value
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));

  if (form && status && statusText && submitButton && successPanel && newOrderButton && qtyInput && qtyValue && qtyMinus && qtyPlus) {
    const nameField = {
      el: document.getElementById('customer-name'),
      error: document.getElementById('name-error'),
      validate: (value) => value.trim().length >= 2 ? '' : 'اكتب الاسم الكامل (حرفين على الأقل).'
    };
    const phoneField = {
      el: document.getElementById('customer-phone'),
      error: document.getElementById('phone-error'),
      validate: (value) => /^[0-9+\s()-]{7,20}$/.test(value.trim()) ? '' : 'اكتب رقم هاتف صحيح (7 إلى 20 رقماً، يسمح بـ + و -).'
    };
    const fields = [nameField, phoneField];

    const showError = (field, message) => {
      field.el.setAttribute('aria-invalid', 'true');
      field.error.textContent = message;
      field.error.hidden = false;
    };
    const clearError = (field) => {
      field.el.removeAttribute('aria-invalid');
      field.error.textContent = '';
      field.error.hidden = true;
    };

    const setQty = (next) => {
      const value = clamp(Number.isFinite(next) ? next : 1, 1, 99);
      qtyInput.value = String(value);
      qtyValue.textContent = String(value);
      qtyMinus.disabled = value <= 1;
      qtyPlus.disabled = value >= 99;
      qtyValue.classList.remove('is-bumping');
      void qtyValue.offsetWidth;
      qtyValue.classList.add('is-bumping');
    };

    qtyMinus.addEventListener('click', () => setQty(Number(qtyInput.value) - 1));
    qtyPlus.addEventListener('click', () => setQty(Number(qtyInput.value) + 1));
    setQty(Number(qtyInput.value) || 1);

    fields.forEach((field) => {
      field.el.addEventListener('input', () => {
        if (field === phoneField) {
          const normalized = toLatinDigits(field.el.value);
          if (normalized !== field.el.value) field.el.value = normalized;
        }
        if (field.el.getAttribute('aria-invalid') === 'true' && !field.validate(field.el.value)) clearError(field);
      });
      field.el.addEventListener('blur', () => {
        if (field === phoneField) {
          const normalized = toLatinDigits(field.el.value);
          if (normalized !== field.el.value) field.el.value = normalized;
        }
        if (!field.el.value.trim()) return;
        const message = field.validate(field.el.value);
        if (message) showError(field, message);
        else clearError(field);
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (submitButton.disabled) return;
      phoneField.el.value = toLatinDigits(phoneField.el.value);
      let firstInvalid = null;

      fields.forEach((field) => {
        const message = field.validate(field.el.value);
        if (message) {
          showError(field, message);
          if (!firstInvalid) firstInvalid = field.el;
        } else {
          clearError(field);
        }
      });

      if (firstInvalid) {
        status.dataset.kind = 'error';
        statusText.textContent = 'ما قدرنا نرسل الطلب: راجع الحقول المحددة وحاول مرة تانية.';
        status.hidden = false;
        firstInvalid.focus();
        return;
      }

      const name = nameField.el.value.trim();
      const phone = phoneField.el.value.trim();
      const quantity = String(clamp(Number(qtyInput.value) || 1, 1, 99));
      const orderId = 'MD3-' + String(Math.floor(100000 + Math.random() * 900000));

      const label = submitButton.querySelector('.submit-label');
      const spinner = submitButton.querySelector('.spinner');
      submitButton.disabled = true;
      form.setAttribute('aria-busy', 'true');
      spinner.hidden = false;
      label.textContent = 'جاري التأكيد...';
      status.hidden = true;

      window.setTimeout(() => {
        spinner.hidden = true;
        submitButton.disabled = false;
        form.removeAttribute('aria-busy');
        label.textContent = 'تأكيد الطلب';

        document.getElementById('success-name').textContent = name.split(/\s+/)[0];
        document.getElementById('success-phone').textContent = phone;
        document.getElementById('success-qty').textContent = quantity;
        document.getElementById('success-id').textContent = orderId;

        form.hidden = true;
        successPanel.hidden = false;
        const notes = form.querySelector('.order__notes');
        if (notes) notes.removeAttribute('open');
        successPanel.focus({ preventScroll: true });
        successPanel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });

        form.reset();
        fields.forEach(clearError);
        setQty(1);
      }, reduceMotion ? 120 : 420);
    });

    newOrderButton.addEventListener('click', () => {
      successPanel.hidden = true;
      form.hidden = false;
      form.reset();
      fields.forEach(clearError);
      setQty(1);
      status.hidden = true;
      const notes = form.querySelector('.order__notes');
      if (notes) notes.removeAttribute('open');
      const nameInput = document.getElementById('customer-name');
      nameInput?.focus({ preventScroll: true });
      form.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    });
  }

  quickOrder?.addEventListener('click', () => {
    if (!form || form.hidden) return;
    window.setTimeout(() => {
      document.getElementById('customer-name')?.focus({ preventScroll: true });
    }, reduceMotion ? 100 : 650);
  });
})();