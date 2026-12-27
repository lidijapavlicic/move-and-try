(() => {
  'use strict';
  function mount(root, options = {}) {
  if (!root || !root.querySelector('#cal-grid')) return;
  const hr = (options.language || document.documentElement.lang) === 'hr';
  const syncURL = options.syncURL !== false;
  const locale = hr ? 'hr-HR' : 'en-GB';
  const t = hr ? {
    loading: 'Učitavanje kalendara…', error: 'Kalendar se nije učitao. Pokušaj osvježiti stranicu.',
    month: 'Događanja ovog mjeseca', day: 'Događanja na odabrani datum',
    emptyMonth: 'Za ovaj mjesec još nema najavljenih događanja.',
    emptyDay: 'Za ovaj datum nema najavljenih događanja.',
    more: 'Detalji i prijava', allMonth: 'Prikaži cijeli mjesec', event: 'događanja', both: 'MOVE&TRY · NEXT'
  } : {
    loading: 'Loading calendar…', error: 'The calendar could not load. Please refresh the page.',
    month: 'Events this month', day: 'Events on the selected date',
    emptyMonth: 'No events have been announced for this month yet.',
    emptyDay: 'No events have been announced for this date.',
    more: 'Details and registration', allMonth: 'Show the full month', event: 'events', both: 'MOVE&TRY · NEXT'
  };
  const $ = id => root.querySelector('#' + id);
  const el = (tag, cls, content) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content !== undefined) node.textContent = content;
    return node;
  };
  const str = value => typeof value === 'string' ? value : value && typeof value === 'object'
    ? (typeof value[hr ? 'hr' : 'en'] === 'string' ? value[hr ? 'hr' : 'en'] : typeof value.hr === 'string' ? value.hr : '') : '';
  const safeURL = value => {
    if (typeof value !== 'string' || !value.trim()) return null;
    try {
      const url = new URL(value, location.origin);
      return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
    } catch { return null; }
  };
  const date = (y, m, d = 1) => new Date(Date.UTC(y, m, d));
  const key = d => d.toISOString().slice(0, 10);
  const getToday = () => {
    const parts = new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Zagreb', year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(new Date());
    const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
    return date(+p.year, +p.month - 1, +p.day);
  };
  const today = getToday();
  const validDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && key(new Date(s + 'T00:00:00Z')) === s;
  const monthFormat = new Intl.DateTimeFormat(locale, {month:'long',year:'numeric',timeZone:'UTC'});
  const dayFormat = new Intl.DateTimeFormat(locale, {weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
  const allowed = new Set(['all','main','next']);
  const initial = options.audience || (syncURL ? new URL(location.href).searchParams.get('audience') : 'all');
  let audience = allowed.has(initial) ? initial : 'all';
  let cursor = date(today.getUTCFullYear(),today.getUTCMonth());
  let selected = null, events = [], state = 'loading';
  const filters = [...root.querySelectorAll('[data-audience-filter]')];
  const visible = () => events.filter(e => audience === 'all' || e.audience === 'both' || e.audience === audience);
  function renderDetails() {
    const panel = $('cal-events');
    panel.replaceChildren();
    $('cal-details-title').textContent = selected ? dayFormat.format(new Date(selected+'T00:00:00Z')) : monthFormat.format(cursor);
    $('cal-details-label').textContent = selected ? t.day : t.month;
    if (state !== 'ready') {
      panel.append(el('p','cal-empty', state === 'error' ? t.error : t.loading));
      return;
    }
    const items = visible().filter(e => selected ? e.date === selected : e.date.slice(0,7) === key(cursor).slice(0,7));
    if (!items.length) panel.append(el('p','cal-empty',selected ? t.emptyDay : t.emptyMonth));
    items.forEach(e => {
      const card = el('article','cal-event');
      const badge = e.audience === 'both' ? t.both : e.audience === 'next' ? 'NEXT' : 'MOVE&TRY';
      card.append(el('p','cal-eyebrow',badge));
      const imageUrl = safeURL(e.image);
      if (imageUrl) {
        const image = el('img'); image.src = imageUrl; image.alt = ''; image.loading = 'lazy'; card.append(image);
      }
      card.append(el('h3','',str(e.title)));
      const meta = [dayFormat.format(new Date(e.date+'T00:00:00Z')),str(e.time),[str(e.location),str(e.city)].filter(Boolean).join(', '),str(e.organizer),str(e.price)].filter(Boolean);
      card.append(el('p','cal-meta',meta.join('\n')));
      if (str(e.description)) card.append(el('p','cal-desc',str(e.description)));
      const url = safeURL(e.url);
      if (url) { const a = el('a','cal-action',t.more); a.href = url; card.append(a); }
      panel.append(card);
    });
    if (selected) {
      const reset = el('button','cal-reset',t.allMonth); reset.type = 'button';
      reset.addEventListener('click',() => { selected = null; render(); }); panel.append(reset);
    }
  }
  function render() {
    if (!root.isConnected) return;
    root.dataset.audience = audience;
    if (syncURL) {
      const langLink = root.querySelector('.cal-language');
      if (langLink) {
        const langURL = new URL(langLink.href, location.origin);
        if (audience === 'all') langURL.searchParams.delete('audience'); else langURL.searchParams.set('audience',audience);
        langLink.href = langURL.href;
      }
    }
    filters.forEach(btn => btn.setAttribute('aria-pressed',String(btn.dataset.audienceFilter === audience)));
    $('cal-month-title').textContent = monthFormat.format(cursor);
    const grid = $('cal-grid');
    grid.replaceChildren();
    const offset = (cursor.getUTCDay()+6)%7;
    const days = date(cursor.getUTCFullYear(),cursor.getUTCMonth()+1,0).getUTCDate();
    const total = Math.ceil((offset+days)/7)*7;
    const currentEvents = visible();
    for(let i=0;i<total;i++) {
      const d = date(cursor.getUTCFullYear(),cursor.getUTCMonth(),i-offset+1);
      const k = key(d);
      const matching = currentEvents.filter(e => e.date === k);
      const btn = el('button','cal-day' + (d.getUTCMonth() !== cursor.getUTCMonth() ? ' cal-day--other' : '') + (k === key(today) ? ' cal-day--today' : ''));
      btn.type = 'button'; btn.dataset.date = k;
      btn.setAttribute('aria-label',dayFormat.format(d)+(matching.length ? ', '+matching.length+' '+t.event : ''));
      btn.setAttribute('aria-pressed',String(k === selected));
      if(k === key(today)) btn.setAttribute('aria-current','date');
      btn.append(el('span','cal-num',d.getUTCDate()));
      if (matching.length) {
        const marks = el('span','cal-marks'); marks.setAttribute('aria-hidden','true');
        matching.slice(0,2).forEach(e => marks.append(el('span','cal-mark' + (e.audience === 'next' ? ' cal-mark--next' : e.audience === 'both' ? ' cal-mark--both' : ''),str(e.title))));
        if(matching.length > 2) marks.append(el('span','cal-mark cal-mark--more','+'+(matching.length-2)));
        btn.append(marks);
      }
      btn.addEventListener('click',event => {
        cursor = date(d.getUTCFullYear(),d.getUTCMonth()); selected = k; render();
        const active = grid.querySelector('[data-date="'+k+'"]'); if(active) active.focus({preventScroll:true});
        if (matching.length && event && event.detail > 0 && window.matchMedia && window.matchMedia('(max-width: 820px)').matches) {
          const detail = $('cal-details-title');
          detail.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
        }
      });
      grid.append(btn);
    }
    renderDetails();
  }
  function move(delta) { cursor = date(cursor.getUTCFullYear(),cursor.getUTCMonth()+delta); selected = null; render(); }
  $('cal-prev').addEventListener('click',() => move(-1));
  $('cal-next').addEventListener('click',() => move(1));
  $('cal-today').addEventListener('click',() => { cursor = date(today.getUTCFullYear(),today.getUTCMonth()); selected = key(today); render(); });
  filters.forEach(btn => btn.addEventListener('click',() => {
    audience = btn.dataset.audienceFilter;
    if (syncURL) {
      const url = new URL(location.href);
      if (audience === 'all') url.searchParams.delete('audience'); else url.searchParams.set('audience',audience);
      history.replaceState(null,'',url);
    }
    render();
  }));
  render();
  fetch('/data/calendar.json',{cache:'no-cache'}).then(r => {
    if (!r.ok) throw new Error('Calendar unavailable');
    return r.json();
  }).then(data => {
    if (data.version !== 1 || !Array.isArray(data.events)) throw new Error('Invalid calendar');
    const seen = new Set();
    events = data.events.filter(e => {
      if (!e || e.published !== true || typeof e.id !== 'string' || !e.id || seen.has(e.id) || !validDate(e.date) || !['main','next','both'].includes(e.audience) || !str(e.title).trim()) return false;
      seen.add(e.id); return true;
    }).sort((a,b) => a.date.localeCompare(b.date) || str(a.time).localeCompare(str(b.time)));
    state = 'ready'; render();
  }).catch(() => { state = 'error'; render(); });
  }
  window.MoveTryCalendar = { mount };
  if (document.getElementById('cal-grid')) mount(document.body);
})();
