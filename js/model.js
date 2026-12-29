'use strict'
const $ = (s) => document.querySelector(s)
const uid = () =>
  Array.from(crypto.getRandomValues(new Uint32Array(4)), (v) => v.toString(16).padStart(8, '0')).join('')
const pad = (v) => ('0' + v).slice(-2)
const day = (d = new Date()) => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
const today = () => day()
const date = (d) => new Date(d + 'T12:00:00')
function shift(d, n) {
  let t = date(d)
  t.setDate(t.getDate() + n)
  return day(t)
}
function* dates(a, b) {
  const cursor = date(a)
  for (let d = a; d <= b; d = day(cursor)) {
    yield d
    cursor.setDate(cursor.getDate() + 1)
  }
}
function weekday(d) {
  return (date(d).getDay() + 6) % 7
}
const dollars = [0, 2].map(minimumFractionDigits =>
  new Intl.NumberFormat('en-US', { minimumFractionDigits, maximumFractionDigits: 2 }))
function money(n) {
  return (
    (n < 0 ? '−' : '') +
    '$' +
    dollars[n % 100 ? 1 : 0].format(Math.abs(n) / 100)
  )
}
const cents = (n) => Math.round(Number(n) * 100)
const shortDate = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'short' })
const short = (d) => shortDate.format(date(d))
const phoneNames = {
  metro: 'Metro F1',
  executive: 'Executive V1',
  onyx: 'Onyx S2',
  prestige: 'Prestige 750',
  platinum: 'Platinum X',
  compact: 'Compact C1',
  revolve: 'Revolve X2',
  titanium: 'Titanium T9',
}
// Title, translation, career USD, active days, rate in tenths, one-time bonus USD.
const ranks = [
  ['Intern', 'Стажёр', 0, 0, 10, 0],
  ['Assistant', 'Ассистент', 2000, 20, 12, 250],
  ['Junior Analyst', 'Младший аналитик', 6500, 55, 15, 500],
  ['Analyst', 'Аналитик', 15000, 110, 20, 1000],
  ['Senior Analyst', 'Старший аналитик', 32000, 190, 25, 2000],
  ['Manager', 'Менеджер', 60000, 300, 30, 3500],
  ['Director', 'Директор', 108000, 450, 40, 5000],
  ['Vice President', 'Вице-президент', 185000, 630, 50, 7500],
  ['President', 'Президент компании', 300000, 850, 70, 12500],
  ['Chief Executive Officer', 'Генеральный директор', 480000, 1100, 100, 25000],
]
const goods = {
  metro: ['Телефоны', phoneNames.metro, 0],
  compact: ['Телефоны', phoneNames.compact, 129],
  executive: ['Телефоны', phoneNames.executive, 169],
  onyx: ['Телефоны', phoneNames.onyx, 219],
  titanium: ['Телефоны', phoneNames.titanium, 299],
  prestige: ['Телефоны', phoneNames.prestige, 349],
  revolve: ['Телефоны', phoneNames.revolve, 399],
  platinum: ['Телефоны', phoneNames.platinum, 449],
  tone: ['Звуки', 'Сигнал Crystal', 2],
  wall: ['Обои', 'Ночной Манхэттен', 1],
  waves: ['Обои', 'Атлантика', 2],
  tower: ['Обои', 'Лексингтон-авеню', 3],
  eclipse: ['Обои', 'Затмение', 4],
  walnut: ['Окружение', 'Ореховый стол', 9],
  claret: ['Окружение', 'Бордовая кожа', 12],
  slate: ['Окружение', 'Синий сланец', 15],
  light: ['Подсветка', 'Ледяная мята', 5],
  amber: ['Подсветка', 'Янтарь', 6],
  polar: ['Подсветка', 'Полярный синий', 7],
  theme: ['Темы', 'Бордо', 5],
  forest: ['Темы', 'Малахит', 8],
  silver: ['Карты', 'Sterling Silver', 9],
  card: ['Карты', 'Private Gold', 19],
  platinumCard: ['Карты', 'Platinum', 29],
  blackCard: ['Карты', 'Black Reserve', 49],
  imperial: ['Карты', 'Imperial', 69],
  chairman: ['Карты', 'Chairman', 99],
  blueSteel: ['Корпуса', 'Midnight Blue', 19],
  copper: ['Корпуса', 'Rose Gold', 29],
  gold: ['Корпуса', 'Champagne Gold', 89],
}
const defaultSettings = {
  first: '',
  last: '',
  format: '24',
  date: 'short',
  phone: 'metro',
  auto: true,
  intro: false,
  reduce: false,
  quality: 'auto',
  difficulty: 1,
  mute: false,
  volume: 55,
  mechanics: 65,
  signals: 55,
  vibration: false,
  profile: 'auto',
  gold: false,
  card: false,
  tone: false,
  wall: false,
  light: false,
  theme: false,
}
function empty() {
  return {
    version: 1,
    revision: 0,
    created: today(),
    starter: 'metro',
    settings: { ...defaultSettings },
    items: [],
    notes: [],
    diary: [],
    metrics: [],
    rewards: [],
    marks: {},
    ledger: [],
    categories: ['Здоровье', 'Физическое развитие', 'Образование', 'Языки', 'Работа', 'Личная дисциплина'],
  }
}
let db = empty()
function person() {
  return [db.settings.first, db.settings.last].join(' ').trim() || 'M. Mercer'
}
function clock() {
  let d = new Date(),
    h = d.getHours()
  return pad(db.settings.format === '12' ? h % 12 || 12 : h) + ':' + pad(d.getMinutes())
}
function scheduled(x, d, ix) {
  if (x.removed || d < x.date || x.skipped?.includes(d)) return false
  if (x.kind === 'task' && x.repeat === 'none') return d === x.date
  ix ??= weekday(d)
  if (x.kind === 'habit') {
    for (let i = x.rules.length - 1; i >= 0; i--) {
      const rule = x.rules[i]
      if (rule.from <= d) return !rule.paused && rule.days.includes(ix)
    }
    return false
  }
  if (x.repeat === 'week') return ix === weekday(x.date)
  if (x.repeat === 'work') return ix < 5
  if (x.repeat === 'custom') return x.days.includes(ix)
  if (x.repeat === 'month')
    return (
      +d.slice(-2) ===
      Math.min(+x.date.slice(-2), new Date(date(d).getFullYear(), date(d).getMonth() + 1, 0).getDate())
    )
  return x.repeat === 'daily' || d === x.date
}
const keyFor = (x, d) => x.id + '_' + d
const mark = (x, d) => db.marks[keyFor(x, d)]
const done = (x, d) => !!mark(x, d)?.done
const plan = (d, kind) =>
  db.items.filter((x) => (!kind || x.kind === kind) && (scheduled(x, d) || mark(x, d)))
