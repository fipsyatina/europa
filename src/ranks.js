// Browse a snapshot without changing the map until a place is selected.
function openRanks() {
  const level = scope(),
    initial = terrain() ? (level ? localID(level, 'population') : 'population') : state.l,
    collection = level ? sets[level] : C,
    metrics =
      level === 0
        ? groups.slice(0, 5).flatMap((g) => g[1])
        : level === 2
          ? [...localKeys[2], ...groups[5][1]]
          : localKeys[level];
  const option = (k, text) => `<option value="${esc(k)}">${esc(text)}</option>`;
  const indicators = metrics
    .map((k) => option(k, M[k].uk + (regional(k) ? ' · EU regions' : '')))
    .join('');
  modal(
    'Rankings',
    `
    <div id="rankings">
      <div class="rank-filters">
        <label>Indicator<select id="rankMetric">${indicators}</select></label>
        <label>Year<select id="rankYear"></select></label>
        ${level ? `<label class="rank-country">Country<select id="rankCountry"></select></label>` : ''}
      </div>
      <div class="rank-head">
        <strong>${scopedLabels[level]}</strong>
        <div role="group" aria-label="Rank from">
          <button id="rankTop" aria-pressed="true">Highest</button>
          <button id="rankBottom" aria-pressed="false">Lowest</button>
        </div>
      </div>
      <div id="rankSummary" role="status"></div>
      <div id="rankRows" role="group" aria-label="Select a place to locate it on the map"></div>
      <div id="rankPages">
        <button aria-label="Previous page">‹ Previous</button>
        <span aria-live="polite"></span>
        <button aria-label="Next page">Next ›</button>
      </div>
      <div id="rankNote"></div>
    </div>`,
  );
  const indicator = $('rankMetric'),
    year = $('rankYear'),
    country = $('rankCountry'),
    list = $('rankRows'),
    pages = $('rankPages'),
    pageSize = 50;
  let rows,
    offset,
    ascending = false;
  indicator.value = initial;

  function changeMetric() {
    const id = indicator.value,
      meta = localInfo[id];
    if (country) {
      const currentCountry = country.value;
      const areas = regional(id) ? R : collection;
      const countries = [...new Set(Object.values(areas).map((o) => o.iso))].sort((a, b) =>
        name(a).localeCompare(name(b), 'en'),
      );
      country.innerHTML =
        option('', 'All countries') + countries.map((k) => option(k, name(k))).join('');
      if (countries.includes(currentCountry)) country.value = currentCountry;
    }
    if (meta) {
      const dates = [...new Set(keys(meta.raw).map((k) => String(localYear(id, k))))].sort(
        (a, b) => (Number(b) || 0) - (Number(a) || 0),
      );
      year.innerHTML =
        (dates.length > 1 ? option('', 'All years') : '') + dates.map((d) => option(d, d)).join('');
    } else {
      const preferred = Number(year.value) || state.year;
      const choices = years(id);
      year.innerHTML = choices
        .reverse()
        .map((d) => option(d, d))
        .join('');
      year.value = choices.includes(preferred) ? preferred : latest(id);
    }
    year.disabled = year.options.length === 1;
    refresh();
  }

  function refresh() {
    const id = indicator.value,
      meta = localInfo[id],
      m = M[id],
      places = regional(id) ? R : collection,
      values = meta ? meta.raw : m.values[year.value];
    let total = 0,
      flagged = false;
    const dates = new Set();
    rows = [];
    for (const [k, place] of pairs(places)) {
      if (country?.value && place.iso !== country.value) continue;
      total++;
      const v = values[k];
      if (!Number.isFinite(v)) continue;
      const date = meta ? String(localYear(id, k)) : year.value;
      if (year.value && date !== year.value) continue;
      const flag = meta ? meta.flags[k] : m.flags?.[year.value]?.[k];
      if (flag) flagged = true;
      dates.add(date);
      rows.push({ k, place, v, date, flag });
    }
    rows.sort(
      (a, b) =>
        (ascending ? a.v - b.v : b.v - a.v) ||
        a.place.name.localeCompare(b.place.name, 'en') ||
        a.k.localeCompare(b.k),
    );
    // Competition ranking uses source precision, including ties across pages.
    rows.forEach((row, i) => {
      row.rank = i && row.v === rows[i - 1].v ? rows[i - 1].rank : i + 1;
    });
    const suffix = dates.size > 1 ? 'Mixed years' : rows[0]?.date || year.value;
    $('rankSummary').textContent = [
      fmt(rows.length, 0) + ' of ' + fmt(total, 0) + ' with data',
      suffix,
      m.unit === 'thousand people' ? 'people' : unit(m),
    ]
      .filter(Boolean)
      .join(' · ');
    $('rankNote').textContent = [
      'Select a place to open the map. Exact ties share a rank. Values may be rounded.',
      level === 4 ? 'City boundaries vary by source.' : '',
      flagged ? '* Source flags apply.' : '',
    ]
      .filter(Boolean)
      .join(' ');
    $('rankTop').setAttribute('aria-pressed', !ascending);
    $('rankBottom').setAttribute('aria-pressed', ascending);
    renderPage(0);
  }

  function renderPage(start) {
    offset = start;
    const page = rows.slice(start, start + pageSize);
    list.innerHTML =
      page
        .map(({ k, place, v, date, flag, rank }) => {
          const context = level
            ? [
                place.greater ? 'Greater city' : '',
                level === 4 && place.district && fullName(place.district) !== place.name
                  ? fullName(place.district)
                  : '',
                name(place.iso),
                date,
              ]
                .filter(Boolean)
                .join(' · ')
            : '';
          const amount = value(v, M[indicator.value]);
          return `<button data-rank-key="${esc(k)}" class="rank-row${rank <= 3 ? ' leading' : ''}">
        <span class="rank-number">${fmt(rank, 0)}</span>
        <span>${esc(place.name)}${context ? '<small>' + esc(context) + '</small>' : ''}</span>
        <b>${esc(amount)}${flag ? '*' : ''}</b></button>`;
        })
        .join('') ||
      '<div class="rank-empty">No observations. Try a different filter or indicator.</div>';
    list.scrollTop = 0;
    pages.hidden = rows.length <= pageSize;
    pages.firstElementChild.disabled = start === 0;
    pages.lastElementChild.disabled = start + pageSize >= rows.length;
    pages.querySelector('span').textContent =
      fmt(start + 1, 0) + '–' + fmt(start + page.length, 0) + ' of ' + fmt(rows.length, 0);
  }
  indicator.onchange = changeMetric;
  year.onchange = refresh;
  if (country) country.onchange = refresh;
  $('rankTop').onclick = () => {
    ascending = false;
    refresh();
  };
  $('rankBottom').onclick = () => {
    ascending = true;
    refresh();
  };
  pages.onclick = (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    renderPage(offset + (button === pages.firstElementChild ? -pageSize : pageSize));
    list.firstElementChild.focus({ preventScroll: true });
  };
  list.onclick = (event) => {
    const k = event.target.closest('[data-rank-key]')?.dataset.rankKey;
    if (!k) return;
    const id = indicator.value,
      city = sets[4][k];
    const item = city ? { code: city.iso, city: city.id } : { code: k };
    closeModal();
    setMode(id);
    if (!localInfo[id] && state.year !== +year.value) {
      state.year = +year.value;
      calibrate();
    }
    if (city) layers.cities = true;
    // Search jumps can switch levels. Keep the chosen series and year instead.
    zoomTo(item);
    select(item);
  };
  changeMetric();
}

// Keep keyboard navigation in this dialog, even if a filter returns no matches.
$('modal').addEventListener('keydown', (event) => {
  if (event.key !== 'Tab' || !$('rankings')) return;
  const buttons = $('rankings').querySelectorAll(
    '#rankBottom, .rank-row, #rankPages:not([hidden]) button:enabled',
  );
  const last = buttons[buttons.length - 1];
  if (event.shiftKey && event.target === $('close')) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && event.target === last) {
    event.preventDefault();
    $('close').focus();
  }
});
