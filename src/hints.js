// The map's own hit test handles canvas symbols. All other hints live outside
// the toolbars so that scrolling a toolbar cannot clip the popup.
(() => {
  const hint = $('hint');
  const controls = {
    home: ['Reset map', 'Return to the starting view and restore the default layers.', 'Home'],
    nearby: [
      'Explore nearby',
      'Find landmarks, airports and ports near a city, a selected marker or the map center.',
      'N',
    ],
    ranks: ['Rankings', 'Order places by the selected indicator and jump to a result.', 'K'],
    reports: ['Data report', 'Compare places, explore trends and open the data tables.'],
    share: [
      'Save this view',
      'Download the map as a PNG, export a CSV or copy a link to this view.',
    ],
    help: ['Map controls', 'See keyboard shortcuts and learn how to move around the map.', '?'],
    about: ['Almanac and sources', 'Check data sources, definitions and geographic coverage.'],
    symbols: ['Place markers', 'Show or hide town dots, airports, ports and landmarks.', 'R'],
    layers: [
      'Map layers',
      'Switch rail, roads, ferries, landmarks and labels on or off. The number counts enabled layers.',
      'M',
    ],
    lenses: ['Map lenses', 'Color the map by an economic, social or political indicator.', 'L'],
    mini: ['Minimap', 'The frame marks your current view. Select a location to move there.'],
    compactMini: ['Minimap', 'Show or hide the overview map.'],
    searchBox: [
      'Search',
      'Find a place by name or an airport by code. Try AMS or Eiffel Tower.',
      '/',
    ],
  };
  const descriptions = {
    terrain: 'View the landscape, waterways and settlements without a statistical overlay.',
    population: 'Estimated number of people living in the country at midyear.',
    renewables:
      'Share of domestic electricity generated from renewable sources, including hydropower.',
    gdp_growth: 'How much the economy grew or shrank in a year, adjusted for inflation.',
    gdp_pc:
      'The value of goods and services produced in a year, divided by the population. Shown in current US dollars.',
    research: 'The share of gross domestic product (GDP) spent on research and development (R&D).',
    life: 'How long a newborn would live, on average, if current mortality rates stayed the same.',
    unemployment: 'Share of the labor force who are out of work, available and looking for a job.',
    prices:
      'Household prices relative to the EU average of 100. A score of 80 means prices are 20% lower.',
  };
  const cityDefinitions = {
    population: 'Reported population of the city or town. Boundaries and reference years vary.',
    young: 'Share of residents younger than 15.',
    older: 'Share of residents aged 65 or older.',
    EC1020I: 'Share of the city’s labor force that is unemployed.',
    TT1057I: 'Private cars registered in the city per 1,000 residents.',
    TT1079V: 'Total length of dedicated cycle paths and bicycle lanes, in kilometers.',
    TT1010V: 'Share of journeys to work made by public transport.',
    TT1007V: 'Share of journeys to work made by bicycle.',
    EC2021V: 'Number of companies recorded in the city.',
  };
  function explainMetric(id, button) {
    const m = M[id],
      raw = localInfo[id];
    let title = m?.uk || label(id),
      meaning = descriptions[id] || m?.note || '';
    if (raw) {
      meaning = raw.level === 4 ? cityDefinitions[raw.key] || m.note : m.note;
      if (raw.key === 'population' && raw.level !== 4)
        meaning =
          'People living in this ' +
          (raw.level === 2 ? 'region' : 'district') +
          '. Counts refer to different years across countries.';
      if (raw.key === 'jobs')
        meaning = 'People employed here, including self-employed workers. Counted by workplace.';
      if (raw.key === 'density') meaning = 'Average number of residents per square kilometer.';
      if (raw.key === 'rgdp')
        meaning =
          'Economic output per resident adjusted for price differences. The EU average is 100%.';
    } else if (id === 'research') title = 'Research and development';
    else if (id === 'unemployment') title = 'Unemployment rate';
    else if (id === 'population' && button.closest('#quick') && scope())
      meaning = 'Show how many people live in each area at the selected map level.';
    else if (seats.includes(id))
      meaning =
        m.note.split('. ')[0] +
        '. Share of seats in each country’s European Parliament delegation.';
    const { context: place, reading } = button.dataset;
    return { title, meaning, place, reading };
  }
  const levelInfo = {
    0: 'Compare national indicators across countries and territories.',
    2: 'Explore regions and oblasts within each country.',
    3: 'Explore smaller areas, including statistical districts and Ukrainian raions.',
    4: 'Compare cities and towns. Dot size shows population and color shows the selected indicator.',
  };
  function describe(el) {
    const d = el.dataset;
    if (d.set) return explainMetric(d.set, el);
    if (el.classList.contains('seal')) return explainMetric(state.l, el);
    if (d.level != null) return { title: scopedLabels[d.level], meaning: levelInfo[d.level] };
    if (d.zoom)
      return { title: +d.zoom > 0 ? 'Zoom in' : 'Zoom out', shortcut: +d.zoom > 0 ? '+' : '−' };
    if (d.inside)
      return {
        title: el.textContent.replace('›', '').trim(),
        meaning: 'Zoom to ' + fullName(d.inside) + ' and see the places within it.',
      };
    if (d.toggle || d.preset) {
      const [title, meaning] = d.toggle ? layerInfo[d.toggle] : presetHelp[d.preset];
      return { title, meaning };
    }
    if (d.detail)
      return {
        title: 'Line detail',
        meaning: {
          main: 'Show only the most prominent mapped lines.',
          auto: 'Reveal additional lines as you zoom closer.',
          all: 'Show every available line at any zoom. Dense areas can be crowded.',
        }[d.detail],
      };
    if (controls[d.op]) {
      const [title, meaning, shortcut] = controls[d.op];
      return { title, meaning, shortcut };
    }
    if (d.op === 'fit')
      return { title: 'Fit Europe', meaning: 'Zoom out while keeping your layers.' };
    if (el.classList.contains('close'))
      return {
        title:
          'Close ' + ({ menu: 'menu', legend: 'legend', card: 'details' }[d.dismiss] || 'window'),
      };
    if (el.matches('#lensList h3'))
      return {
        title: el.textContent,
        meaning: 'Choose an indicator in this group to color the map.',
      };
    const key = el.closest('#searchBox') ? 'searchBox' : el.id;
    const [title, meaning, shortcut] = controls[key] || [];
    return { title, meaning, shortcut };
  }
  const selector =
    '#bar button:not([data-result]),#searchBox [data-icon],#searchBox kbd,#dock button,#levels button,#magnify button,#mini,#compactMini,#lensList .lens,#lensList h3,#legend .seal,.close,[data-inside],[data-toggle],[data-preset],[data-detail],.layerTools button';
  let anchor = null;
  function hide() {
    if (!anchor) return;
    anchor.removeAttribute('aria-describedby');
    anchor.removeAttribute('data-pointed');
    hint.hidden = true;
    anchor = null;
  }
  function show(el) {
    if (el === anchor) return;
    hide();
    if (!el || !el.isConnected || el.disabled || !el.getClientRects().length) return;
    const { title, meaning, reading, place, shortcut } = describe(el);
    if (!title) return;
    clearTip();
    anchor = el;
    const glyph = el.querySelector('svg:not(.scene)');
    const color = el.style.color || 'var(--gold)';
    hint.style.setProperty('--tone', color);
    hint.innerHTML =
      '<div class="hintHead"><strong>' +
      esc(title) +
      '</strong>' +
      (shortcut ? '<kbd>' + esc(shortcut) + '</kbd>' : '') +
      '</div>' +
      (reading ? '<div class="hintFigure">' + esc(reading) + '</div>' : '') +
      (meaning ? '<p>' + esc(meaning) + '</p>' : '') +
      (place ? '<div class="hintScope">' + esc(place) + '</div>' : '');
    if (glyph) hint.firstElementChild.prepend(glyph.cloneNode(true));
    hint.hidden = false;
    el.setAttribute('aria-describedby', 'hint');
    el.setAttribute('data-pointed', '');
    const r = el.getBoundingClientRect(),
      width = hint.offsetWidth,
      height = hint.offsetHeight,
      margin = 7,
      gap = 9;
    const cx = r.left + r.width / 2,
      left = clamp(cx - width / 2, margin, innerWidth - width - margin);
    const below = r.bottom + gap + height <= innerHeight - margin || r.top < height + gap + margin;
    const top = clamp(
      below ? r.bottom + gap : r.top - gap - height,
      margin,
      innerHeight - height - margin,
    );
    hint.classList.toggle('above', !below);
    hint.style.setProperty('--arrow-x', clamp(cx, left + 15, left + width - 15) + 'px');
    hint.style.setProperty('--arrow-y', top + (below ? 0 : height) - 4.5 + 'px');
    hint.style.left = left + 'px';
    hint.style.top = top + 'px';
  }
  const find = (e) => e.target.closest?.(selector);
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'touch' && !e.buttons) show(find(e));
  });
  document.addEventListener('pointerout', (e) => {
    if (anchor && !anchor.contains(e.relatedTarget)) hide();
  });
  document.addEventListener('focusin', (e) => {
    if (e.target.matches(':focus-visible')) show(find(e));
  });
  document.addEventListener('focusout', hide);
  document.addEventListener('pointerdown', hide, true);
  document.addEventListener('click', hide, true);
  document.addEventListener(
    'scroll',
    (e) => {
      if (!anchor || !e.target.contains(anchor)) return;
      const el = anchor;
      hide();
      if (el.matches(':hover,:focus-visible')) show(el);
    },
    true,
  );
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && anchor) {
        hide();
        if (!openMenu && $('modal').hidden) e.stopPropagation();
        return;
      }
      hide();
    },
    true,
  );
  for (const event of ['resize', 'blur', 'hashchange']) window.addEventListener(event, hide);
})();
