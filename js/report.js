'use strict'
const Report = (() => {
  const periods = { 1: 'День', 7: '7 дн.', 30: '30 дн.', m: 'Месяц', all: 'Всё' }
  function range(h) {
    h.tab ??= '7'
    const t = today()
    let start =
      h.tab === 'all'
        ? db.items.reduce((s, x) => (x.date < s ? x.date : s), db.created)
        : h.tab === 'm'
          ? t.slice(0, 7) + '-01'
          : shift(t, 1 - Number(h.tab))
    if (h.tab === 'all') for (const m of Object.values(db.marks)) if (m.date < start) start = m.date
    return { start: start < t ? start : t, t, nav: tabs(periods, 'tab', h.tab) }
  }
  const pct = (hits, total) => (total ? Math.round((hits * 100) / total) : 0)
  function summary(tasks, hits, habits, doneHabits, active) {
    const n = hits + doneHabits,
      total = tasks + habits,
      p = pct(n, total)
    const link = (kind, label, k, count) =>
      act(
        `<span>${label}</span><b>${k} / ${count}  ›</b>`,
        'report:' + kind,
        'reportLink',
        count ? '' : 'disabled',
      )
    return `<div class="reportTop"><div><div class="statRing" style="background:conic-gradient(#37698a ${p}%,#c8d1d9 0)"><b>${p}%</b></div><small>${n} из ${total}</small></div>
    <div>${link('habit', 'Привычки', doneHabits, habits)}${link('task', 'Задачи', hits, tasks)}</div></div>${split('Активных дней', active)}`
  }
  const fmt = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 3 })
  function amount(q, value = q.total) {
    if (q.unit === 'minutes' && value >= 60) {
      const min = value % 60
      return fmt.format(Math.floor(value / 60)) + ' ч' + (min ? ' ' + fmt.format(min) + ' мин' : '')
    }
    return (
      fmt.format(value) +
      ' ' +
      (q.unit === 'steps'
        ? progressUnit({ unit: 'steps', goal: value })
        : q.unit === 'minutes'
          ? 'мин'
          : esc(q.custom || 'шт.'))
    )
  }
  // Fold the actual marks, including partial results. Never reprice past work.
  function read(x, days, detail = false) {
    const r = { hits: 0, count: 0, cash: 0, partial: 0, groups: new Map(), history: [] }
    for (const d of days) {
      const m = mark(x, d)
      if (!m && !scheduled(x, d)) continue
      r.count++
      if (m?.done) {
        r.hits++
        r.cash += m.amount
      } else if (m) r.partial++
      const unit = m?.unit ?? x.unit,
        custom = ['custom', 'number'].includes(unit) ? (m?.custom ?? x.custom) : ''
      let value = ''
      if (m && x.kind === 'habit' && unit !== 'check') {
        const key = unit + ':' + custom
        if (!r.groups.has(key)) r.groups.set(key, { unit, custom, total: 0, n: 0 })
        const q = r.groups.get(key)
        q.total += m.value
        q.n++
        if (detail) value = amount(q, m.value)
      }
      if (detail) r.history.push({ d, m, value })
    }
    return r
  }
  function list(h, start, t) {
    const byItem = new Map()
    for (const [d, list] of planRange(start, t, h.kind)) for (const x of list) {
      if (!byItem.has(x)) byItem.set(x, [])
      byItem.get(x).push(d)
    }
    return archiveRows(db.items.filter(x => byItem.has(x)), x => {
      const r = read(x, byItem.get(x))
      const q = [...r.groups.values()]
      const sub = [q.length === 1 ? amount(q[0]) : q.length ? 'Разные единицы' : '', money(r.cash)]
        .filter(Boolean)
        .join(' · ')
      return act(
        `<span class="content">${HabitIcons.image(x)}<b>${esc(x.name)}</b><small>${sub}</small></span><b>${r.hits}/${r.count} ›</b>`,
        'recordInfo:' + x.id,
        'row reportRow',
      )
    }) || emptyMsg('За этот период записей нет.')
  }
  function detail(h, x, start, t) {
    const r = read(x, dates(start, t), true)
    let html = `<div class="pad"><b class="habitHeading">${HabitIcons.image(x)}${esc(x.name)}</b>`
    if (!r.count) return html + emptyMsg('За этот период записей нет.') + '</div>'
    html +=
      split('Выполнено', r.hits + ' из ' + r.count + ' · ' + pct(r.hits, r.count) + '%') +
      split('Начислено', money(r.cash))
    if (r.partial) html += split('Частично', r.partial)
    for (const q of r.groups.values()) {
      html += `<div class="reportVolume">${split('Всего', amount(q))}${split('В день с записью', amount(q, q.total / q.n))}</div>`
    }
    if (r.groups.size)
      html += '<small>Объём включает частичные записи. Оплата только за выполненные дни.</small>'
    if (x.kind === 'habit') {
      const s = streak(x)
      html += title('Серии за всё время') + split('Текущая', s.current) + split('Лучшая', s.best)
    }
    const rows = r.history.reverse(),
      limit = 7,
      offset = Math.min(h.offset || 0, Math.floor((rows.length - 1) / limit) * limit)
    html +=
      title('По дням') +
      '<div>' +
      rows
        .slice(offset, offset + limit)
        .map(({ d, m, value }) =>
          split(
            short(d) + (start.slice(0, 4) !== t.slice(0, 4) ? ' ' + d.slice(0, 4) : ''),
            [value, m?.done ? '✓ ' + money(m.amount) : m ? 'Частично' : d === t ? 'В плане' : '—']
              .filter(Boolean)
              .join(' · '),
          ),
        )
        .join('') +
      '</div>'
    if (rows.length > limit)
      html += `<div class="flex">${act('‹ Раньше', 'reportPage:' + (offset + limit), 'btn', offset + limit >= rows.length ? 'disabled' : '')}${act('Позже ›', 'reportPage:' + (offset - limit), 'btn', offset ? '' : 'disabled')}</div>`
    return html + '</div>'
  }
  function view(h) {
    const { nav, start, t } = range(h)
    if (h.lastPeriod !== h.tab) {
      h.offset = 0
      h.lastPeriod = h.tab
    }
    const x = byId(db.items, h.item)
    layout(
      x ? 'Результаты' : h.kind === 'habit' ? 'По привычкам' : 'По задачам',
      nav + title(start + ' — ' + t) + (x ? detail(h, x, start, t) : list(h, start, t)),
      'Период',
      'tab:' + Object.keys(periods)[(Object.keys(periods).indexOf(h.tab) + 1) % Object.keys(periods).length],
    )
  }
  function handle(a, b) {
    const h = here()
    if (a === 'report') go('breakdown', { kind: b, tab: h.tab })
    else if (a === 'recordInfo') go('breakdown', { kind: h.kind, item: b, tab: h.tab })
    else if (a === 'reportPage') {
      h.offset = Number(b)
      refresh()
    } else return false
    return true
  }
  return { view, handle, range, summary }
})()
