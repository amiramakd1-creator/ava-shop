// ===== اسلایدر (فقط صفحه اصلی) =====
(function () {
  const slidesEl = document.getElementById('slides');
  if (!slidesEl) return; // در صفحات دیگه اجرا نمی‌شه

  const total = slidesEl.children.length;
  const dotsWrap = document.getElementById('dots');
  const sliderEl = document.getElementById('slider');
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');

  let currentIndex = 0;
  const INTERVAL = 3000;
  let timer = null;

  for (let i = 0; i < total; i++) {
    const dot = document.createElement('span');
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  }

  function goTo(index) {
    if (index >= total) index = 0;
    if (index < 0) index = total - 1;
    currentIndex = index;
    slidesEl.style.transform = `translateX(${currentIndex * 100}%)`;
    updateDots();
  }

  function updateDots() {
    [...dotsWrap.children].forEach((d, i) =>
      d.classList.toggle('active', i === currentIndex)
    );
  }

  function next() { goTo(currentIndex + 1); }
  function prev() { goTo(currentIndex - 1); }

  function startAuto() {
    stopAuto();
    timer = setInterval(next, INTERVAL);
  }

  function stopAuto() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  if (nextBtn) nextBtn.addEventListener('click', () => { next(); startAuto(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); startAuto(); });

  if (sliderEl) {
    sliderEl.addEventListener('mouseenter', stopAuto);
    sliderEl.addEventListener('mouseleave', startAuto);
  }

  startAuto();
})();

// منو همبرگری 

const burger = document.querySelector('.hamburger');
const menu = document.querySelector('.nav__menu');

if (burger && menu) {
  burger.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    burger.classList.toggle('active', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
  });

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      burger.classList.remove('active');
      burger.setAttribute('aria-expanded', 'false');
    });
  });
}

// ===== توست =====
function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('toast--visible');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    toast.classList.remove('toast--visible');
  }, 2500);
}

// ===== مودال ورود / ثبت‌نام =====
(function () {
  const modal = document.getElementById('auth-modal');
  const trigger = document.getElementById('open-auth');
  if (!modal || !trigger) return;

  const dialog = modal.querySelector('.modal__dialog');
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const panelLogin = document.getElementById('panel-login');
  const panelRegister = document.getElementById('panel-register');
  let lastFocused = null;

  /* --- باز کردن --- */
  function openModal() {
    lastFocused = document.activeElement; // یادمون بمونه کجا بودیم
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));
    document.body.classList.add('no-scroll');
    // فوکوس روی اولین فیلد قابل تعامل
    const firstInput = dialog.querySelector('input');
    if (firstInput) setTimeout(() => firstInput.focus(), 300);
  }

  /* --- بستن --- */
  function closeModal() {
    modal.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    // بعد از تموم شدن انیمیشن، hidden رو ست کنیم
    setTimeout(() => {
      modal.hidden = true;
      if (lastFocused) lastFocused.focus();
    }, 250);
  }

  /* --- بازکننده --- */
  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    openModal();
  });

  /* --- بستن با هر عنصر data-close (ضربدر و بک‌دراپ) --- */
  modal.querySelectorAll('[data-close]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  /* --- بستن با ESC --- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  /* --- Focus trap --- */
  dialog.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusables = dialog.querySelectorAll(
      'a[href], button:not([disabled]):not([hidden]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const visible = [...focusables].filter((el) => el.offsetParent !== null);
    if (!visible.length) return;
    const first = visible[0];
    const last = visible[visible.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  /* --- تعویض تب --- */
  function activateTab(name) {
    const isLogin = name === 'login';
    tabLogin.classList.toggle('auth__tab--active', isLogin);
    tabRegister.classList.toggle('auth__tab--active', !isLogin);
    tabLogin.setAttribute('aria-selected', String(isLogin));
    tabRegister.setAttribute('aria-selected', String(!isLogin));
    panelLogin.hidden = !isLogin;
    panelRegister.hidden = isLogin;
    // فوکوس روی اولین فیلد پنل فعال
    const input = (isLogin ? panelLogin : panelRegister).querySelector('input');
    if (input) input.focus();
  }

  tabLogin.addEventListener('click', () => activateTab('login'));
  tabRegister.addEventListener('click', () => activateTab('register'));

  /* --- ارسال فرم (نسخه‌ی موقت) --- */
  modal.querySelectorAll('.auth__form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      // اعتبارسنجی ساده‌ی HTML5
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      // در نسخه‌ی نهایی، اینجا با بک‌اند صحبت می‌کنیم
      showToast('در حال اتصال... این بخش بعداً به سرور وصل می‌شه');
      closeModal();
    });
  });
})();

