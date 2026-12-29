'use strict'
function transactions(items) {
  return (
    items
      .slice()
      .reverse()
      .map(
        (l) =>
          `<div class="row"><div class="content">${esc(l.title)}<small>${esc({ task: 'Задача', habit: 'Привычка', promotion: 'Повышение', purchase: 'Покупка', reward: 'Награда', undo: 'Отмена', ...MarketBook.labels, ...Securities.labels }[l.type])} · ${l.date}${l.rate10 > 10 ? ' · ' + money(l.base) + ' ' + rateLabel(l.rate10) : ''}</small></div><b class="${l.amount > 0 ? 'gain' : 'danger'}">${l.amount > 0 ? '+' : ''}${money(l.amount)}</b></div>`,
      )
      .join('') || emptyMsg('Здесь появятся операции.')
  )
}
function bank() {
  const v = totals(),
    t = today()
  layout(
    'MERCER Private Bank',
    `<div class="pad">${Catalog.card()}<div class="flex">${act('Все карты', 'go:cards')}${act('Перевернуть', 'flipCard')}</div><h3>${split('Баланс', money(v.balance))}</h3>${v.balance < 0 ? '<p class="danger">После отмены баланс отрицательный. Покупки временно недоступны.</p>' : ''}${Goals.bank(v.balance)}${Market.bankButton()}${act('MERCER Securities  ›','go:broker','btn primary')}${split('Сегодня', money(income(t, t)))}${split('В этом месяце', money(income(t.slice(0, 7) + '-01', t)))}${split('За всё время', money(v.salary + v.bonus))}<details><summary>Состав баланса</summary>${split('Зарплата', money(v.salary))}${split('Премии', money(v.bonus))}${split('Бутик и награды', money(v.spent))}${split('Операции Market', money(v.marketNet))}${split('Операции Securities', money(v.investmentNet))}</details><small>Все суммы виртуальные.</small></div>${title('История операций')}${transactions(db.ledger.filter((l) => !['reminder', 'takeoff', 'landed'].includes(l.type)))}`,
    'Магазин',
    'go:market',
  )
}
function progress(values = totals()) {
  let { level, count, salary } = values,
    next = ranks[level + 1]
  if (!next) return title('Достигнута высшая должность')
  let [amount, days] = threshold(level + 1)
  return `<b>До повышения · ${next[1]}</b><progress max="${amount}" value="${salary}"></progress><small>${money(salary)} из ${money(amount)}</small><progress max="${days}" value="${count}"></progress><small>${count} из ${days} активных дней</small>`
}
// A personnel file is derived only when opened. Today's unfinished plan is not a missed day.
function personnel(h) {
  const now = today(), end = shift(now, -1)
  const tenure = Math.max(1, 1 + Math.round((date(now) - date(db.created)) / 86400000))
  const promotions = db.ledger.filter(l => l.type === 'promotion')
  const level = promotions.length
  const last = promotions.at(-1)
  const active = new Set()
  let all = 0
  for (const m of Object.values(db.marks)) {
    if (!m.done) continue
    all++
    active.add(m.date)
  }
  const count = active.size
  const fmt = d => d.split('-').reverse().join('.')
  const start = shift(now, -30)
  let assignments = 0, hits = 0, days = 0, complete = 0
  for (const d of dates(start, end)) {
    const work = plan(d)
    if (!work.length) continue
    const n = work.filter(x => done(x, d)).length
    assignments += work.length
    hits += n
    days++
    if (n === work.length) complete++
  }
  const rate = assignments ? Math.round(hits * 100 / assignments) + '%' : '—'
  const row = (text, value) => `<div class="hrLine"><span>${text}</span><b>${value}</b></div>`
  const number = 'HR-' + db.created.replaceAll('-', '').slice(2)
  const name = esc(person())
  const label = h.open ? 'Закрыть' : 'Открыть'
  const index = pad(level + 1)
  const bars = Array.from(number.slice(3), (n, i) =>
    `<rect x="${i * 20}" width="2" height="22"/><rect x="${i * 20 + 4}" width="${1 + n % 5}" height="22"/><rect x="${i * 20 + 11}" width="${1 + n % 4}" height="22"/><rect x="${i * 20 + 17}" width="1" height="22"/>`
  ).join('')
  layout('Личное дело', `<div class="hrDesk">
    <div class="hrFile${h.open ? ' hrOpen' : ''}">
      <div class="hrTabs"><b>HR　/　${index}</b><span>MERCER　•　NEW YORK</span></div>
      <div class="hrBinder">
      <article class="hrPage" id="hrSheet" ${h.open ? '' : 'inert'}>
      <div class="hrTop"><b>MERCER</b><span>HUMAN RESOURCES<br>FORM 05-A　/　${number}</span></div>
      <div class="hrSection"><i>01</i>Сведения о сотруднике</div>
      <div class="hrName">${name}</div>
      <div class="hrRank">${ranks[level][1]} · ${index} / 10</div>
      ${row('Дата приёма', fmt(db.created))}
      ${row('Стаж, дней', tenure)}
      ${row('Активных дней', count)}
      ${row('Выполнено за всё время', all)}
      ${row('Последнее повышение', last ? fmt(last.date) : '—')}
      <div class="hrSection"><i>02</i>Дисциплина · 30 дней</div>
      <div class="hrRange">${fmt(start)} — ${fmt(end)}</div>
      ${row('Выполнение плана', rate)}
      ${row('Задачи и привычки', assignments ? hits + ' из ' + assignments : '—')}
      ${row('Дни с полным планом', days ? complete + ' из ' + days : '—')}
      <p>${days ? 'Учитываются завершённые дни с планом. Сегодняшние результаты войдут в отчёт завтра.' : 'За этот период нет плана. Первая оценка появится после дня с задачами или привычками.'}</p>
      <div class="hrSign"><span>ОТДЕЛ КАДРОВ<br>${fmt(now)}</span>
        <svg viewBox="0 0 120 40" aria-hidden="true"><path d="M2 27Q31 -1 24 8L6 36Q35 -3 37 5L22 34Q64 -18 34 28C28 38 47 26 51 18Q52 13 44 25Q42 35 57 19L54 26Q70 10 65 21T79 17Q60 33 86 20L82 25Q103 8 81 29M17 35L116 20M49 38L99 26"/></svg>
        <b>ПРОВЕРЕНО</b></div>
      <div class="hrFoot">PERSONNEL FILE<span>1 / 1</span></div>
      </article>
      <button type="button" class="hrCover" data-a="folder" aria-label="Открыть личное дело" aria-controls="hrSheet" ${h.open ? 'inert' : ''}>
        <span class="hrClip" aria-hidden="true"></span>
        <span class="hrConf">CONFIDENTIAL</span>
        <span class="hrLabel">
          <span class="hrBrand">MERCER<span>CORPORATION</span></span>
          <span class="hrDoc">ЛИЧНОЕ ДЕЛО</span>
          <span class="hrSubtitle">PERSONNEL FILE</span>
          <b>${name}</b>
          <span class="hrCodes"><span>${number}<br>${fmt(db.created)}</span><svg viewBox="0 0 120 22" aria-hidden="true">${bars}</svg></span>
        </span>
        <span class="hrBinding">HUMAN RESOURCES　/　NYC</span>
      </button>
      </div>
    </div>
    ${act(label, 'folder', 'hrToggle', 'aria-controls="hrSheet" aria-expanded="' + !!h.open + '"')}
  </div>`, label, 'folder', number)
}
function togglePersonnel() {
  const h = here()
  if (h.id !== 'personnel') return
  h.open = !h.open
  const root = page.querySelector('.hrFile')
  const button = page.querySelector('.hrToggle')
  const cover = root.querySelector('.hrCover')
  if (document.activeElement === cover) button.focus({ preventScroll: true })
  root.classList.toggle('hrOpen', h.open)
  cover.inert = h.open
  root.querySelector('.hrPage').inert = !h.open
  button.setAttribute('aria-expanded', String(h.open))
  button.textContent = $('footer [data-a="center"]').textContent = h.open ? 'Закрыть' : 'Открыть'
  page.scrollTop = 0
  Sound.play('paper')
}
function career() {
  let { level, count, salary } = totals()
  layout(
    'Карьера',
    `<div class="pad"><div class="cardMount">${Market.businessCard(level)}</div><h3>${ranks[level][1]}</h3>${split('Ставка зарплаты', rateLabel(ranks[level][4]))}${split('Карьерный заработок', money(salary))}${split('Активные дни', count)}${progress({ level, count, salary })}${act('<span aria-hidden="true"></span>Личное дело <small>PERSONNEL FILE</small>', 'go:personnel', 'btn hrButton')}${act('Письма от MERCER', 'go:letters')}<details><summary>Должности и условия</summary><small>Для повышения нужны и зарплата, и активные дни. Премии и покупки на прогресс не влияют.</small>${ranks.map((r, i) => `<div class="rankTerms">${split(r[1], rateLabel(r[4]))}<small>${i ? money(threshold(i)[0]) + ' · ' + threshold(i)[1] + ' дн. · премия ' + money(rankBonus(i)) : 'Начальная должность'}</small></div>`).join('')}</details></div>${title('Повышения')}${transactions(db.ledger.filter((l) => l.type === 'promotion'))}`,
    'Профиль',
    'go:profile',
    pad(level + 1) + ' / 10',
  )
  if (db.settings.reduce || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  // Read the fixed mount, not the changing perspective bounds of the paper.
  const mount = page.querySelector('.cardMount')
  const card = mount.firstElementChild
  const foil = card.querySelector('linearGradient')
  let frame = 0, x, y
  function tilt() {
    frame = 0
    if (!mount.isConnected) return
    const r = mount.getBoundingClientRect()
    if (!r.width || !r.height) return
    const u = Math.max(0, Math.min(1, (x - r.left) / r.width)) - 0.5
    const v = Math.max(0, Math.min(1, (y - r.top) / r.height)) - 0.5
    foil?.setAttribute('gradientTransform', 'translate(' + 250 * u + ' 0)')
    card.style.transform = `perspective(600px) rotateX(${-12 * v}deg) rotateY(${10 * u}deg)`
  }
  mount.onpointermove = (e) => {
    if (!e.isPrimary) return
    x = e.clientX
    y = e.clientY
    if (!frame) frame = requestAnimationFrame(tilt)
  }
  mount.onpointercancel = mount.onpointerleave = mount.onpointerup = () => {
    cancelAnimationFrame(frame)
    frame = 0
    card.style.transform = ''
    foil?.removeAttribute('gradientTransform')
  }
}
function shop(h) {
  h.tab ??= 'phone'
  let html =
    '<div class="shopnav">' +
    act('Моя коллекция', 'go:collection', '') +
    act('SMS · ' + db.ledger.filter((l) => l.type === 'purchase').length, 'go:inbox', '') +
    '</div>' +
    tabs({ phone: 'Телефоны', style: 'Стиль', reward: 'Награды' }, 'tab', h.tab)
  if (h.tab === 'reward') {
    html += `<form>${input('Личная награда', 'name', '', 'text', 'required maxlength="120"')}${input('Цена в $', 'price', 25, 'number', 'min="0.01" max="10000000" step=".01" required')}<button class="btn primary">Создать награду</button></form>`
    for (let r of db.rewards)
      html += `<div class="row"><div class="content">${esc(r.name)}${r.price ? Goals.control('reward', r.id) : ''}</div>${act(money(r.price), 'reward:' + r.id)}${act('×', 'forget:' + r.id, 'btn danger', 'aria-label="Удалить награду"')}</div>`
  } else {
    html += Catalog.catalogue(h)
  }
  layout('MERCER Boutique', html, 'Коллекция', 'go:collection', money(totals().balance))
}
function plot(values, bars = false) {
  if (!values.length) return ''
  let w = 338,
    h = 95,
    max = Math.max(...values, 1),
    min = Math.min(...values, 0),
    scale = (v) => 8 + ((max - v) / (max - min)) * (h - 16)
  let body = bars
    ? values
        .map(
          (v, i) =>
            `<rect x="${(i * w) / values.length + 1}" y="${scale(v)}" width="${Math.max(0.7, w / values.length - 2)}" height="${scale(0) - scale(v)}" fill="#487495"/>`,
        )
        .join('')
    : `<polyline points="${values.map((v, i) => [5 + (i * (w - 10)) / (values.length - 1 || 1), scale(v)].join(',')).join(' ')}" fill="none" stroke="#346580" stroke-width="2.4"/><circle cx="${values.length > 1 ? w - 5 : 5}" cy="${scale(values.at(-1))}" r="4" fill="#346580"/>`
  return `<svg viewBox="0 0 ${w} ${h}" class="chart"><path d="M0 10H338M0 48H338M0 87H338" stroke="#c1cdd6"/>${body}</svg>`
}
function radar(entries) {
  let len = entries.length
  const point = (i, r) => [
    140 + Math.sin((i * 2 * Math.PI) / len) * r,
    130 - Math.cos((i * 2 * Math.PI) / len) * r,
  ]
  const ring = (value) =>
    entries
      .map(([n, h], i) => point(i, typeof value === 'number' ? value : (h / (n || 1)) * 100).join(','))
      .join(' ')
  return `<svg class="chart radar" viewBox="0 0 280 260">${[25, 50, 75, 100].map((r) => `<polygon points="${ring(r)}" stroke="#9aacbb" fill="none"/>`).join('')}${entries.map((_, i) => `<path d="M140 130L${point(i, 100).join(' ')}" stroke="#a3b1be"/><text x="${point(i, 119)[0]}" y="${point(i, 119)[1] + 5}" text-anchor="middle" fill="#283e51">${i + 1}</text>`).join('')}<polygon points="${ring()}" fill="#4786a388" stroke="#255771" stroke-width="2"/></svg>`
}
function stats(h) {
  const { start, t, nav } = Report.range(h)
  let html = nav
  let data = [],
    cats = db.categories.map(() => [0, 0]),
    tasks = 0,
    hits = 0,
    habits = 0,
    habitHits = 0,
    active = 0,
    count = 0
  for (let d of dates(start, t)) {
    let n = 0,
      planned = 0
    for (let x of plan(d)) {
      planned++
      const m = mark(x, d),
        ok = Number(!!m?.done),
        j = m?.category ?? x.category
      cats[j][0]++
      cats[j][1] += ok
      n += ok
      count++
      if (x.kind === 'habit') {
        habits++
        habitHits += ok
      } else {
        tasks++
        hits += ok
      }
    }
    data.push({ n, d, planned })
    if (n) active++
  }
  let best = data.reduce((a, b) => (a.n >= b.n ? a : b))
  let earnings = income(start, t)
  html += '<div class="pad">'
  if (!count) html += emptyMsg('Нет запланированных действий за выбранный период.')
  else {
    html += Report.summary(tasks, hits, habits, habitHits, active)
    html += `${split('Заработано', money(earnings))}${split('В среднем за день', money(Math.round(earnings / data.length)))}${best.n ? split('Лучший день', short(best.d) + ' · ' + best.n) : ''}<b>Выполнено по дням</b>`
    const stride = Math.ceil(data.length / 45),
      arr = []
    for (let i = 0; i < data.length; i += stride)
      arr.push(data.slice(i, i + stride).reduce((a, b) => a + b.n, 0))
    html += plot(arr, true) + `<small>${start} — ${t} · интервал ${stride} дн.</small>`
    html += `<details><summary>Активность и текущие серии</summary><div class="days">${data
      .slice(-56)
      .map(
        (x) =>
          `<span style="background:${x.n ? '#a6ceb9' : x.planned ? '#e3d5b5' : '#dee3e7'};font-size:12px;padding:6px">${x.d.slice(-2)}</span>`,
      )
      .join('')}</div><small>До 56 последних дней. Зелёным отмечены активные.</small>${db.items
      .filter((x) => x.kind === 'habit' && !x.removed)
      .map((x) => split(esc(x.name), streak(x).current + ' дн.'))
      .join('')}</details>`
    html +=
      title('Выполнение по категориям') +
      (cats.length <= 16 ? radar(cats) : '') +
      cats
        .map(
          ([n, k], i) =>
            split(i + 1 + '. ' + esc(db.categories[i]), n ? Math.round((k * 100) / n) + '%' : '—') +
            (cats.length > 16 && n ? '<progress value="' + k + '" max="' + n + '"></progress>' : ''),
        )
        .join('')
  }
  html += act('Мои показатели', 'go:metrics') + act('Категории', 'go:categories') + progress() + '</div>'
  layout('Статистика', html, 'Показатели', 'go:metrics')
}
function metrics() {
  let keys = [
    ...new Set(['Вес', 'Пройденные уроки', 'Минуты обучения', 'Шаги', ...db.metrics.map((x) => x.name)]),
  ]
  let out = `<form><label>Показатель<input name="name" list="metricNames" required maxlength="80" placeholder="Выберите или введите свой"></label><datalist id="metricNames">${keys.map((k) => `<option value="${esc(k)}"></option>`).join('')}</datalist>${input('Значение', 'value', '', 'number', 'required step="any" min="-1000000000" max="1000000000"')}${fieldDate('date', today())}<button class="btn primary">Добавить</button></form>`
  for (let k of keys) {
    let xs = db.metrics.filter((x) => x.name === k).sort((a, b) => a.date.localeCompare(b.date))
    if (xs.length)
      out +=
        title(esc(k)) +
        `<div class="pad">${plot(xs.map((x) => x.value))}${xs
          .reverse()
          .map((x) =>
            split(
              x.date,
              x.value + ' ' + act('×', 'eraseMetric:' + x.id, 'btn', 'aria-label="Удалить значение"'),
            ),
          )
          .join('')}</div>`
  }
  layout('Показатели', out, 'Добавить', 'submit')
}
function categoryField(index, name = '', used = false) {
  const fixed = index < 6
  const label = fixed ? 'Категория ' + (index + 1) : 'Своя категория'
  return `<div class="categoryField" data-key="${index}">
    ${input(label, 'c' + index, name, 'text', 'required maxlength="42"')}
    ${fixed || used ? '' : act('×', 'dropCategory:' + index, 'btn danger', 'aria-label="Убрать категорию"')}
    </div>`
}
function categoryEditor(h) {
  const used = new Set([...db.items, ...Object.values(db.marks)].map((x) => x.category))
  h.nextCategory = db.categories.length
  layout(
    'Категории',
    `<form class="categoryEditor">
  ${act('＋ Добавить категорию', 'addCategory')}
  <div id="categoryFields">${db.categories.map((v, i) => categoryField(i, v, used.has(i))).join('')}</div>
  <small>Любую категорию можно переименовать. Удалять можно свои категории без записей и истории.</small>
  <button class="btn primary">Сохранить</button></form>`,
    'Сохранить',
    'submit',
  )
}
function saveCategories(form, f) {
  const names = [],
    indices = new Map(),
    changed = []
  for (const row of form.querySelectorAll('.categoryField')) {
    const key = Number(row.dataset.key)
    const name = required(f, 'c' + key)
    if (name !== db.categories[key]) changed.push(name.toLowerCase())
    indices.set(key, names.length)
    names.push(name)
  }
  if (changed.some((name) => names.filter((n) => n.toLowerCase() === name).length > 1))
    throw Error('Такая категория уже есть')
  if (names.length < 6) throw Error('Не хватает категорий')
  // Only compact unused slots. Completed entries retain their historical category.
  for (const entry of [...db.items, ...Object.values(db.marks)]) {
    if (!indices.has(entry.category)) throw Error('Категория используется в записях')
    entry.category = indices.get(entry.category)
  }
  db.categories = names
}

function financeView(h) {
  if (WallStreet.view(h)) return true
  if (Market.view(h)) return true
  switch (h.id) {
    case 'bank':
      bank()
      break
    case 'personnel':
      personnel(h)
      break
    case 'career':
      career()
      break
    case 'shop':
      shop(h)
      break
    case 'stats':
      stats(h)
      break
    case 'breakdown':
      Report.view(h)
      break
    case 'savings':
      Goals.view()
      break
    case 'metrics':
      metrics()
      break
    case 'categories':
      categoryEditor(h)
      break
    default:
      return false
  }
  return true
}
async function financeAction(a, b, c) {
  if (await Goals.handle(a, b, c)) return true
  if (Report.handle(a, b)) return true
  if (await WallStreet.handle(a, b)) return true
  if (await Market.handle(a, b)) return true
  switch (a) {
    case 'folder':
      togglePersonnel()
      break
    case 'addCategory': {
      const list = $('#categoryFields')
      list.insertAdjacentHTML('beforeend', categoryField(here().nextCategory++))
      const el = list.lastElementChild.querySelector('input')
      el.focus()
      el.scrollIntoView({ block: 'center' })
      break
    }
    case 'dropCategory':
      page.querySelector('[data-key="' + Number(b) + '"]').remove()
      break
    case 'preview':
      Catalog.preview(b)
      break
    case 'buy':
    case 'reward': {
      let custom = a === 'reward',
        r = custom && byId(db.rewards, b),
        price = r ? r.price : goods[b][2] * 100
      if (totals().balance < price) throw Error('Недостаточно виртуальных средств')
      if (confirm('Списать ' + money(price) + ' за «' + (r ? r.name : goods[b][1]) + '»?')) {
        await Store.save(() => buy(b, custom))
        if (custom) Sound.play('debit')
        refresh()
        if (custom)
          smsNotice(
            'MERCER Bank',
            'Списано ' + money(price) + '. ' + r.name.slice(0, 40) + '\nБаланс ' + money(totals().balance),
          )
        else {
          smsNotice('MERCER Boutique', Catalog.sms(db.ledger.at(-1)))
          Sound.play(phoneNames[b] ? 'purchase' : 'sms')
        }
      }
      break
    }
    case 'apply':
      await Store.save(() => Catalog.apply(b))
      refresh()
      if (phoneNames[b] || ['Корпуса', 'Подсветка'].includes(goods[b]?.[0]) || ['stock', 'led'].includes(b))
        rephone()
      toast('Оформление обновлено')
      break
    case 'forget':
    case 'eraseMetric':
      if (confirm('Удалить запись?')) {
        let k = a === 'forget' ? 'rewards' : 'metrics'
        await Store.save(() => {
          if (a === 'forget') Goals.clear('reward', b)
          db[k] = db[k].filter((x) => x.id !== b)
        })
        refresh()
      }
      break
    default:
      return false
  }
  return true
}
async function financeSubmit(form, f) {
  if (await WallStreet.submit(form)) return true
  switch (here().id) {
    case 'metrics':
      await Store.save(() =>
        db.metrics.push({ id: uid(), name: required(f), value: +f.get('value'), date: f.get('date') }),
      )
      break
    case 'shop':
      await Store.save(() => db.rewards.push({ name: required(f), id: uid(), price: cents(f.get('price')) }))
      break
    case 'categories':
      await Store.save(() => saveCategories(form, f))
      back()
      return true
    default:
      return false
  }
  Sound.play('save')
  refresh()
  return true
}