// One-off tasks occupy their own date and any historical marks, never a full
// date-by-task matrix. Preserve item order, skipped dates and removed history.
function planRange(start, end, kind) {
  const days = new Map(), single = new Map()
  for (const d of dates(start, end)) days.set(d, [])
  for (const x of db.items) {
    if (kind && x.kind !== kind) continue
    if (x.kind === 'task' && x.repeat === 'none') {
      single.set(x.id, x)
      if (days.has(x.date) && (scheduled(x, x.date) || mark(x, x.date))) days.get(x.date).push(x)
      continue
    }
    let ix = weekday(start)
    for (const [d, list] of days) {
      if (scheduled(x, d, ix) || mark(x, d)) list.push(x)
      ix = (ix + 1) % 7
    }
  }
  if (single.size) {
    const extra = new Set()
    for (const m of Object.values(db.marks)) {
      if (m.date < start || m.date > end) continue
      const x = single.get(m.id)
      if (x && m.date !== x.date) {
        days.get(m.date).push(x)
        extra.add(m.date)
      }
    }
    if (extra.size) {
      const order = new Map(db.items.map((x, i) => [x, i]))
      for (const d of extra) days.get(d).sort((a, b) => order.get(a) - order.get(b))
    }
  }
  return days
}
// Only today's schedule counts. History, overdue items and paused routines stay separate.
const todayPlan = (d, kind) => db.items.filter((x) => (!kind || x.kind === kind) && scheduled(x, d))
function coverInfo() {
  const now = new Date(),
    d = day(now)
  const task = { done: 0, total: 0 },
    habit = { done: 0, total: 0 }
  for (const x of todayPlan(d)) {
    const group = x.kind === 'task' ? task : habit
    group.total++
    if (done(x, d)) group.done++
  }
  let text =
    db.settings.date === 'short'
      ? now.toLocaleDateString('ru', { weekday: 'short', day: 'numeric', month: 'short' })
      : now.toLocaleDateString('ru')
  return {
    date: text.replace(/\./g, db.settings.date === 'short' ? '' : '.'),
    time: clock(),
    task,
    habit,
    total: task.total + habit.total,
    done: task.done + habit.done,
  }
}
function streak(x) {
  let best = 0,
    current = 0,
    hits = 0,
    total = 0,
    t = today()
  let ix = weekday(x.date)
  for (let d of dates(x.date, t)) {
    const m = mark(x, d)
    const inPlan = m || scheduled(x, d, ix)
    ix = (ix + 1) % 7
    if (!inPlan) continue
    total++
    if (m?.done) {
      hits++
      current++
      best = Math.max(best, current)
    } else if (d < t) current = 0
  }
  return { best, current, hits, total }
}
function totals(data = db) {
  let balance = 0,
    salary = 0,
    bonus = 0,
    spent = 0,
    marketNet = 0,
    investmentNet = 0,
    level = 0
  for (let l of data.ledger) {
    balance += l.amount
    if (l.type === 'promotion') {
      bonus += l.amount
      level++
    } else if (l.type === 'purchase' || l.type === 'reward') spent -= l.amount
    else if (MarketBook.accepts(l.type)) marketNet += l.amount
    else if (Securities.accepts(l.type)) investmentNet += l.amount
    else salary += l.amount
  }
  const count = new Set(
    Object.values(data.marks)
      .filter((m) => m.done)
      .map((m) => m.date),
  ).size
  return { balance, salary, bonus, spent, marketNet, investmentNet, level, count }
}
function income(d = '', to = '9999') {
  return db.ledger.reduce(
    (n, l) =>
      n +
      (['task', 'habit', 'undo', 'promotion'].includes(l.type) && l.date >= d && l.date <= to ? l.amount : 0),
    0,
  )
}
function logOperation(entry) {
  db.ledger.push(entry)
  if (db.savingGoal) Goals.purchased(entry)
  db.smsUnread ??= []
  db.smsUnread.push(entry.id)
}
function post(type, amount, title, ref, d = today()) {
  logOperation({ type, amount, title, ref, id: uid(), date: d, time: new Date().toISOString() })
}
// Immutable first pay scale. Persist the three indices alongside the quoted base.
const PayScale = (() => {
  const sizes = [
    ['Минимальный · до 5 мин', 300],
    ['Небольшой · 5–15 мин', 500],
    ['Умеренный · 15–30 мин', 1000],
    ['Средний · 30–45 мин', 1500],
    ['Значительный · 45–60 мин', 2000],
    ['Большой · 1–2 ч', 3500],
    ['Крупный · 2–4 ч', 6000],
    ['Полный день · 4–8 ч', 10000],
  ]
  const effort = [['Лёгкая', 75], ['Обычная', 100], ['Повышенная', 125], ['Высокая', 150]]
  const importance = [['Низкая', 90], ['Обычная', 100], ['Высокая', 110], ['Критическая', 120]]
  const bands = [sizes, effort, importance]
  function base(plan) {
    if (!Array.isArray(plan) || plan.length !== 3 ||
        !bands.every((list, i) => Number.isInteger(plan[i]) && plan[i] >= 0 && plan[i] < list.length))
      throw Error('Проверьте параметры оплаты')
    const [v, e, p] = plan
    return Math.round((sizes[v][1] * effort[e][1] * importance[p][1]) / 10000)
  }
  return { sizes, effort, importance, base }
})()
// Always calculate from base cents. A repeat after undo retains its original rate.
const payCents = (base, rate10) => Math.round((base * rate10) / 10)
const rateLabel = (rate10) => '×' + String(rate10 / 10).replace('.', ',')
const rankBonus = (level) => ranks[level][5] * 100
function payroll() {
  const original = new Map()
  let level = 0
  for (const l of db.ledger) {
    if (l.type === 'promotion') level++
    if (l.type === 'task' || l.type === 'habit') original.set(l.ref, l.rate10 ?? 10)
  }
  const rate = ranks[level][4]
  return { rate, forDate: (x, d) => original.get(keyFor(x, d)) ?? rate }
}
function threshold(i, difficulty = db.settings.difficulty) {
  const scale = Math.round(difficulty * 10)
  return [Math.round((ranks[i][2] * scale) / 10) * 100, Math.ceil((ranks[i][3] * scale) / 10)]
}
function promote() {
  let { level, count, salary } = totals(),
    bonus = 0,
    advanced = 0
  while (level < ranks.length - 1) {
    let [cash, days] = threshold(level + 1)
    if (salary < cash || count < days) break
    level++
    const amount = rankBonus(level)
    bonus += amount
    advanced++
    post('promotion', amount, ranks[level][0], 'rank' + level)
    db.ledger.at(-1).scale = db.settings.difficulty
  }
  if (!advanced) return ''
  return (
    'Новая должность — ' +
    ranks[level][1] +
    '. Ставка ' +
    rateLabel(ranks[level][4]) +
    '.\n' +
    (advanced === 1 ? 'Премия' : 'Премии') +
    ' +' +
    money(bonus) +
    '. Письмо в «Карьере».'
  )
}
function record(x, d, value) {
  let k = keyFor(x, d),
    prev = db.marks[k],
    yes = value >= x.goal
  if (d > today() || (!scheduled(x, d) && !prev)) throw Error('Отметка недоступна для этой даты')
  if (prev?.done && value > 0 && value === prev.value) return ''
  let reward = prev?.amount ?? 0
  const completed = yes && !prev?.done
  if (completed) {
    const rate10 = payroll().forDate(x, d)
    reward = payCents(x.price, rate10)
    post(x.kind, reward, x.name, k, d)
    Object.assign(db.ledger.at(-1), { base: x.price, rate10 })
  } else if (prev?.done && !yes) post('undo', -reward, x.name, k, d)
  if (value > 0)
    db.marks[k] = {
      date: d,
      id: x.id,
      value,
      ...(x.kind === 'habit' ? { unit: x.unit, custom: x.custom } : {}),
      done: yes,
      amount: yes ? reward : 0,
      category: x.category,
      name: x.name,
    }
  else delete db.marks[k]
  return completed ? promote() : ''
}
const bundled = (id) => id === 'metro'
const owns = (id, s = db) => bundled(id) || s.ledger.some((l) => l.type === 'purchase' && l.ref === id)
// Pre-2.7 profiles have no starter tag. Only replace an unpaid, selected V1.
// Keep receipts and the original snapshot intact, including during import preview.
function migrateHandset(data) {
  if (data.starter !== undefined || data.settings.phone !== 'executive' || owns('executive', data)) return data
  return { ...data, settings: { ...data.settings, phone: 'metro' } }
}
function buy(id, personal = false) {
  let reward = personal && db.rewards.find((r) => r.id === id)
  if (!reward && (!Object.hasOwn(goods, id) || owns(id))) throw Error('Этот товар уже куплен')
  let amount = reward ? reward.price : goods[id][2] * 100
  if (totals().balance < amount) throw Error('Недостаточно виртуальных средств')
  post(reward ? 'reward' : 'purchase', -amount, reward ? reward.name : goods[id][1], id)
  // Older 2.7 readers require this tag to recognise a paid V1 receipt.
  if (!reward && id === 'executive') db.starter = 'metro'
}
// One snapshot per transaction. Compare revision inside the IDB write lock.
const Store = (() => {
  let connection,
    local = false,
    busy = Promise.resolve(),
    version = 0,
    pending = 0
  function leaving(e) {
    if (pending) {
      e.preventDefault()
      e.returnValue = true
    }
  }
  const name = 'mercer-2005-v1'
  const result = (r) =>
    new Promise((resolve, reject) => {
      r.onsuccess = () => resolve(r.result)
      r.onerror = () => reject(r.error)
    })
  async function read(key) {
    if (local) return JSON.parse(localStorage.getItem(name + key) || 'null')
    return result(connection.transaction('snapshots').objectStore('snapshots').get(key))
  }
  async function open() {
    try {
      const request = indexedDB.open(name, 1)
      request.onupgradeneeded = () => request.result.createObjectStore('snapshots')
      connection = await result(request)
      connection.onversionchange = () => connection.close()
    } catch {
      local = true
    }
    let data = await read('active')
    if (!data && !local) {
      try {
        data = JSON.parse(localStorage.getItem(name + 'active') || 'null')
      } catch {}
      if (data) data.revision = 0
    }
    if (data) {
      if (data.version !== 1) throw Error('Нужна другая версия MERCER. Данные сохранены.')
      db = migrateHandset(data)
      version = data.revision
      db.settings = { ...defaultSettings, ...db.settings }
    }
  }
  function write(key, data) {
    if (local) {
      if (
        key === 'active' &&
        (JSON.parse(localStorage.getItem(name + key) || 'null')?.revision || 0) !== version
      )
        throw Error('Данные изменились в другой вкладке. Обновите страницу.')
      localStorage.setItem(name + key, JSON.stringify(data))
      return
    }
    return new Promise((resolve, reject) => {
      const tx = connection.transaction('snapshots', 'readwrite'),
        os = tx.objectStore('snapshots')
      let conflict = false
      if (key !== 'active') os.put(data, key)
      else {
        const req = os.get(key)
        req.onsuccess = () => {
          if ((req.result?.revision || 0) !== version) {
            conflict = true
            tx.abort()
            return
          }
          os.put(data, key)
        }
      }
      tx.oncomplete = resolve
      tx.onabort = () =>
        reject(
          Error(
            conflict
              ? 'Данные изменились в другой вкладке. Обновите страницу.'
              : 'Не удалось сохранить. Проверьте свободное место.',
          ),
        )
    })
  }
  function save(action, key = 'active', snapshot = structuredClone) {
    if (!pending++) window.addEventListener('beforeunload', leaving)
    const operation = busy.then(async () => {
      const before = action || key === 'active' ? snapshot(db) : db
      try {
        let result = action?.()
        if (key === 'active') db.revision = version + 1
        await write(key, db)
        if (key === 'active') version = db.revision
        return result
      } catch (e) {
        db = before
        throw e
      }
    })
    busy = operation
      .catch(() => {})
      .finally(() => {
        if (!--pending) window.removeEventListener('beforeunload', leaving)
      })
    return operation
  }
  // Mark changes replace one entry and append ledger/SMS rows. Existing rows are immutable.
  // Keep the same revision check and transaction while avoiding a clone of unrelated text.
  function saveMark(x, d, value) {
    return save(() => record(x, d, value), 'active', data => ({
      ...data, marks: { ...data.marks }, ledger: data.ledger.slice(),
      ...(data.smsUnread ? { smsUnread: data.smsUnread.slice() } : {}),
    }))
  }
  return {
    open,
    read,
    save,
    saveMark,
    flush: () => busy,
    get local() {
      return local
    },
  }
})()