// ===== سبد خرید =====
(function () {
  const STORAGE_KEY = 'ava_cart';
  const drawer = document.getElementById('cart-drawer');
  const openBtn = document.getElementById('open-cart');
  const badge = document.getElementById('cart-badge');
  const body = document.getElementById('cart-body');
  const foot = document.getElementById('cart-foot');
  const totalEl = document.getElementById('cart-total');
  const countEl = document.getElementById('cart-count');
  if (!drawer || !openBtn) return;

  let lastFocused = null;

  /* --- خواندن و نوشتن --- */
  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }

  /* --- فرمت قیمت --- */
  function formatPrice(n) {
    return n.toLocaleString('fa-IR') + ' تومان';
  }

  /* --- تغییر تعداد / حذف --- */
  function updateQty(id, delta) {
    const cart = getCart();
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      const idx = cart.indexOf(item);
      cart.splice(idx, 1);
    }
    saveCart(cart);
    render();
  }

  function removeItem(id) {
    const cart = getCart().filter((i) => i.id !== id);
    saveCart(cart);
    render();
  }

  /* --- رندر سبد --- */
  function render() {
    const cart = getCart();
    const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
    const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

    // شمارنده هدر
    badge.textContent = totalQty.toLocaleString('fa-IR');
    badge.classList.toggle('is-visible', totalQty > 0);

    // عنوان کشو
    countEl.textContent = totalQty > 0
      ? `${totalQty.toLocaleString('fa-IR')} مورد`
      : 'خالی';

    // حالت خالی
    if (cart.length === 0) {
      body.innerHTML = `
                <div class="cart-empty">
                    <i class="fa-solid fa-cart-shopping"></i>
                    <p>سبد خرید شما خالیه.<br>از محصولات ویژه شروع کنید.</p>
                </div>
            `;
      foot.hidden = true;
      return;
    }

    foot.hidden = false;
    totalEl.textContent = formatPrice(totalPrice);

    // ساخت آیتم‌ها
    body.innerHTML = cart.map((item) => `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item__img-wrap">
                    <img class="cart-item__img" src="${item.image}" alt="${item.title}">
                </div>
                <div class="cart-item__info">
                    <h4 class="cart-item__title">${item.title}</h4>
                    <div class="cart-item__price">${formatPrice(item.price * item.qty)}</div>
                    <div class="cart-item__controls">
                        <button class="qty-btn" data-action="inc" aria-label="افزودن">+</button>
                        <span class="qty-value">${item.qty.toLocaleString('fa-IR')}</span>
                        <button class="qty-btn" data-action="dec" aria-label="کاهش">−</button>
                    </div>
                </div>
                <button class="cart-item__remove" data-action="remove" aria-label="حذف">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </div>
        `).join('');
  }

  /* --- افزودن به سبد --- */
  function addToCart(product, qty = 1, autoOpen = true) {
    const cart = getCart();
    const existing = cart.find((i) => i.id === product.id);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ ...product, qty });
    }
    saveCart(cart);
    render();
    if (autoOpen) openDrawer();
  }

  // در دسترس قرار دادن برای صفحه‌ی جزئیات محصول
  window.addToCart = addToCart;

  /* --- باز و بسته کردن کشو --- */
  function openDrawer() {
    lastFocused = document.activeElement;
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.add('is-open'));
    document.body.classList.add('no-scroll');
    setTimeout(() => {
      const first = drawer.querySelector('.cart-drawer__close');
      if (first) first.focus();
    }, 300);
  }

  function closeDrawer() {
    drawer.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    setTimeout(() => {
      drawer.hidden = true;
      if (lastFocused) lastFocused.focus();
    }, 250);
  }

  /* --- رویدادها --- */
  openBtn.addEventListener('click', (e) => {
    e.preventDefault();
    openDrawer();
  });

  drawer.querySelectorAll('[data-cart-close]').forEach((el) => {
    el.addEventListener('click', closeDrawer);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      closeDrawer();
    }
  });

  /* --- کلیک روی دکمه‌های داخل سبد (event delegation) --- */
  body.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const itemEl = btn.closest('.cart-item');
    if (!itemEl) return;
    const id = itemEl.dataset.id;
    const action = btn.dataset.action;

    if (action === 'inc') updateQty(id, +1);
    if (action === 'dec') updateQty(id, -1);
    if (action === 'remove') removeItem(id);
  });

  /* --- اتصال دکمه‌های «افزودن به سبد» --- */
  document.querySelectorAll('.card__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      addToCart({
        id: btn.dataset.id,
        title: btn.dataset.title,
        price: Number(btn.dataset.price),
        image: btn.dataset.image,
      });
    });
  });

  /* --- رندر اولیه --- */
  render();
})();

