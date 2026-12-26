'use strict'
function bankCard(gold = db.settings.card) {
  return `<div class="plaque ${gold ? 'gold' : ''}"><div class="between"><div class="brand">MERCER</div><span>PRIVATE BANK</span></div><i class="chip"></i><strong>2005  ••••  ••••  0125</strong><div class="between"><span>${esc(person().slice(0, 32).toUpperCase())}</span><span>${ranks[totals().level][0].toUpperCase()}</span></div></div>`
}
function transactions(items) {
  return (
    items
      .slice()
      .reverse()
      .map(
        (l) =>
          `<div class="row"><div class="content">${esc(l.title)}<small>${esc({ task: 'Задача', habit: 'Привычка', promotion: 'Повышение', purchase: 'Покупка', reward: 'Награда', undo: 'Отмена' }[l.type])} · ${l.date}</small></div><b class="${l.amount > 0 ? 'gain' : 'danger'}">${l.amount > 0 ? '+' : ''}${money(l.amount)}</b></div>`,
      )
      .join('') || emptyMsg('Здесь появятся операции.')
  )
}
function bank() {
  const v = totals(),
    t = today()
  layout(
    'MERCER Private Bank',
    `<div class="pad">${bankCard()}<h3>${split('Баланс', money(v.balance))}</h3>${v.balance < 0 ? '<p class="danger">После отмены баланс отрицательный. Покупки временно недоступны.</p>' : ''}${act('MERCER Boutique  ›', 'go:shop', 'btn primary')}${split('Сегодня', money(income(t, t)))}${split('В этом месяце', money(income(t.slice(0, 7) + '-01', t)))}${split('За всё время', money(v.salary + v.bonus))}<details><summary>Состав баланса</summary>${split('Зарплата', money(v.salary))}${split('Премии', money(v.bonus))}${split('Покупки', money(v.spent))}</details><small>Все суммы виртуальные.</small></div>${title('История операций')}${transactions(db.ledger)}`,
    'Магазин',
    'go:shop',
  )
}
function progress() {
  let { level, count, salary } = totals(),
    next = ranks[level + 1]
  if (!next) return title('Достигнута высшая должность')
  let [amount, days] = threshold(level + 1)
  return `<b>До повышения · ${next[1]}</b><progress max="${amount}" value="${salary}"></progress><small>${money(salary)} из ${money(amount)}</small><progress max="${days}" value="${count}"></progress><small>${count} из ${days} активных дней</small>`
}
function career() {
  let { level, count, salary } = totals()
  layout(
    'Карьера',
    `<div class="pad"><div class="plaque paper"><div class="brand">MERCER CORPORATION</div><div><b>${esc(person().slice(0, 32))}</b><br><span>${ranks[level][0].toUpperCase()}</span></div><span>MANHATTAN &nbsp; · &nbsp; NEW YORK</span></div><h3>${ranks[level][1]}</h3>${split('Карьерный заработок', money(salary))}${split('Активные дни', count)}${progress()}<details><summary>Должности и условия</summary>${ranks.map((r, i) => split(r[1], money(threshold(i)[0]) + ' · ' + threshold(i)[1] + ' дн.')).join('')}</details></div>${title('Повышения')}${transactions(db.ledger.filter((l) => l.type === 'promotion'))}`,
    'Профиль',
    'go:profile',
    pad(level + 1) + ' / 10',
  )
  const card = page.querySelector('.paper')
  card.onpointermove = (e) => {
    if (db.settings.reduce || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = card.getBoundingClientRect()
    card.style.transform = `perspective(600px) rotateX(${6 - (12 * (e.clientY - r.top)) / r.height}deg) rotateY(${(10 * (e.clientX - r.left)) / r.width - 5}deg)`
  }
  card.onpointerleave = () => (card.style.transform = '')
  card.onpointerup = card.onpointerleave
}
function shop(h) {
  h.tab ??= 'phone'
  let html = tabs({ phone: 'Телефоны', style: 'Стиль', reward: 'Награды' }, 'tab', h.tab)
  if (h.tab === 'reward') {
    html += `<form>${input('Личная награда', 'name', '', 'text', 'required maxlength="120"')}${input('Цена в $', 'price', 500, 'number', 'min="0.01" max="10000000" step=".01" required')}<button class="btn primary">Создать награду</button></form>`
    for (let r of db.rewards)
      html += `<div class="row"><div class="content">${esc(r.name)}</div>${act(money(r.price), 'reward:' + r.id)}${act('×', 'forget:' + r.id, 'btn danger', 'aria-label="Удалить награду"')}</div>`
  } else {
    let section = ''
    for (let [id, [category, name, cost]] of Object.entries(goods)) {
      const phone = !!phoneNames[id],
        owned = owns(id),
        applied = phone ? id === db.settings.phone : db.settings[id]
      if ((h.tab === 'phone') !== phone) continue
      if (section !== category) {
        html += title(category)
        section = category
      }
      html += `<div class="pad">${split(name, owned ? 'В коллекции' : money(cost * 100))}<div class="flex">${act(id === 'tone' ? 'Слушать' : 'Просмотр', 'preview:' + id)}${act(owned ? (applied ? (phone ? 'Выбран' : 'Отключить') : 'Применить') : 'Купить', (owned ? 'apply:' : 'buy:') + id, 'btn primary', applied && phone ? 'disabled' : '')}</div></div>`
    }
  }
  layout('MERCER Boutique', html, 'В банк', 'back', money(totals().balance))
}
function previewItem(id) {
  if (id === 'card') return bankCard(true)
  return `<div style="background:${id === 'theme' ? 'linear-gradient(#783744,#270e15)' : 'url(./assets/textures/sky.svg) center bottom / contain no-repeat,linear-gradient(#325878,#102338)'};color:white;padding:25px 14px 110px;text-align:center;border-radius:10px"><b>MERCER &nbsp; ${clock()}</b><div class="grid">${names
    .slice(0, 3)
    .map((s, i) => `<button disabled><img alt="" src="./assets/icons/${i}.svg">${s}</button>`)
    .join('')}</div></div>`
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
  h.tab ??= '7'
  const t = today(),
    v = totals(),
    start = {
      1: t,
      7: shift(t, -6),
      30: shift(t, -29),
      m: t.slice(0, 7) + '-01',
      all: db.items.reduce((s, x) => (x.date < s ? x.date : s), db.created),
    }[h.tab]
  let html = tabs({ 1: 'День', 7: '7 дн.', 30: '30 дн.', m: 'Месяц', all: 'Всё' }, 'tab', h.tab)
  let data = [],
    cats = db.categories.map(() => [0, 0]),
    tasks = 0,
    hits = 0,
    habits = 0,
    active = 0,
    count = 0
  for (let d of dates(start, t)) {
    let n = 0,
      planned = 0
    for (let x of plan(d)) {
      planned++
      let ok = Number(done(x, d)),
        j = mark(x, d)?.category ?? x.category
      cats[j][0]++
      cats[j][1] += ok
      n += ok
      count++
      if (x.kind === 'habit') habits += ok
      else {
        tasks++
        hits += ok
      }
    }
    data.push({ n, d, planned })
    if (n) active++
  }
  let best = data.reduce((a, b) => (a.n >= b.n ? a : b)),
    pct = Math.round((hits * 100) / (tasks || 1))
  let earnings = income(start, t)
  html += `<div class="pad">${act('Мои показатели', 'go:metrics')}`
  if (!count) html += emptyMsg('Нет запланированных действий за выбранный период.')
  else {
    html += `<div class="between"><div class="statRing" style="background:conic-gradient(#37698a ${pct}%,#c8d1d9 0)"><b>${tasks ? pct + '%' : '—'}</b></div><div>Задачи · ${hits} из ${tasks}<br>Привычки · ${habits}<br>Активных дней · ${active}</div></div>${split('Заработано', money(earnings))}${split('В среднем за день', money(Math.round(earnings / data.length)))}${best.n ? split('Лучший день', short(best.d) + ' · ' + best.n) : ''}<b>Выполнено по дням</b>`
    const stride = Math.ceil(data.length / 45),
      arr = []
    for (let i = 0; i < data.length; i += stride)
      arr.push(data.slice(i, i + stride).reduce((a, b) => a + b.n, 0))
    html += plot(arr, true) + `<small>${start} — ${t} · интервал ${stride} дн.</small>`
    html += `<details><summary>Активность и серии</summary><div class="days">${data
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
      radar(cats) +
      cats
        .map(([n, k], i) =>
          split(i + 1 + '. ' + esc(db.categories[i]), n ? Math.round((k * 100) / n) + '%' : '—'),
        )
        .join('')
  }
  html += act('Категории', 'go:categories') + progress() + '</div>'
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
function financeView(h) {
  switch (h.id) {
    case 'bank':
      bank()
      break
    case 'career':
      career()
      break
    case 'shop':
      shop(h)
      break
    case 'sample':
      layout(goods[h.item][1], '<div class="pad">' + previewItem(h.item) + '</div>', 'В магазин', 'back')
      break
    case 'stats':
      stats(h)
      break
    case 'metrics':
      metrics()
      break
    case 'categories':
      layout(
        'Категории',
        '<form>' +
          db.categories
            .map((v, i) => input('Категория ' + (i + 1), 'c' + i, v, 'text', 'required maxlength="42"'))
            .join('') +
          '<button class="btn primary">Сохранить</button></form>',
        'Сохранить',
        'submit',
      )
      break
    default:
      return false
  }
  return true
}
async function financeAction(a, b) {
  switch (a) {
    case 'preview':
      if (b === 'tone') Sound.play('boot', true)
      else if (phoneNames[b] || ['gold', 'light'].includes(b))
        Phone.test(phoneNames[b] ? b : db.settings.phone, { ...db.settings, [b]: true })
      else go('sample', { item: b })
      break
    case 'buy':
    case 'reward': {
      let custom = a === 'reward',
        r = custom && byId(db.rewards, b),
        price = r ? r.price : goods[b][2] * 100
      if (totals().balance < price) throw Error('Недостаточно виртуальных средств')
      if (confirm('Списать ' + money(price) + ' за «' + (r ? r.name : goods[b][1]) + '»?')) {
        await Store.save(() => buy(b, custom))
        Sound.play(phoneNames[b] ? 'purchase' : 'debit')
        refresh()
        toast('Списано ' + money(price))
      }
      break
    }
    case 'apply':
      if (!owns(b)) throw Error('Товар не куплен')
      await Store.save(() => {
        if (phoneNames[b]) db.settings.phone = b
        else db.settings[b] = !db.settings[b]
      })
      refresh()
      rephone()
      toast('Оформление обновлено')
      break
    case 'forget':
    case 'eraseMetric':
      if (confirm('Удалить запись?')) {
        let k = a === 'forget' ? 'rewards' : 'metrics'
        await Store.save(() => {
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
      await Store.save(() => {
        db.categories = db.categories.map((_, i) => required(f, 'c' + i))
      })
      back()
      return true
    default:
      return false
  }
  Sound.play('save')
  refresh()
  return true
}
