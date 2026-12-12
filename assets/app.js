/* =========================================================
   متجر Rov — كل حاجة بتتقرأ من products.json
   عايز تضيف منتج؟ زوّده في الملف ده بس، مش محتاج تلمس الكود.
   ========================================================= */
(function () {
  'use strict';

  var els = {
    grid: document.getElementById('grid'),
    chips: document.getElementById('chips'),
    search: document.getElementById('search'),
    count: document.getElementById('count'),
    empty: document.getElementById('empty'),
    notice: document.getElementById('notice'),
    brandName: document.getElementById('brandName'),
    storeName: document.getElementById('storeName'),
    tagline: document.getElementById('tagline'),
    footerText: document.getElementById('footerText'),
    year: document.getElementById('year')
  };

  var state = {
    products: [],
    store: null,
    query: '',
    category: 'all'
  };

  var DEFAULT_STORE = {
    name: 'متجر Rov للكمبيوتر',
    tagline: '',
    whatsapp: '',
    currency: 'ج.م'
  };

  /* ---------- أدوات صغيرة ---------- */

  function normalize(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '') // تشكيل وتطويل
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function digitsOnly(value) {
    return String(value || '').replace(/\D/g, '');
  }

  function formatPrice(value, currency) {
    var num = Number(value);
    if (!isFinite(num)) { return String(value || ''); }
    var formatted = num.toLocaleString('en-US', { maximumFractionDigits: 0 });
    return formatted + ' ' + currency;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) { node.className = className; }
    if (text !== undefined && text !== null) { node.textContent = text; }
    return node;
  }

  /* ---------- واتساب ---------- */

  function waLink(product) {
    var phone = digitsOnly(state.store && state.store.whatsapp);
    var currency = (state.store && state.store.currency) || 'ج.م';
    var lines = [
      'السلام عليكم، عايز أطلب من ' + ((state.store && state.store.name) || 'المتجر') + ':',
      '• ' + product.name,
      '• السعر: ' + formatPrice(product.price, currency)
    ];
    var url = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(lines.join('\n'));
    return url;
  }

  /* ---------- أيقونات ---------- */

  function waIcon() {
    return '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '<path d="M17.5 14.4c-.3-.2-1.7-.9-2-1-.3-.1-.5-.2-.7.1-.2.3-.7 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.4.5-.6.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.2-.6-1.5-.8-2-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.3.3-1 .9-1 2.3s1 2.7 1.2 2.9c.1.2 2 3.1 4.9 4.3 1.8.8 2.5.8 3.4.7.5-.1 1.6-.7 1.9-1.3.2-.7.2-1.2.2-1.3-.1-.2-.2-.2-.5-.3z"/>' +
      '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/>' +
      '</svg>';
  }

  function deviceIcon() {
    return '<svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="3" y="4" width="18" height="12" rx="2"></rect>' +
      '<path d="M2 20h20"></path>' +
      '</svg>';
  }

  /* ---------- كروت المنتجات ---------- */

  function buildCard(product) {
    var currency = (state.store && state.store.currency) || 'ج.م';

    var card = el('article', 'card');

    var media = el('div', 'card__media');
    if (product.image) {
      var img = document.createElement('img');
      img.src = product.image;
      img.alt = product.name || '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', function () {
        img.remove();
        var ph = el('div', 'card__ph');
        ph.innerHTML = deviceIcon();
        media.appendChild(ph);
      });
      media.appendChild(img);
    } else {
      var ph = el('div', 'card__ph');
      ph.innerHTML = deviceIcon();
      media.appendChild(ph);
    }

    if (product.example) {
      media.appendChild(el('span', 'card__flag', 'مثال'));
    }
    card.appendChild(media);

    var body = el('div', 'card__body');
    if (product.category) {
      body.appendChild(el('span', 'card__cat', product.category));
    }
    body.appendChild(el('h2', 'card__title', product.name || 'منتج'));
    if (product.description) {
      body.appendChild(el('p', 'card__desc', product.description));
    }

    var foot = el('div', 'card__foot');

    var price = el('div', 'price');
    price.appendChild(document.createTextNode(
      (Number(product.price) || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })
    ));
    price.appendChild(el('small', null, currency));
    foot.appendChild(price);

    var btn = document.createElement('a');
    btn.className = 'btn-wa';
    btn.href = waLink(product);
    btn.target = '_blank';
    btn.rel = 'noopener';
    btn.setAttribute('aria-label', 'اطلب ' + (product.name || '') + ' على واتساب');
    btn.innerHTML = waIcon();
    btn.appendChild(document.createTextNode('اطلب على واتساب'));
    foot.appendChild(btn);

    body.appendChild(foot);
    card.appendChild(body);

    return card;
  }

  /* ---------- العرض والتصفية ---------- */

  function visibleProducts() {
    var q = normalize(state.query);
    return state.products.filter(function (p) {
      if (state.category !== 'all' && p.category !== state.category) { return false; }
      if (!q) { return true; }
      var haystack = normalize([p.name, p.description, p.category].join(' '));
      if (haystack.indexOf(q) !== -1) { return true; }
      // يتقبل البحث من غير مسافات كمان: "لاب توب" تلاقي "لابتوب"
      return haystack.replace(/\s+/g, '').indexOf(q.replace(/\s+/g, '')) !== -1;
    });
  }

  function renderChips() {
    var seen = [];
    state.products.forEach(function (p) {
      if (p.category && seen.indexOf(p.category) === -1) { seen.push(p.category); }
    });
    if (seen.length < 2) { els.chips.hidden = true; return; }

    els.chips.innerHTML = '';
    ['all'].concat(seen).forEach(function (cat) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.textContent = cat === 'all' ? 'الكل' : cat;
      chip.setAttribute('aria-pressed', String(state.category === cat));
      chip.addEventListener('click', function () {
        state.category = cat;
        renderChips();
        renderGrid();
      });
      els.chips.appendChild(chip);
    });
  }

  function renderGrid() {
    var list = visibleProducts();
    els.grid.innerHTML = '';
    list.forEach(function (p) { els.grid.appendChild(buildCard(p)); });

    els.empty.hidden = list.length !== 0;
    var total = state.products.length;
    els.count.textContent = total === 0
      ? 'مفيش منتجات مضافة لسه.'
      : (list.length === total
          ? total + ' منتج متاح'
          : list.length + ' من ' + total + ' منتج');
  }

  function applyStore(store) {
    var name = (store && store.name) || DEFAULT_STORE.name;
    document.title = name;
    els.brandName.textContent = name;
    els.storeName.textContent = name;
    if (store && store.tagline) { els.tagline.textContent = store.tagline; }
    var phone = digitsOnly(store && store.whatsapp);
    if (phone) {
      els.footerText.innerHTML = '';
      els.footerText.appendChild(document.createTextNode('للدعم والاستفسار: '));
      var a = document.createElement('a');
      a.href = 'https://wa.me/' + phone;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = 'كلمنا على واتساب';
      a.style.color = 'inherit';
      els.footerText.appendChild(a);
    }
  }

  function showError() {
    els.count.textContent = '';
    els.empty.hidden = false;
    els.empty.textContent = 'مش قادر أحمّل ملف المنتجات. لو بتفتح الموقع من جهازك، شغّله من خلال سيرفر محلي. على جيت هب بيشتغل عادي.';
  }

  /* ---------- التشغيل ---------- */

  function boot() {
    els.year.textContent = String(new Date().getFullYear());

    els.search.addEventListener('input', function (e) {
      state.query = e.target.value;
      renderGrid();
    });

    fetch('products.json', { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) { throw new Error('HTTP ' + res.status); }
        return res.json();
      })
      .then(function (data) {
        state.store = data.store || DEFAULT_STORE;
        state.products = Array.isArray(data.products) ? data.products : [];
        applyStore(state.store);

        var hasExamples = state.products.some(function (p) { return p.example; });
        els.notice.hidden = !hasExamples;

        renderChips();
        renderGrid();
      })
      .catch(function () {
        applyStore(DEFAULT_STORE);
        showError();
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
