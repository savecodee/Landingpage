(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Theme: explicit user choice wins, otherwise follow the system. */
  const themeToggle = document.getElementById('theme-toggle');
  const syncThemeState = () => {
    const dark = root.dataset.theme === 'dark';
    themeToggle?.setAttribute('aria-pressed', String(dark));
    themeToggle?.setAttribute('aria-label', dark ? 'تبديل المظهر الفاتح' : 'تبديل المظهر الداكن');
  };
  syncThemeState();

  themeToggle?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('md3-theme', next); } catch (e) { /* storage may be blocked */ }
    syncThemeState();
  });

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', (event) => {
    let saved = null;
    try { saved = localStorage.getItem('md3-theme'); } catch (e) { /* ignore */ }
    if (!saved) {
      root.dataset.theme = event.matches ? 'dark' : 'light';
      syncThemeState();
    }
  });

  /* Reveal on scroll: only when motion is welcome and supported. */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if (!reduceMotion && 'IntersectionObserver' in window) {
    root.classList.add('has-motion');
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });
    revealItems.forEach((item) => observer.observe(item));
  }

  /* Gallery: scroll-snap carousel with labelled controls and keyboard support. */
  const track = document.getElementById('gallery-track');
  const prev = document.getElementById('gallery-prev');
  const next = document.getElementById('gallery-next');
  const counter = document.getElementById('gallery-counter');

  if (track && prev && next && counter) {
    const items = Array.from(track.querySelectorAll('.carousel__item'));
    const arabicNumber = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
    let active = 0;
    let scheduled = false;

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
      counter.textContent = `${arabicNumber(active + 1)} / ${arabicNumber(items.length)}`;
      prev.disabled = active === 0;
      next.disabled = active === items.length - 1;
    };

    const goTo = (index) => {
      const target = items[Math.max(0, Math.min(index, items.length - 1))];
      if (!target) return;
      target.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'nearest',
        inline: 'start'
      });
      active = items.indexOf(target);
      counter.textContent = `${arabicNumber(active + 1)} / ${arabicNumber(items.length)}`;
      prev.disabled = active === 0;
      next.disabled = active === items.length - 1;
    };

    prev.addEventListener('click', () => goTo(active - 1));
    next.addEventListener('click', () => goTo(active + 1));
    track.addEventListener('scroll', () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => { scheduled = false; refresh(); });
    }, { passive: true });
    track.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(active + 1); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); goTo(active - 1); }
      else if (event.key === 'Home') { event.preventDefault(); goTo(0); }
      else if (event.key === 'End') { event.preventDefault(); goTo(items.length - 1); }
    });
    refresh();
  }

  /* Order form: inline, recoverable errors and honest demo feedback. */
  const form = document.getElementById('order-form');
  const status = document.getElementById('form-status');
  const submitButton = document.getElementById('submit-order');

  if (form && status && submitButton) {
    const fields = [
      {
        el: document.getElementById('customer-name'),
        error: document.getElementById('name-error'),
        validate: (value) => value.trim().length >= 2 ? '' : 'اكتب الاسم الكامل (حرفين على الأقل).'
      },
      {
        el: document.getElementById('customer-phone'),
        error: document.getElementById('phone-error'),
        validate: (value) => /^[0-9+\s()-]{7,20}$/.test(value.trim()) ? '' : 'اكتب رقم هاتف صحيح (7 إلى 20 رقماً، يسمح بـ + و -).'
      },
      {
        el: document.getElementById('customer-qty'),
        error: document.getElementById('qty-error'),
        validate: (value) => {
          const n = Number(value);
          return Number.isInteger(n) && n >= 1 && n <= 99 ? '' : 'الكمية يجب أن تكون رقماً بين 1 و 99.';
        }
      }
    ];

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

    fields.forEach((field) => {
      field.el.addEventListener('input', () => {
        if (field.el.getAttribute('aria-invalid') === 'true' && !field.validate(field.el.value)) clearError(field);
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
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
        status.textContent = 'ما قدرنا نرسل الطلب: راجع الحقول المحددة وحاول مرة تانية.';
        status.hidden = false;
        firstInvalid.focus();
        return;
      }

      const label = submitButton.querySelector('.submit-label');
      const spinner = submitButton.querySelector('.spinner');
      submitButton.disabled = true;
      spinner.hidden = false;
      label.textContent = 'جاري الإرسال...';
      status.hidden = true;

      window.setTimeout(() => {
        spinner.hidden = true;
        submitButton.disabled = false;
        label.textContent = 'إرسال الطلب';
        status.dataset.kind = 'success';
        status.textContent = 'تم تسجيل الطلب تجريبياً. هذه نسخة تجريبية ولم يُرسل الطلب إلى أي خادم بعد — اربط النموذج بخدمة إرسال قبل النشر.';
        status.hidden = false;
        form.reset();
        fields.forEach(clearError);
      }, reduceMotion ? 200 : 800);
    });
  }
})();
