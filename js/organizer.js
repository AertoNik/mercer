'use strict'
const week = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const allDays = [0, 1, 2, 3, 4, 5, 6]
const repeats = {
  none: 'Без повторения',
  daily: 'Каждый день',
  work: 'По будням',
  custom: 'Выбрать дни',
  week: 'Каждую неделю',
  month: 'Каждый месяц',
}
const units = {
  check: 'Отметка',
  number: 'Количество',
  minutes: 'Минуты',
  steps: 'Шаги',
  custom: 'Своё значение',
}
const moods = ['Спокойное', 'Отличное', 'Хорошее', 'Усталость', 'Грусть', 'Тревога', 'Вдохновение', 'Раздражение']
// Stored by index. Keep the order stable for exports and previously saved notes.
const noteIcons = ['Стикер', 'Скрепка', 'Кнопка', 'Конверт', 'Перо', 'Список', 'Папка', 'Идея']
// Apply the same date limits during editing and when validating a backup.
const validDay = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) &&
  d >= '1900' && d < '2200' && day(date(d)) === d
const byId = (list, id) => list.find((x) => x.id === id)
const textValue = (f, k) => String(f.get(k) ?? '').trim()
function required(f, k = 'name') {
  let s = textValue(f, k)
  if (!s) throw Error('Введите название')
  return s
}
function daysField(days) {
  return (
    '<div class="days">' +
    week
      .map(
        (name, i) =>
          `<label><input type="checkbox" name="days" value="${i}" ${days.includes(i) ? 'checked' : ''}><span>${name}</span></label>`,
      )
      .join('') +
    '</div>'
  )
}
const stepForms = new Intl.PluralRules('ru')
function progressUnit(x) {
  if (x.custom) return x.custom
  if (x.unit === 'minutes') return 'мин'
  if (x.unit === 'steps')
    return { one: 'шаг', few: 'шага', many: 'шагов', other: 'шага' }[stepForms.select(x.goal)]
  return x.unit === 'number' ? 'шт.' : units[x.unit]
}
function row(x, d, pay) {
  const m = mark(x, d),
    yes = m?.done,
    habit = x.kind === 'habit'
  let sub = [
    short(d),
    x.time,
    x.priority === 'high' ? 'Важно' : '',
    x.repeat && x.repeat !== 'none' ? repeats[x.repeat] : '',
  ].filter(Boolean)
  if (habit) {
    if (x.unit !== 'check') sub.push((m?.value || 0) + ' / ' + x.goal + ' ' + progressUnit(x))
    const series = pay.series ??= new Map()
    if (!series.has(x)) series.set(x, streak(x).current)
    sub.push('Серия ' + series.get(x))
  }
  if (!yes && x.price) sub.push('+' + money(payCents(x.price, pay.forDate(x, d))))
  if (yes) sub.push(money(m.amount))
  const icon = HabitIcons.image(x)
  return `<div class="row">${act('<i>' + (yes ? '✓' : '') + '</i>', 'tick:' + x.id + ':' + d, 'tick ' + (yes ? 'yes' : ''), 'aria-label="' + (yes ? 'Отменить' : 'Выполнить') + ' ' + esc(x.name) + '" ' + (d > today() ? 'disabled' : '') + ' aria-pressed="' + !!yes + '"')}${act(`${icon}<b class="${yes ? 'strike' : ''}">${esc(m?.name || x.name)}</b><small>${esc(sub.join(' · '))}</small>`, (habit ? 'track:' : 'edit:') + x.id + ':' + d, 'content')}</div>`
}
function listView(h) {
  const pay = payroll()
  const habit = h.id === 'habit',
    kind = h.id,
    t = today()
  h.tab ??= 'now'
  const tabsMap = habit
    ? { now: 'Сегодня', all: 'Все', past: 'История' }
    : { now: 'Сегодня', next: 'Впереди', past: 'Готово' }
  let body = tabs(tabsMap, 'tab', h.tab),
    rows = []
  if (h.tab === 'past') {
    const items = new Map(db.items.filter(x => x.kind === kind).map(x => [x.id, x]))
    const history = Object.values(db.marks)
      .filter((m) => m.done && items.has(m.id))
      .sort((a, b) => b.date.localeCompare(a.date))
    rows.push(archiveRows(history, m => row(items.get(m.id), m.date, pay)))
  } else if (h.tab === 'next') {
    let end = shift(t, 30)
    for (const [d, list] of planRange(shift(t, 1), end, 'task')) for (const x of list) rows.push(row(x, d, pay))
    for (let x of db.items
      .filter((x) => !x.removed && x.kind === 'task' && x.date > end)
      .sort((a, b) => a.date.localeCompare(b.date)))
      rows.push(row(x, x.date, pay))
    body += title('Ближайшие 30 дней и более поздние задачи')
  } else if (h.tab === 'all') {
    rows = db.items
      .filter((x) => x.kind === kind && !x.removed)
      .map((x) =>
        scheduled(x, t) || mark(x, t)
          ? row(x, t, pay)
          : `<div class="row">${act(HabitIcons.image(x) + esc(x.name) + '<small>' + (x.rules.at(-1).paused ? 'Пауза' : 'Выходной') + '</small>', 'track:' + x.id + ':' + t, 'content')}</div>`,
      )
  } else {
    let xs = todayPlan(t, kind).sort(
      (a, b) =>
        Number(done(a, t)) - Number(done(b, t)) ||
        Number(b.priority === 'high') - Number(a.priority === 'high') ||
        (a.time || '').localeCompare(b.time || ''),
    )
    rows = xs.map((x) => row(x, t, pay))
    if (!habit) {
      const overdue = db.items.filter(
        (x) => x.kind === 'task' && !x.removed && x.date < t && x.repeat === 'none' && !done(x, x.date),
      )
      if (overdue.length) rows.push(title('Просроченные'), ...overdue.map((x) => row(x, x.date, pay)))
    }
  }
  let add = habit ? 'Новая привычка' : 'Новая задача'
  layout(
    habit ? 'Привычки' : 'Задачи',
    body +
      `<div class="pad">${act('＋ ' + add, 'new:' + kind, 'btn primary')}</div>` +
      (rows.join('') ||
        emptyMsg(
          h.tab === 'past'
            ? 'Здесь появятся выполненные записи.'
            : habit
              ? 'Нет привычек на этот день'
              : 'Список пуст',
        )),
    'Добавить',
    'new:' + kind,
    short(t),
  )
}
function payPreview(base, rate) {
  return 'Ставка ' + rateLabel(rate) + ' · за новое выполнение ' + money(payCents(base, rate))
}
function updatePayPreview(el) {
  const label = page.querySelector('[data-pay]')
  if (label)
    label.textContent = el.value && el.validity.valid ? payPreview(cents(el.value), +label.dataset.pay) : ''
}
function payFields(x, rate) {
  const [volume, effort, importance] = x.payPlan || [x.id ? 'keep' : 2, 1, 1]
  const opts = (list, size = false) => new Map(list.map(([name, value], i) => [
    String(i), name + ' · ' + (size ? money(value) : '×' + String(value / 100).replace('.', ',')),
  ]))
  const sizes = opts(PayScale.sizes, true)
  if (volume === 'keep') sizes.set('keep', 'Оставить прежнюю · ' + money(x.price))
  return `<section class="payScale">
    <div class="payHead"><b>MERCER</b> PAYROLL <span>Ставка ${rateLabel(rate)}</span></div>
    ${select('Объём', 'volumeBand', sizes, volume)}
    <div class="payPair">${select('Сложность', 'effort', opts(PayScale.effort), effort)}
    ${select('Важность', 'importance', opts(PayScale.importance), importance)}</div>
    <div class="payQuote" data-pay="${rate}" aria-live="polite"></div>
    <small class="payHint"></small></section>`
}
function payPlanFrom(f) {
  const keys = ['volumeBand', 'effort', 'importance']
  if (keys.some(k => !f.has(k) || f.get(k) === '')) throw Error('Укажите параметры оплаты')
  return keys.map(k => Number(f.get(k)))
}
function quotePay(form) {
  const panel = form.querySelector('.payScale')
  if (!panel) return
  const label = panel.querySelector('[data-pay]')
  const keep = form.elements.volumeBand.value === 'keep'
  panel.querySelector('.payPair').hidden = keep
  const base = keep ? byId(db.items, here().item).price : PayScale.base(payPlanFrom(new FormData(form)))
  label.innerHTML = '<span>База ' + money(base) + '</span><strong>К выплате ' + money(payCents(base, +label.dataset.pay)) + '</strong>'
  panel.querySelector('.payHint').textContent = keep
    ? 'Чтобы перейти на расчёт, выберите объём работы.'
    : form.elements.unit
      ? 'Оцените усилия за день. Минуты — ориентир, цель учитывается отдельно.'
      : 'Оцените всю задачу целиком. Время указано для ориентира.'
}
function editView(h) {
  const { rate } = payroll()
  const x = byId(db.items, h.item) || {
    kind: h.kind,
    name: '',
    date: h.day || today(),
    days: allDays,
    price: 10000,
    color: '#346d89',
    goal: 1,
  }
  const habit = h.kind === 'habit',
    locked = h.item && Object.values(db.marks).some((m) => m.id === h.item)
  const dayPicker = daysField(x.days)
  let common =
    input('Название', 'name', x.name, 'text', 'required maxlength="180" autocomplete="off"') +
    fieldDate('date', x.date, habit ? 'Дата начала' : 'Дата', locked ? 'readonly' : '') +
    (db.settings.payMode !== 'manual' ? payFields(x, rate) : input(
      'Базовая награда · виртуальные $',
      'price',
      x.price / 100,
      'number',
      'required step="0.01" min="0" max="10000000" inputmode="decimal"',
    ) +
    `<small data-pay="${rate}">${payPreview(x.price, rate)}</small><div class="strip">${[25, 50, 100, 150, 250, 500].map((n) => act('$' + n, 'price:' + n, '', 'title="' + { 25: 'Минимальная', 50: 'Простая', 100: 'Обычная', 150: 'Средняя', 250: 'Сложная', 500: 'Очень сложная' }[n] + '"')).join('')}</div>`)
  if (locked)
    common += `<small>Прошлые выплаты сохраняются. При повторной отметке за тот же день действует прежняя ставка.${habit ? '' : ' Для переноса задачи отмените выполнение.'}</small>`
  const category =
    select('Категория', 'category', { ...db.categories, add: '＋ Новая категория' }, x.category ?? 4) +
    '<div hidden>' +
    input('Название категории', 'newCategory', '', 'text', 'maxlength="42"') +
    '</div>'
  let extra = habit
    ? dayPicker +
      select('Режим', 'unit', units, x.unit) +
      input('Цель', 'goal', x.goal, 'number', 'step="any" min="0.001" max="100000000" required') +
      `<details><summary>Категория, описание и единица</summary>${area('Описание', 'description', x.description)}${input('Своя единица', 'custom', x.custom)}${category}</details>`
    : `<details ${x.repeat && x.repeat !== 'none' ? 'open' : ''}><summary>Описание, время и повтор</summary>${area('Описание', 'description', x.description)}${input('Время', 'time', x.time, 'time')}${category}${select('Приоритет в списке', 'priority', { normal: 'Обычный', high: 'Высокий', low: 'Низкий' }, x.priority)}${select('Повторение', 'repeat', repeats, x.repeat)}<div id="customDays" ${x.repeat === 'custom' ? '' : 'hidden'}>${dayPicker}</div></details>`
  extra += HabitIcons.picker(x)
  if (h.day && x.kind === 'task' && x.repeat !== 'none' && !mark(x, h.day) && scheduled(x, h.day)) {
    extra += `<details><summary>Перенести только ${short(h.day)}</summary>${fieldDate('moveTo', shift(h.day, 1), 'Новая дата')}${act('Перенести без изменения серии', 'reschedule')}</details>`
  }
  let remove = h.item
    ? act('Удалить' + (x.repeat && x.repeat !== 'none' ? ' серию' : ''), 'remove:' + x.id, 'btn danger')
    : ''
  layout(
    h.item ? 'Изменить' : habit ? 'Новая привычка' : 'Новая задача',
    `<form class="itemForm">${common}${extra}<button class="btn primary">Сохранить</button>${remove}</form>`,
    'Сохранить',
    'submit',
  )
  quotePay(page.querySelector('form'))
  if (!h.item && !matchMedia('(pointer: coarse)').matches)
    page.querySelector('input').focus({ preventScroll: true })
}
function month(d, activity) {
  let first = d.slice(0, 7) + '-01',
    n = new Date(date(d).getFullYear(), date(d).getMonth() + 1, 0).getDate()
  let out = `<div class="strip">${act('◀', 'month:-1', '', 'aria-label="Предыдущий месяц"')}<b>${date(d).toLocaleDateString('ru', { month: 'long', year: 'numeric' })}</b>${act('▶', 'month:1', '', 'aria-label="Следующий месяц"')}</div>`
  out +=
    '<div class="month">' +
    week.map((w) => '<small>' + w + '</small>').join('') +
    '<i></i>'.repeat(weekday(first))
  for (let i = 1; i <= n; i++) {
    let v = d.slice(0, 8) + pad(i),
      state = activity(v)
    out += act(
      i + (state ? '<i class="dot ' + state + '"></i>' : ''),
      'day:' + v,
      (v === d ? 'on ' : '') + (v === today() ? 'now' : ''),
      'aria-label="' + v + '"',
    )
  }
  return out + '</div>'
}
function calendar(h) {
  const pay = payroll()
  const d = (h.day ??= today())
  const first = d.slice(0, 7) + '-01'
  const last = date(first)
  last.setMonth(last.getMonth() + 1, 0)
  const monthPlan = planRange(first, day(last))
  const xs = monthPlan.get(d)
  let out = month(d, (v) => {
    const a = monthPlan.get(v)
    return a.length
      ? a.every((x) => done(x, v))
        ? 'hit'
        : a.some((x) => done(x, v))
          ? 'partial'
          : 'plan'
      : ''
  })
  out += `<div class="pad"><div class="calendarJump">${fieldDate('jump', d, '', 'aria-label="Перейти к дате"')}${act('Сегодня', 'day:' + today())}</div>${split('Заработок за день', money(income(d, d)))}${Market.calendar(d)}</div>`
  for (let kind of ['task', 'habit']) {
    let items = xs.filter((x) => x.kind === kind)
    out +=
      title((kind === 'task' ? 'Задачи' : 'Привычки') + ' · ' + items.length) +
      items.map((x) => row(x, d, pay)).join('')
  }
  out += `<div class="pad">${act('＋ Задача на ' + short(d), 'new:task:' + d, 'btn primary')}</div>`
  layout('Календарь', out, 'Добавить', 'new:task:' + d)
}
function track(h) {
  const pay = payroll()
  const x = byId(db.items, h.item),
    d = h.day,
    st = streak(x),
    m = mark(x, d),
    paused = x.rules.at(-1).paused
  let out = `<div class="pad"><b class="habitHeading">${HabitIcons.image(x)}${esc(x.name)}</b>${x.description ? `<div class="habitMemo">${esc(x.description)}</div>` : ''}<small>Серия · ${st.current} &nbsp; Рекорд · ${st.best} &nbsp; Выполнено · ${Math.round((st.hits * 100) / (st.total || 1))}%</small></div>`
  out += month(d, (v) => (done(x, v) ? 'hit' : mark(x, v) ? 'partial' : scheduled(x, v) ? 'plan' : ''))
  if ((scheduled(x, d) || m) && d <= today()) {
    out +=
      x.unit === 'check'
        ? row(x, d, pay)
        : `<form><small>${m?.done ? 'Начислено ' + money(m.amount) : 'За выполнение +' + money(payCents(x.price, pay.forDate(x, d)))}</small>${input(short(d) + ' · ' + esc(x.custom || units[x.unit]) + ' / ' + x.goal, 'value', m?.value || 0, 'number', 'min="0" max="1000000000" step="any" required')}<button class="btn primary">Записать</button></form>`
  } else out += emptyMsg(scheduled(x, d) ? 'Запланировано' : 'Нет плана на этот день')
  out += `<div class="pad"><div class="flex">${act('Изменить', 'edit:' + x.id)}${act(paused ? 'Возобновить' : 'Пауза', 'pause:' + x.id)}</div><small>Синим отмечен план, зелёным выполнение, жёлтым частичный результат.</small></div>`
  layout('История привычки', out, 'Сегодня', 'day:' + today())
}
function entries(h) {
  let diary = h.id === 'diary'
  let buttons = diary
    ? act('＋ Запись', 'write:diary', 'btn primary')
    : act('＋ Заметка', 'write:note', 'btn primary') + act('＋ Список', 'write:list')
  layout(
    diary ? 'Дневник' : 'Заметки',
    `<div class="pad">${input('Поиск', 'search', h.query || '', 'search')}<div class="flex">${buttons}</div></div><div id="results">${matchingEntries(h)}</div>`,
    'Создать',
    diary ? 'write:diary' : 'write:note',
  )
}
function matchingEntries(h) {
  const diary = h.id === 'diary', query = (h.query || '').toLowerCase()
  const items = (diary ? db.diary : db.notes).filter(x => !query || [
    x.title, x.body, x.date, x.mood, x.good, x.improve, x.tomorrow, ...x.list.map(l => l.text),
  ].join(' ').toLowerCase().includes(query))
  items.sort((a, b) => diary ? b.date.localeCompare(a.date) : b.pin - a.pin || b.updated - a.updated)
  return archiveRows(items, x => {
    const name = x.title || x.body.slice(0, 40) || (x.type === 'list' ? 'Список' : 'Без заголовка')
    const detail = diary ? x.date + ' · ' + x.mood : x.type === 'list'
      ? x.list.filter(r => r.checked).length + ' / ' + x.list.length : x.body.slice(0, 90) || short(x.date)
    const icon = EntryArt.icon(diary, entryIndex(x, x.type))
    const caption = `<span><b class="ellipsis">${x.pin ? '◆ ' : ''}${esc(name)}</b><small class="ellipsis">${esc(detail)}</small></span>`
    return `<div class="row" data-entry="${esc(x.id)}">${act(icon + caption, 'write:' + x.type + ':' + x.id, 'content entryRow')}</div>`
  }) || '<div class="empty" id="none">Нет записей</div>'
}
function filterEntries(q) {
  const h = here()
  h.query = q
  h.archive = 0
  $('#results').innerHTML = matchingEntries(h)
}
function listLine(v = { text: '', checked: false }) {
  return `<div class="row"><input type="checkbox" aria-label="Куплено" ${v.checked ? 'checked' : ''}><input type="text" value="${esc(v.text)}" aria-label="Пункт списка">${act('×', 'cut', '', 'aria-label="Удалить пункт"')}</div>`
}
function entryIndex(x, type) {
  if (type === 'diary') return Math.max(0, moods.indexOf(x.mood))
  return x.noteIcon ?? (type === 'list' ? 5 : 0)
}
function entryChoice(type, index) {
  const diary = type === 'diary', labels = diary ? moods : noteIcons
  const label = diary ? 'Настроение' : 'Значок'
  const tile = i => EntryArt.icon(diary, i) + labels[i]
  return `<input type="hidden" name="${diary ? 'mood' : 'noteIcon'}" value="${index}">
    <details class="entryChoice"><summary>${label}<span>${tile(index)}</span></summary>
    <div role="group" aria-label="${label}">${labels.map((_, i) =>
      `<button type="button" data-entry-choice="${i}" aria-pressed="${i === index}">${tile(i)}</button>`
    ).join('')}</div></details>`
}
function chooseEntryIcon(e) {
  const button = e.target.closest('[data-entry-choice]')
  if (!button) return
  const picker = e.currentTarget, summary = picker.querySelector('summary')
  const field = button.form.elements[here().type === 'diary' ? 'mood' : 'noteIcon']
  if (field.value !== button.dataset.entryChoice) {
    picker.querySelector('[aria-pressed=true]').setAttribute('aria-pressed', 'false')
    button.setAttribute('aria-pressed', 'true')
    summary.querySelector('span').replaceChildren(...Array.from(button.childNodes, n => n.cloneNode(true)))
    field.value = button.dataset.entryChoice
    field.dispatchEvent(new Event('input', { bubbles: true }))
  }
  picker.open = false
  summary.focus({ preventScroll: true })
  summary.scrollIntoView({ block: 'nearest' })
}
function writeView(h) {
  let diary = h.type === 'diary',
    list = h.type === 'list',
    x = byId(diary ? db.diary : db.notes, h.item) || { date: today(), list: [] }
  let out =
    input('Заголовок', 'title', x.title) +
    (diary ? fieldDate('date', x.date) : '') +
    entryChoice(h.type, entryIndex(x, h.type))
  if (list)
    out +=
      '<div id="lines">' +
      (x.list.length ? x.list.map(listLine).join('') : listLine()) +
      '</div>' +
      act('＋ Пункт', 'line')
  else out += area('Текст', 'body', x.body, 'big')
  if (diary)
    out += `<details><summary>Итоги и планы</summary>${area('Что получилось', 'good', x.good)}${area('Что улучшить', 'improve', x.improve)}${area('Планы на завтра', 'tomorrow', x.tomorrow)}</details>`
  else out += check('Закрепить', 'pin', x.pin)
  layout(
    diary ? 'Запись' : list ? 'Список' : 'Заметка',
    `<form class="editor">${out}<div class="flex">${act('Копировать', 'copy')}${act('Удалить', 'deleteText', 'btn danger')}</div></form>`,
    'Готово',
    'finish',
    'Автосохранение',
  )
  page.querySelector('.entryChoice').onclick = chooseEntryIcon
  if (diary) {
    h.entryDay = x.date
    page.querySelector('[name=date]').onchange = e => {
      if (!validDay(e.target.value)) {
        e.target.value = h.entryDay
        toast('Проверьте дату. Сохранена прежняя дата.')
      }
    }
  }
}
function saveText(form) {
  const h = here(),
    f = new FormData(form),
    diary = h.type === 'diary'
  // Date pickers may emit an empty or partial date while a segment is being typed.
  if (diary && validDay(f.get('date'))) h.entryDay = f.get('date')
  let v = {
    id: h.item,
    type: h.type,
    title: f.get('title'),
    date: diary ? h.entryDay : today(),
    body: f.get('body') || '',
    pin: f.has('pin'),
    updated: Date.now(),
    list: [],
  }
  if (diary)
    Object.assign(v, {
      mood: moods[+f.get('mood')],
      good: f.get('good'),
      improve: f.get('improve'),
      tomorrow: f.get('tomorrow'),
    })
  else v.noteIcon = +f.get('noteIcon')
  for (let el of form.querySelectorAll('#lines .row'))
    v.list.push({ checked: el.children[0].checked, text: el.children[1].value })
  if (!v.id) {
    h.item = v.id = uid()
  }
  // Only supersede a draft whose transaction has not started. A running write
  // remains protected by Store; navigation waits for the last queued draft.
  const queued = h.draft
  h.draft = v
  if (queued) return
  const key = diary ? 'diary' : 'notes'
  autosaving = Store.save(() => {
    const draft = h.draft
    delete h.draft
    h.failed = false
    const arr = db[key], index = arr.findIndex(x => x.id === draft.id)
    if (index < 0) arr.push(draft)
    else arr[index] = { ...arr[index], ...draft }
  }, 'active', data => ({ ...data, [key]: data[key].slice() })).catch((e) => {
    h.failed = true
    fail(e)
  })
}
function organizerView(h) {
  switch (h.id) {
    case 'task':
    case 'habit':
      listView(h)
      break
    case 'edit':
      editView(h)
      break
    case 'calendar':
      calendar(h)
      break
    case 'track':
      track(h)
      break
    case 'diary':
    case 'note':
      entries(h)
      break
    case 'write':
      writeView(h)
      break
    default:
      return false
  }
  return true
}
function setRule(x, paused) {
  let from = today()
  x.rules = x.rules.filter((r) => r.from < from)
  x.rules.push({ from, paused, days: [...x.days] })
}
async function toggle(x, d, value) {
  let prev = mark(x, d),
    yes = value >= x.goal
  let notice = await Store.saveMark(x, d, value)
  Sound.play(yes ? x.kind : 'back')
  if (yes && !prev?.done) {
    setTimeout(() => Sound.play(notice ? 'promotion' : 'credit'), 145)
    const earned = mark(x, d).amount
    if (notice) smsNotice('MERCER HR', notice)
    else
      smsNotice(
        'MERCER Bank',
        'Зачислено +' + money(earned) + '. ' + x.name.slice(0, 45) + '\nБаланс ' + money(totals().balance),
      )
  } else if (prev?.done && !yes)
    smsNotice(
      'MERCER Bank',
      'Отмена начисления ' + money(prev.amount) + '.\nБаланс ' + money(totals().balance),
    )
  if (notice && !db.settings.reduce)
    $('#toast').animate?.(
      [
        { opacity: 0, scale: '.9' },
        { opacity: 1, scale: '1' },
      ],
      400,
    )
  refresh()
}
async function organizerAction(a, b, c) {
  let h = here(),
    x = byId(db.items, b)
  switch (a) {
    case 'tab':
      h.tab = b
      h.archive = 0
      h.scroll = 0
      render()
      break
    case 'new':
      go('edit', { kind: b, day: c })
      break
    case 'edit':
      go('edit', { kind: x.kind, item: b, day: c })
      break
    case 'reschedule': {
      const target = page.querySelector('[name=moveTo]'),
        item = byId(db.items, h.item)
      if (!target.reportValidity()) break
      if (target.value === h.day) throw Error('Выберите другой день.')
      await Store.save(() => {
        if (!scheduled(item, h.day) || mark(item, h.day)) throw Error('Выполненную задачу нельзя перенести.')
        item.skipped = [...(item.skipped || []), h.day]
        db.items.push({ ...item, id: uid(), date: target.value, repeat: 'none', skipped: [] })
      })
      back()
      toast('Перенесено на ' + short(target.value))
      break
    }
    case 'track':
      go('track', { item: b, day: c })
      break
    case 'price':
      page.querySelector('[name=price]').value = b
      updatePayPreview(page.querySelector('[name=price]'))
      break
    case 'day':
      h.day = b
      refresh()
      break
    case 'month': {
      let t = date(h.day)
      t.setDate(1)
      t.setMonth(t.getMonth() + Number(b))
      if (!validDay(day(t))) return toast('Выберите год от 1900 до 2199')
      h.day = day(t)
      refresh()
      break
    }
    case 'tick':
      await toggle(x, c, done(x, c) ? 0 : x.goal)
      break
    case 'pause':
      await Store.save(() => setRule(x, !x.rules.at(-1).paused))
      refresh()
      break
    case 'remove':
      if (confirm('Удалить запись и будущие повторы? Прошлые выполнения останутся в истории.')) {
        await Store.save(() => {
          x.removed = true
        })
        path.pop()
        if (here().id === 'track') path.pop()
        render()
      }
      break
    case 'write':
      go('write', { type: b, item: c })
      break
    case 'line':
      $('#lines').insertAdjacentHTML('beforeend', listLine())
      $('#lines .row:last-child input[type=text]').focus()
      break
    case 'cut':
      break
    case 'finish':
      saveText(page.querySelector('form'))
      await autosaving
      if (!h.failed) back()
      break
    case 'deleteText':
      if (confirm('Удалить запись без возможности отмены?')) {
        let key = h.type === 'diary' ? 'diary' : 'notes'
        await Store.save(() => {
          db[key] = db[key].filter((x) => x.id !== h.item)
        })
        back()
      }
      break
    case 'copy': {
      const form = page.querySelector('form')
      const data = Array.from(form.querySelectorAll('input[type=text],textarea'), (el) => el.value).join('\n')
      await copyString(data)
      break
    }
    default:
      return false
  }
  return true
}
document.addEventListener('click', (e) => {
  if (e.target.dataset?.a === 'cut' && confirm('Удалить пункт?')) {
    e.target.closest('.row').remove()
    saveText(page.querySelector('form'))
  }
})
async function organizerSubmit(form, f) {
  const h = here()
  if (h.id === 'write') {
    if (h.type === 'list') await organizerAction('line')
    else await organizerAction('finish')
    return true
  }
  if (h.id === 'track') {
    await toggle(byId(db.items, h.item), h.day, +f.get('value'))
    return true
  }
  if (h.id !== 'edit') return false
  let kind = h.kind,
    habit = kind === 'habit',
    x = byId(db.items, h.item)
  let days = f.getAll('days').map(Number),
    rep = f.get('repeat') || 'none'
  if ((habit || rep === 'custom') && !days.length) throw Error('Выберите дни недели')
  let d = f.get('date')
  const manual = db.settings.payMode === 'manual'
  const keep = !manual && x && !x.payPlan && f.get('volumeBand') === 'keep'
  const plan = manual || keep ? null : payPlanFrom(f)
  const price = manual ? cents(f.get('price')) : keep ? x.price : PayScale.base(plan)
  const data = {
    id: x?.id || uid(),
    kind,
    name: required(f),
    date: d,
    price,
    payPlan: plan || (manual && x?.price === price ? x.payPlan : undefined),
    category: +f.get('category'),
    days,
    repeat: rep,
    color: f.get('color'),
    icon: +f.get('icon'),
    goal: 1,
    removed: false,
  }
  if (habit) {
    Object.assign(data, {
      description: textValue(f, 'description'),
      unit: f.get('unit'),
      goal: f.get('unit') === 'check' ? 1 : +f.get('goal'),
      custom: f.get('custom'),
      rules: x?.rules || [{ from: d, paused: false, days }],
    })
    if (x) setRule(data, x.rules.at(-1).paused)
  } else
    Object.assign(data, {
      description: f.get('description'),
      time: f.get('time'),
      priority: f.get('priority'),
    })
  await Store.save(() => {
    if (f.get('category') === 'add') {
      const name = required(f, 'newCategory')
      const existing = db.categories.findIndex((v) => v.toLowerCase() === name.toLowerCase())
      data.category = existing < 0 ? db.categories.push(name) - 1 : existing
    }
    if (!Number.isInteger(data.category) || data.category < 0 || data.category >= db.categories.length)
      throw Error('Выберите категорию')
    if (x) {
      // Older marks predate unit snapshots. Preserve their last known unit before a change.
      if (habit && (data.unit !== x.unit || data.custom !== x.custom))
        for (const m of Object.values(db.marks))
          if (m.id === x.id && m.unit === undefined) Object.assign(m, { unit: x.unit, custom: x.custom })
      Object.assign(x, data)
    } else db.items.push(data)
  })
  Sound.play('save')
  path.pop()
  if (here().id === kind)
    here().tab = habit && !scheduled(data, today()) ? 'all' : !habit && d > today() ? 'next' : 'now'
  render()
  toast('Сохранено', 1200)
  return true
}
