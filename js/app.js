/* Lawanson Realty: renders from data.js (MOCK_LISTINGS, MOCK_AGENTS) and uses calculator.js. */
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const DEFAULTS = { down: 20, rate: 6.5 };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  $('year').textContent = new Date().getFullYear();

  // ── Monthly cost: the number every card leads with ──
  function monthly(l, down = DEFAULTS.down, rate = DEFAULTS.rate) {
    if (l.listingType === 'rent') return { total: l.price, rent: true };
    const b = calculateMortgageBreakdown({
      homePrice: l.price, downPaymentPercent: down, interestRate: rate, loanTermYears: 30,
      propertyTaxRate: l.estTaxRate || 0, hoaMonthly: l.hoa || 0, insuranceMonthly: l.estInsurance || 0,
    });
    return { total: b.totalMonthlyPayment, b };
  }
  const isLand = (l) => l.type === 'Land' || !l.beds;
  const photo = (key, small) => `img/${key}${small ? '-sm' : ''}.webp`;
  // Photos fade in once decoded; the placeholder colour shows until then
  function fadeIn(root) {
    root.querySelectorAll('img').forEach((img) => {
      if (img.complete && img.naturalWidth) return;
      img.classList.add('loading');
      const done = () => img.classList.remove('loading');
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
  }
  // Start fetching a home's first large photo when the visitor heads for it
  const warmed = new Set();
  function warm(id) {
    if (warmed.has(id)) return; warmed.add(id);
    const l = MOCK_LISTINGS.find((x) => x.id === id);
    if (!l) return;
    const big = matchMedia('(max-width: 820px)').matches ? photo(l.images[0], true) : photo(l.images[0]);
    const im = new Image(); im.decoding = 'async'; im.src = big;
  }

  // ── State ──
  const state = { mode: 'buy', q: '', budget: 0, beds: 0, sort: 'monthly-asc', savedOnly: false, agent: null };
  const saved = new Set(JSON.parse(localStorage.getItem('lawanson-saved') || '[]'));
  const compare = new Set();
  const persistSaved = () => { localStorage.setItem('lawanson-saved', JSON.stringify([...saved])); $('saved-count').textContent = saved.size; };

  // ── Search controls ──
  document.querySelectorAll('.seg [data-mode]').forEach((b) => b.addEventListener('click', () => {
    state.mode = b.dataset.mode;
    document.querySelectorAll('.seg [data-mode]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    render();
  }));
  $('q').addEventListener('input', (e) => { state.q = e.target.value.trim().toLowerCase(); state.agent = null; render(); });
  $('budget').addEventListener('change', (e) => { state.budget = +e.target.value; render(); });
  $('beds').addEventListener('change', (e) => { state.beds = +e.target.value; render(); });
  $('sort').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
  $('search').addEventListener('submit', (e) => e.preventDefault());
  $('saved-toggle').addEventListener('click', () => {
    state.savedOnly = !state.savedOnly;
    $('saved-toggle').setAttribute('aria-pressed', state.savedOnly);
    render();
    $('homes').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  });

  function filtered() {
    let list = MOCK_LISTINGS.filter((l) => {
      if (state.savedOnly && !saved.has(l.id)) return false;
      if (state.agent && l.agentId !== state.agent) return false;
      if (state.mode !== 'all' && l.listingType !== state.mode) return false;
      if (state.beds && (l.beds || 0) < state.beds) return false;
      if (state.budget && monthly(l).total > state.budget) return false;
      if (state.q) {
        const hay = [l.title, l.location, l.address, l.city, l.zip, l.type].join(' ').toLowerCase();
        if (!hay.includes(state.q)) return false;
      }
      return true;
    });
    const by = {
      'monthly-asc': (a, b) => monthly(a).total - monthly(b).total,
      'monthly-desc': (a, b) => monthly(b).total - monthly(a).total,
      'sqft-desc': (a, b) => (b.sqft || 0) - (a.sqft || 0),
      new: (a, b) => (b.yearBuilt || 0) - (a.yearBuilt || 0),
    }[state.sort];
    return list.sort(by);
  }

  const heart = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z" fill="currentColor"/></svg>`;

  function card(l) {
    const m = monthly(l);
    const spec = isLand(l)
      ? `<div><dt>Lot</dt><dd>${(l.sqft || 0).toLocaleString('en-US')} ft²</dd></div><div><dt>Type</dt><dd>Land</dd></div>`
      : `<div><dt>Beds</dt><dd>${l.beds}</dd></div><div><dt>Baths</dt><dd>${l.baths}</dd></div><div><dt>Floor</dt><dd>${(l.sqft || 0).toLocaleString('en-US')} ft²</dd></div>`;
    return `<li class="home">
      <div class="home-photo">
        <img src="${photo(l.images[0], true)}" width="720" height="477" loading="lazy" decoding="async" alt="${esc(l.title)}">
        ${l.tag ? `<span class="home-tag">${esc(l.tag)}</span>` : ''}
      </div>
      <div class="home-body">
        <div class="home-price">
          <strong>${m.rent ? usd(l.price) + '<small style="font:600 16px var(--sans)">/mo</small>' : usd(l.price)}</strong>
          ${m.rent ? '<span>Rent, monthly</span>' : `<span>≈ ${usd(m.total)}/mo</span>`}
        </div>
        <h3>${esc(l.title)}</h3>
        <p class="home-addr">${esc(l.address)}, ${esc(l.location)}</p>
        <dl class="specline">${spec}</dl>
        <div class="home-actions">
          <button type="button" class="button" data-open="${l.id}">View home</button>
          <button type="button" class="icon-btn" data-save="${l.id}" aria-pressed="${saved.has(l.id)}" aria-label="${saved.has(l.id) ? 'Remove from saved' : 'Save'}: ${esc(l.title)}">${heart}</button>
          <button type="button" class="icon-btn" data-compare="${l.id}" aria-pressed="${compare.has(l.id)}" aria-label="Compare ${esc(l.title)}">Compare</button>
        </div>
      </div>
    </li>`;
  }

  function render() {
    const list = filtered();
    $('listings').innerHTML = list.map(card).join('');
    $('result-count').textContent = list.length;
    $('homes-title').lastChild.textContent = state.savedOnly ? ' saved homes' : list.length === 1 ? ' home' : ' homes';
    $('none').hidden = list.length > 0;
    $('none').textContent = state.savedOnly ? 'Nothing saved yet. Tap the heart on any home to keep it here.' : 'No homes match. Try a bigger budget or fewer bedrooms.';
    reveal();
    fadeIn($('listings'));
  }

  ['pointerover', 'focusin', 'touchstart'].forEach((ev) => $('listings').addEventListener(ev, (e) => {
    const b = e.target.closest('.home')?.querySelector('[data-open]');
    if (b) warm(+b.dataset.open);
  }, { passive: true }));
  $('feature').addEventListener('pointerover', () => warm(+$('feature').dataset.id), { once: true });
  $('listings').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.open) openDetail(+b.dataset.open);
    if (b.dataset.save) {
      const id = +b.dataset.save;
      saved.has(id) ? saved.delete(id) : saved.add(id);
      persistSaved();
      b.setAttribute('aria-pressed', saved.has(id));
      if (state.savedOnly) render();
    }
    if (b.dataset.compare) {
      const id = +b.dataset.compare;
      if (compare.has(id)) compare.delete(id);
      else if (compare.size < 3) compare.add(id);
      else { b.blur(); alertTray('You can compare up to three homes.'); return; }
      b.setAttribute('aria-pressed', compare.has(id));
      updateTray();
    }
  });

  // ── Compare ──
  function updateTray() {
    $('tray').hidden = compare.size === 0;
    $('tray-count').textContent = compare.size;
    $('tray-open').disabled = compare.size < 2;
  }
  function alertTray(msg) { $('tray').hidden = false; $('tray-count').parentElement.textContent = msg; setTimeout(() => { $('tray').querySelector('p').innerHTML = `<strong id="tray-count">${compare.size}</strong> selected to compare`; }, 2200); }
  $('tray-clear').addEventListener('click', () => { compare.clear(); updateTray(); render(); });
  $('tray-open').addEventListener('click', () => {
    const homes = [...compare].map((id) => MOCK_LISTINGS.find((l) => l.id === id));
    const rows = [
      ['Price', (l) => usd(l.price) + (l.listingType === 'rent' ? '/mo' : ''), null],
      ['Monthly cost', (l) => usd(monthly(l).total), (l) => monthly(l).total, 'min'],
      ['Bedrooms', (l) => l.beds || 'Land', (l) => l.beds || 0, 'max'],
      ['Bathrooms', (l) => l.baths || '–', (l) => l.baths || 0, 'max'],
      ['Size', (l) => (l.sqft || 0).toLocaleString('en-US') + ' ft²', (l) => l.sqft || 0, 'max'],
      ['Built', (l) => l.yearBuilt || '–', null],
      ['HOA', (l) => l.hoa ? usd(l.hoa) + '/mo' : 'None', null],
      ['Location', (l) => esc(l.location), null],
    ];
    const head = `<thead><tr><th></th>${homes.map((l) => `<th scope="col"><img src="${photo(l.images[0], true)}" alt="">${esc(l.title)}</th>`).join('')}</tr></thead>`;
    const body = rows.map(([label, show, val, best]) => {
      let bestVal = null;
      if (val) { const vs = homes.map(val); bestVal = best === 'min' ? Math.min(...vs) : Math.max(...vs); }
      return `<tr><th scope="row">${label}</th>${homes.map((l) => `<td class="${val && val(l) === bestVal ? 'best' : ''}">${show(l)}</td>`).join('')}</tr>`;
    }).join('');
    $('cmp-table').innerHTML = head + `<tbody>${body}</tbody>`;
    $('compare').showModal();
  });

  // ── Detail sheet with live monthly cost ──
  let current = null;
  function openDetail(id) {
    const l = MOCK_LISTINGS.find((x) => x.id === id);
    current = l;
    $('d-gallery').innerHTML = l.images.map((k, i) => `<img src="${photo(k)}" srcset="${photo(k, true)} 720w, ${photo(k)} 1400w" sizes="(max-width: 820px) 88vw, 540px" width="1400" height="930" decoding="async" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} alt="${esc(l.title)}, photo ${i + 1}">`).join('');
    fadeIn($('d-gallery'));
    $('d-tag').textContent = [l.tag, l.type, l.listingType === 'rent' ? 'For rent' : 'For sale'].filter(Boolean).join(' · ');
    $('d-title').textContent = l.title;
    $('d-addr').textContent = `${l.address}, ${l.location}`;
    const specs = isLand(l)
      ? [['Price', usd(l.price)], ['Lot size', (l.sqft || 0).toLocaleString('en-US') + ' ft²'], ['Per ft²', usd(l.pricePerSqft || 0)]]
      : [['Price', usd(l.price) + (l.listingType === 'rent' ? '/mo' : '')], ['Beds', l.beds], ['Baths', l.baths], ['Size', (l.sqft || 0).toLocaleString('en-US') + ' ft²'], ['Built', l.yearBuilt || '–'], ['Garage', l.garage ? `${l.garage} car` : 'None']];
    $('d-spec').innerHTML = specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
    $('d-desc').textContent = l.description;
    $('d-amen').textContent = l.amenities?.length ? 'Includes: ' + l.amenities.join(', ') + '.' : '';
    const a = MOCK_AGENTS.find((x) => x.id === l.agentId);
    $('d-agent').innerHTML = a ? `<img src="${esc(a.image)}" alt=""><p><strong>${esc(a.name)}</strong>${esc(a.title)} · <a href="tel:${esc(a.phone.replace(/[^\d+]/g, ''))}">${esc(a.phone)}</a></p>` : '';
    $('v-property').value = `${l.title} (${l.address})`;
    $('d-calc').hidden = l.listingType === 'rent';
    $('c-down').value = DEFAULTS.down; $('c-rate').value = DEFAULTS.rate;
    updateCalc();
    const f = $('viewing-form'); f.reset(); f.querySelector('.status').textContent = ''; f.querySelector('.error').hidden = true;
    $('detail').showModal();
    $('detail').querySelector('.close').focus();
  }
  function updateCalc() {
    if (!current || current.listingType === 'rent') return;
    const down = +$('c-down').value, rate = +$('c-rate').value;
    $('c-down-v').textContent = `${down}% (${usd(current.price * down / 100)})`;
    $('c-rate-v').textContent = `${rate}%`;
    const { total, b } = monthly(current, down, rate);
    $('c-total').textContent = usd(total);
    $('c-parts').innerHTML = [['Mortgage', b.monthlyPrincipalAndInterest], ['Property tax', b.monthlyPropertyTax], ['Insurance', b.monthlyInsurance], ['HOA', b.monthlyHOA]]
      .map(([k, v]) => `<dt>${k}</dt><dd>${usd(v)}</dd>`).join('');
  }
  $('c-down').addEventListener('input', updateCalc);
  $('c-rate').addEventListener('input', updateCalc);

  document.querySelectorAll('dialog').forEach((d) => {
    d.querySelector('[data-close]').addEventListener('click', () => d.close());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  });

  // ── Agents ──
  $('agent-list').innerHTML = MOCK_AGENTS.map((a) => {
    const count = MOCK_LISTINGS.filter((l) => l.agentId === a.id).length;
    return `<li>
      <img src="${esc(a.image)}" width="700" height="875" loading="lazy" alt="${esc(a.name)}">
      <h3>${esc(a.name)}</h3>
      <p class="a-title">${esc(a.title)}</p>
      <p>${esc(a.location)}</p>
      <dl><div><dt>Years</dt><dd>${a.experienceYears}</dd></div><div><dt>Homes sold</dt><dd>${a.salesCount}</dd></div></dl>
      <p class="a-links"><a href="tel:${esc(a.phone.replace(/[^\d+]/g, ''))}">${esc(a.phone)}</a>${count ? `<a href="#homes" data-agent="${esc(a.id)}">${count} listing${count > 1 ? 's' : ''}</a>` : ''}</p>
    </li>`;
  }).join('');
  $('agent-list').addEventListener('click', (e) => {
    const a = e.target.closest('[data-agent]');
    if (!a) return;
    state.agent = a.dataset.agent; state.mode = 'all'; state.q = ''; $('q').value = '';
    document.querySelectorAll('.seg [data-mode]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.mode === 'all'));
    render();
  });

  // ── Forms → Formspree ──
  function wire(form, okText) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const req = [...form.querySelectorAll('[required]')];
      req.forEach((el) => el.setAttribute('aria-invalid', String(!el.value.trim())));
      const bad = req.find((el) => !el.value.trim());
      const err = form.querySelector('.error');
      if (bad) { err.textContent = 'Please fill in the highlighted fields.'; err.hidden = false; bad.focus(); return; }
      err.hidden = true;
      const btn = form.querySelector('button[type="submit"]'); const label = btn.textContent; const status = form.querySelector('.status');
      btn.disabled = true; btn.textContent = 'Sending…'; status.textContent = '';
      try {
        const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!r.ok) throw new Error(String(r.status));
        const keep = form.querySelector('#v-property')?.value;
        form.reset(); if (keep) form.querySelector('#v-property').value = keep;
        status.textContent = okText;
      } catch { status.textContent = 'That did not send. Please try again.'; }
      finally { btn.disabled = false; btn.textContent = label; }
    });
  }
  wire($('sell-form'), 'Thanks. An agent will call within a working day.');
  wire($('viewing-form'), 'Requested. The agent will confirm a time with you.');
  const today = new Date(); $('viewing-form').date.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  // In-page links scroll by script, so they also work inside embedded previews
  function reveal() {}
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    const t = document.getElementById(a.getAttribute('href').slice(1));
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  // Featured home in the hero opens its detail; monthly figure computed, not typed
  const feat = MOCK_LISTINGS.find((l) => l.id === +$('feature').dataset.id);
  if (feat) {
    $('feature-monthly').textContent = `≈ ${usd(monthly(feat).total)}/mo`;
    $('feature').addEventListener('click', () => openDetail(feat.id));
  }

  // Footer snapshot, computed from the data
  const lows = MOCK_LISTINGS.map((l) => monthly(l).total);
  const homes = MOCK_LISTINGS.filter((l) => !isLand(l));
  $('lg-count').textContent = MOCK_LISTINGS.length;
  $('lg-low').textContent = usd(Math.min(...lows)) + '/mo';
  $('lg-size').textContent = Math.round(homes.reduce((a, l) => a + (l.sqft || 0), 0) / homes.length).toLocaleString('en-US') + ' ft²';

  persistSaved();
  updateTray();
  render();
})();