// ===== صفحه فروشگاه =====
(function () {
  const filters = document.getElementById('filters');
  const backdrop = document.getElementById('filters-backdrop');
  const toggleBtn = document.getElementById('filters-toggle');
  if (!filters) return; // در صفحه اصلی اجرا نمی‌شه

  /* --- باز و بسته کردن سایدبار در موبایل --- */
  function openFilters() {
    filters.classList.add('is-open');
    backdrop.classList.add('is-open');
    document.body.classList.add('no-scroll');
  }

  function closeFilters() {
    filters.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
  }

  if (toggleBtn) toggleBtn.addEventListener('click', openFilters);
  if (backdrop) backdrop.addEventListener('click', closeFilters);
  filters.querySelectorAll('[data-close-filters]').forEach((el) => {
    el.addEventListener('click', closeFilters);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && filters.classList.contains('is-open')) {
      closeFilters();
    }
  });

  /* --- پاک کردن فیلترها --- */
  const clearBtn = filters.querySelector('.filters__clear');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      filters.querySelectorAll('input[type="checkbox"]').forEach((c) => (c.checked = false));
      filters.querySelectorAll('.price-range__input').forEach((i) => (i.value = ''));
    });
  }

  /* --- مرتب‌سازی --- */
  const sortSelect = document.getElementById('sort-select');
  const grid = document.getElementById('products-grid');
  if (sortSelect && grid) {
    sortSelect.addEventListener('change', () => {
      const cards = [...grid.querySelectorAll('.card')];
      const val = sortSelect.value;

      cards.sort((a, b) => {
        const priceA = Number(a.querySelector('.card__btn').dataset.price);
        const priceB = Number(b.querySelector('.card__btn').dataset.price);
        const titleA = a.querySelector('.card__title').textContent.trim();
        const titleB = b.querySelector('.card__title').textContent.trim();

        if (val === 'price-asc') return priceA - priceB;
        if (val === 'price-desc') return priceB - priceA;
        if (val === 'title') return titleA.localeCompare(titleB, 'fa');
        return 0;
      });

      cards.forEach((card) => grid.appendChild(card));
    });
  }
})();

// ===== صفحه جزئیات محصول =====
(function () {
  const pdMain = document.getElementById('pd-main-img');
  if (!pdMain) return; // در صفحات دیگه اجرا نمی‌شه

  /* --- گالری --- */
  const thumbs = document.querySelectorAll('.pd__thumb');
  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      const newSrc = thumb.dataset.src;
      const newAlt = thumb.dataset.alt || '';
      pdMain.src = newSrc;
      pdMain.alt = newAlt;
      thumbs.forEach((t) => t.classList.remove('pd__thumb--active'));
      thumb.classList.add('pd__thumb--active');
    });
  });

  /* --- تب‌ها --- */
  const tabBtns = document.querySelectorAll('.pd-tabs__btn');
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabBtns.forEach((b) => {
        b.classList.toggle('pd-tabs__btn--active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      document.querySelectorAll('.pd-tabs__panel').forEach((panel) => {
        panel.hidden = panel.dataset.panel !== target;
      });
    });
  });

  /* --- انتخاب تعداد --- */
  let qty = 1;
  const qtyValue = document.getElementById('pd-qty-value');
  const qtyInc = document.getElementById('pd-qty-inc');
  const qtyDec = document.getElementById('pd-qty-dec');

  function updateQtyUI() {
    qtyValue.textContent = qty.toLocaleString('fa-IR');
    qtyDec.disabled = qty <= 1;
    qtyInc.disabled = qty >= 10;
  }

  qtyInc.addEventListener('click', () => {
    if (qty < 10) { qty++; updateQtyUI(); }
  });
  qtyDec.addEventListener('click', () => {
    if (qty > 1) { qty--; updateQtyUI(); }
  });

  /* --- افزودن به سبد --- */
  const addBtn = document.getElementById('pd-add-btn');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      window.addToCart({
        id: addBtn.dataset.id,
        title: addBtn.dataset.title,
        price: Number(addBtn.dataset.price),
        image: addBtn.dataset.image,
      }, qty, false);
      showToast('به سبد خرید اضافه شد');
    });
  }

  updateQtyUI();
})();

// ===== شمارنده آمار صفحه درباره ما =====
(function () {
  const stats = document.querySelectorAll('[data-count]');
  if (!stats.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.count);
      const duration = 1200; // میلی‌ثانیه
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const value = Math.floor(target * progress);
        el.textContent = value.toLocaleString('fa-IR');
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  stats.forEach((el) => observer.observe(el));
})();

// ===== فرم تماس =====
(function () {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    // نسخه‌ی نمایشی — در نسخه‌ی واقعی اینجا با بک‌اند صحبت می‌کنیم
    showToast('پیام شما دریافت شد. به‌زودی پاسخ می‌دیم.');
    form.reset();
  });
})();