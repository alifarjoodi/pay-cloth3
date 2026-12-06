/*!
 * تأیید سفارش (مرحلهٔ ۴) — انیمیشن‌ها با GSAP
 * انیمیشن‌ها port شده از alifarjoodi/pay-cloth: ورود عناصر، رسم خط جداکننده و خط مراحل،
 * نبض دایرهٔ مرحلهٔ فعال، شمارش مبالغ، اورب‌های شناور، رسم تیک موفقیت، ذرات و دکمهٔ برگشت به سبد خرید.
 * اگر GSAP بارگذاری نشود یا کاربر «کاهش حرکت» را فعال کرده باشد، صفحه بدون انیمیشن کار می‌کند.
 */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var gsap = window.gsap;
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var animate = !!gsap && !reducedMotion;

  var $ = function (selector, context) {
    return (context || doc).querySelector(selector);
  };
  var $$ = function (selector, context) {
    return Array.prototype.slice.call((context || doc).querySelectorAll(selector));
  };

  var backCartBtn = $('[data-back-to-cart]');

  /* ------------------------------------------------------------------
     کمکی‌ها
     ------------------------------------------------------------------ */
  function toPersianDigits(value) {
    return String(value).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.charAt(d); });
  }

  /* اعداد فارسی با جداکنندهٔ هزارگان */
  function faDigits(value) {
    return Math.round(value).toLocaleString('fa-IR');
  }

  /* شمارهٔ سفارش: از پارامتر ?order= می‌آید یا مثل pay-cloth به‌صورت تصادفی ساخته می‌شود */
  function setOrderNumber() {
    var el = $('#order-number');
    if (!el) return;
    var fromUrl = '';
    try {
      fromUrl = new URLSearchParams(window.location.search).get('order') || '';
    } catch (error) {
      fromUrl = '';
    }
    el.textContent = toPersianDigits(fromUrl || Math.floor(100000 + Math.random() * 900000));
  }

  /* مقدار نهایی همهٔ مبالغ را بدون وابستگی به انیمیشن تنظیم می‌کند */
  function setCountValues(scope) {
    $$('[data-count]', scope || doc).forEach(function (el) {
      el.textContent = faDigits(Number(el.getAttribute('data-count')) || 0);
    });
  }

  function animateCounts(scope) {
    if (!animate) {
      setCountValues(scope);
      return;
    }
    $$('[data-count]', scope || doc).forEach(function (el, i) {
      var target = Number(el.getAttribute('data-count')) || 0;
      var state = { v: 0 };
      gsap.to(state, {
        v: target,
        duration: 1.4,
        delay: 0.2 + i * 0.12,
        ease: 'power2.out',
        onUpdate: function () { el.textContent = faDigits(state.v); },
        onComplete: function () { el.textContent = faDigits(target); }
      });
    });
  }

  /* نبض دایرهٔ مرحلهٔ فعال */
  function startActivePulse() {
    if (!animate) return;
    var circle = $('.step.is-current .step-circle');
    if (!circle) return;
    gsap.to(circle, {
      boxShadow: '0 0 0 10px rgba(99, 102, 241, 0.08), 0 12px 40px rgba(99, 102, 241, 0.6)',
      duration: 1.5,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    });
  }

  /* اورب‌های شناور پس‌زمینه */
  function startOrbs() {
    if (!animate) return;
    gsap.to('.orb-1', {
      x: 70, y: 50, scale: 1.15,
      duration: 16, yoyo: true, repeat: -1, ease: 'sine.inOut'
    });
    gsap.to('.orb-2', {
      x: -60, y: -40, scale: 1.1,
      duration: 20, yoyo: true, repeat: -1, ease: 'sine.inOut'
    });
  }

  /* ------------------------------------------------------------------
     ذرات موفقیت و رسم تیک (port از اورلی و مرحلهٔ تأیید pay-cloth)
     ------------------------------------------------------------------ */
  function spawnParticles() {
    if (!animate) return;
    var holder = $('.particles');
    if (!holder) return;
    holder.innerHTML = '';
    var colors = ['#818cf8', '#a5b4fc', '#6366f1', '#c7d2fe', '#4f46e5'];

    for (var i = 0; i < 16; i++) {
      var particle = doc.createElement('span');
      particle.style.background = colors[i % colors.length];
      holder.appendChild(particle);

      var angle = (i / 16) * Math.PI * 2 + Math.random() * 0.4;
      var distance = 60 + Math.random() * 70;

      gsap.fromTo(particle,
        { x: 0, y: 0, scale: 1, autoAlpha: 1 },
        {
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance - 18,
          scale: 0.2,
          autoAlpha: 0,
          duration: 1 + Math.random() * 0.6,
          delay: 0.05 + Math.random() * 0.1,
          ease: 'power2.out'
        }
      );
    }
  }

  function drawSuccessIcon() {
    if (!animate) return;
    var circle = $('.success__circle');
    var check = $('.success__check');
    if (!circle || !check || !circle.getTotalLength) return;

    var circleLength = circle.getTotalLength();
    var checkLength = check.getTotalLength();
    gsap.set(circle, { strokeDasharray: circleLength, strokeDashoffset: circleLength });
    gsap.set(check, { strokeDasharray: checkLength, strokeDashoffset: checkLength });
    var tl = gsap.timeline()
      .to(circle, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' })
      .to(check, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out' }, '-=0.2')
      .add(spawnParticles, '-=0.15');

    var badge = $('.badge');
    if (badge) {
      tl.fromTo(badge, { scale: 0.7 }, { scale: 1, duration: 0.4, ease: 'back.out(3)', overwrite: 'auto' }, '-=0.1');
    }
  }

  /* ------------------------------------------------------------------
     دکمه‌ها: درخشش و بزرگ‌نمایی نرم (port از pay-cloth)
     ------------------------------------------------------------------ */
  function sheen(button) {
    if (!animate || !button) return;
    var el = $('.button__sheen', button);
    if (!el) return;
    gsap.fromTo(el,
      { x: '130%', skewX: -18 },
      { x: '-130%', skewX: -18, duration: 0.7, ease: 'power2.out', overwrite: 'auto' });
  }

  /* دکمهٔ «برگشت به سبد خرید»: فلش در جهت بازگشت (راست، در RTL) حرکت می‌کند */
  function bindBackToCart(button) {
    if (!button) return;

    var icon = $('.button__icon', button);
    var label = $('.button__label', button);
    var navigating = false;

    function arrowTo(x, duration, ease) {
      if (!animate || !icon) return;
      gsap.to(icon, { x: x, duration: duration, ease: ease, overwrite: 'auto' });
    }

    // هاور: دکمه کمی بزرگ می‌شود، برق از رویش رد می‌شود و فلش در جهت بازگشت جلو می‌رود.
    button.addEventListener('mouseenter', function () {
      if (!animate || navigating) return;
      gsap.to(button, { scale: 1.015, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
      arrowTo(4, 0.3, 'power2.out');
      sheen(button);
    });

    button.addEventListener('mouseleave', function () {
      if (!animate || navigating) return;
      gsap.to(button, { scale: 1, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
      arrowTo(0, 0.35, 'power3.out');
    });

    // فوکوس با کیبورد هم همان حرکت فلش را نشان می‌دهد.
    button.addEventListener('focus', function () {
      if (!animate || navigating) return;
      arrowTo(4, 0.3, 'power2.out');
    });

    button.addEventListener('blur', function () {
      if (!animate || navigating) return;
      arrowTo(0, 0.35, 'power3.out');
    });

    button.addEventListener('pointerdown', function () {
      if (!animate || navigating) return;
      gsap.to(button, { scale: 0.96, duration: 0.1, ease: 'power2.out', overwrite: 'auto' });
      arrowTo(8, 0.12, 'power2.out');
    });

    function goBack() {
      var cartUrl = button.getAttribute('data-cart-url');
      if (cartUrl) {
        window.location.href = cartUrl;
        return;
      }
      if (window.history.length > 1) {
        window.history.back();
        return;
      }
      // در نمایش مستقل و بدون تاریخچه، دکمه به حالت اول برمی‌گردد.
      navigating = false;
      if (animate) {
        gsap.to(button, { scale: 1, autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out', overwrite: 'auto' });
        gsap.to(label, { x: 0, autoAlpha: 1, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
        gsap.fromTo(icon, { x: 14, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.45, ease: 'back.out(2)', overwrite: 'auto' });
      }
    }

    button.addEventListener('click', function (event) {
      if (navigating) {
        event.preventDefault();
        return;
      }
      navigating = true;

      if (!animate) {
        goBack();
        return;
      }

      // خروج: فلش در جهت بازگشت می‌رود، سپس کل دکمه محو می‌شود.
      gsap.timeline({ onComplete: goBack })
        .to(icon, { x: 18, autoAlpha: 0, duration: 0.24, ease: 'power2.in' }, 0)
        .to(label, { x: 6, autoAlpha: 0, duration: 0.22, ease: 'power2.in' }, 0.02)
        .to(button, { scale: 0.94, y: -6, duration: 0.24, ease: 'power2.in' }, 0.04)
        .to(button, { autoAlpha: 0, duration: 0.2, ease: 'power1.in' }, 0.24);
    });
  }

  /* ------------------------------------------------------------------
     انیمیشن ورود صفحه
     ------------------------------------------------------------------ */
  function runIntro() {
    startOrbs();

    if (!animate) {
      root.classList.remove('js-anim');
      return;
    }

    try {
      // پر شدن خط‌های مراحل با GSAP انجام می‌شود؛ transition روی transform را خاموش می‌کنیم تا با GSAP تداخل نکند.
      $$('.step-link-fill').forEach(function (el) { el.style.transition = 'none'; });

      // مقادیر پایانی صریح‌اند (fromTo)، چون تا پیش از شروع انیمیشن عناصر با CSS پنهان شده‌اند.
      var tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: function () { root.classList.remove('js-anim'); }
      });

      tl.fromTo('.checkout__title', { y: -20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5 }, 0)
        // رسم خط جداکنندهٔ زیر عنوان سربرگ (از راست، در RTL)
        .fromTo('.checkout__header .separator-fill', { scaleX: 0 }, { scaleX: 1, duration: 0.65, ease: 'power3.inOut', transformOrigin: 'right center' }, '-=0.3')
        .fromTo('.checkout__header .separator-dot', { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.45, ease: 'back.out(2.2)' }, '-=0.25')
        .fromTo('.step-node, .step-label', { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.08, ease: 'back.out(1.6)' }, '-=0.5')
        // پر شدن خط اتصال مراحلِ انجام‌شده/فعلی (از راست، در RTL)
        .fromTo('.step.is-done .step-link-fill, .step.is-current .step-link-fill', { scaleX: 0 }, { scaleX: 1, duration: 0.55, stagger: 0.14, ease: 'power2.inOut', transformOrigin: 'right center' }, '-=0.4')
        .fromTo('.card', { y: 34, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55 }, '-=0.35')
        .fromTo('.success > *, .summary__row', { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.05, clearProps: 'transform,opacity,visibility' }, '-=0.32')
        .add(function () { drawSuccessIcon(); }, '-=0.25')
        .add(function () { animateCounts(doc); }, '-=0.5')
        .fromTo(backCartBtn, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45 }, '-=0.3')
        .add(function () { sheen(backCartBtn); }, '-=0.1');
    } catch (error) {
      root.classList.remove('js-anim');
      setCountValues(doc);
    }

    startActivePulse();
  }

  /* ------------------------------------------------------------------
     شروع
     ------------------------------------------------------------------ */
  setOrderNumber();
  if (!animate) setCountValues(doc);
  bindBackToCart(backCartBtn);
  runIntro();
})();
