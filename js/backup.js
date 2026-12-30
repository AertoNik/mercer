'use strict'
// Original dollar prices are valid only for past purchases. Preserve the recorded debit.
const previousPrices = {
  compact: [8000, 149],
  onyx: [25000, 249],
  titanium: [48000, 349],
  prestige: [75000, 399],
  revolve: [120000, 449],
  platinum: [200000, 499],
  tone: [500],
  wall: [1000],
  waves: [1200],
  tower: [1800],
  eclipse: [2200],
  walnut: [3500],
  claret: [4200],
  slate: [5500],
  light: [2500],
  amber: [2500],
  polar: [2500],
  theme: [5000],
  forest: [5000],
  silver: [3000],
  card: [10000],
  platinumCard: [17500],
  blackCard: [25000],
  imperial: [45000],
  chairman: [85000],
  blueSteel: [14000],
  copper: [32000],
  gold: [500000],
}
// Validate references and replay account transitions in isolation before import.
function validate(data) {
  const check = (ok) => {
    if (!ok) throw Error('Повреждённая или несовместимая копия MERCER')
  }
  const obj = (v) => v && typeof v === 'object' && !Array.isArray(v)
  const arr = Array.isArray,
    num = Number.isFinite,
    int = Number.isSafeInteger
  const cash = (v) => int(v) && v >= 0 && v <= 1e9
  const str = (v) => typeof v === 'string',
    bool = (v) => typeof v === 'boolean'
  const validDay = (d) =>
    str(d) && /^\d{4}-\d\d-\d\d$/.test(d) && day(date(d)) === d && d >= '1900' && d < '2200'
  const category = (i) => int(i) && i >= 0 && i < data.categories.length
  const days = (a) => arr(a) && a.every((n) => int(n) && n >= 0 && n < 7)
  const has = (o, k) => str(k) && Object.hasOwn(o, k)
  check(obj(data) && data.version === 1 && int(data.revision) && validDay(data.created))
  for (let key of ['items', 'notes', 'diary', 'metrics', 'ledger', 'rewards', 'categories'])
    check(arr(data[key]))
  check(data.categories.length >= 6 && data.categories.every(str) && obj(data.marks))
  check(data.starter === undefined || data.starter === 'metro')
  const settings = data.settings
  check(
    obj(settings) &&
      Object.keys(defaultSettings).every((k) => typeof settings[k] === typeof defaultSettings[k]),
  )
  check(
    has(phoneNames, settings.phone) &&
      [0.5, 0.7, 1, 2].includes(settings.difficulty) &&
      ['min', 'low', 'medium', 'high', 'auto', 'flat'].includes(settings.quality) &&
      ['auto', ...Object.keys(phoneNames)].includes(settings.profile),
  )
  check(
    ['24', '12'].includes(settings.format) &&
      ['short', 'numeric'].includes(settings.date) &&
      [settings.mechanics, settings.volume, settings.signals].every((v) => int(v) && v >= 0 && v <= 100),
  )
  if (settings.payMode !== undefined) check(['auto','manual'].includes(settings.payMode))
  if (settings.wakeMode !== undefined) check(['daily', 'startup'].includes(settings.wakeMode))
  if (settings.interfaces !== undefined)
    check(
      obj(settings.interfaces) &&
        !arr(settings.interfaces) &&
        Object.entries(settings.interfaces).every(
          ([id, mode]) => has(phoneNames, id) && ['classic', 'native'].includes(mode),
        ),
    )
  const seen = new Set(),
    refs = new Map(),
    items = new Map(),
    purchases = new Set()
  for (let list of [data.items, data.notes, data.diary, data.metrics, data.ledger, data.rewards])
    for (let x of list) {
      check(obj(x) && str(x.id) && /^[a-f0-9]{32}$/.test(x.id) && !seen.has(x.id))
      seen.add(x.id)
      if (list !== data.rewards) check(validDay(x.date))
    }
  for (let x of data.items) {
    check(
      str(x.name) &&
        category(x.category) &&
        bool(x.removed) &&
        cash(x.price) &&
        num(x.goal) &&
        x.goal > 0 &&
        has(repeats, x.repeat) &&
        days(x.days),
    )
    if (x.payPlan !== undefined) check(x.price === PayScale.base(x.payPlan))
    check(!('skipped' in x) || (arr(x.skipped) && x.skipped.every(validDay)))
    check(['habit', 'task'].includes(x.kind))
    items.set(x.id, x)
    // Tasks saved before 2.1.3 have neither field. Resolve their icon without rewriting the record.
    if (x.kind === 'habit' || 'icon' in x || 'color' in x)
      check(HabitIcons.valid(x.icon) && str(x.color) && /^#[\da-f]{6}$/i.test(x.color))
    if (x.kind === 'habit') {
      check(
        (x.description === undefined || str(x.description)) &&
          has(units, x.unit) &&
          str(x.custom),
      )
      check(
        arr(x.rules) &&
          x.rules.length &&
          x.rules.every((r) => obj(r) && validDay(r.from) && days(r.days) && bool(r.paused)),
      )
    } else
      check(
        str(x.description) && str(x.time) && ['high', 'normal', 'low'].includes(x.priority) && x.goal === 1,
      )
  }
  for (const list of [data.notes, data.diary]) for (const x of list) {
    check(
      str(x.title) &&
        str(x.body) &&
        bool(x.pin) &&
        int(x.updated) &&
        arr(x.list) &&
        x.list.every((l) => obj(l) && bool(l.checked) && str(l.text)),
    )
    if (list === data.diary)
      check(x.type === 'diary' && moods.includes(x.mood) && [x.good, x.improve, x.tomorrow].every(str))
    else check(['note', 'list'].includes(x.type))
  }
  for (let x of data.metrics) check(str(x.name) && num(x.value))
  for (let x of data.rewards) check(str(x.name) && cash(x.price))
  const market = MarketBook.blank()
  const securities = Securities.blank(data)
  if (data.favorites !== undefined)
    check(
      arr(data.favorites) &&
        new Set(data.favorites).size === data.favorites.length &&
        data.favorites.every((id) => MarketData.byId.has(id)),
    )
  // Replay eligibility at the moment of each payment, including pre-2.1 history.
  const rates = new Map(),
    activeDates = new Map()
  let level = 0,
    salary = 0,
    currentPlan = false,
    balance = 0
  for (let l of data.ledger) {
    check(str(l.title) && str(l.time) && num(Date.parse(l.time)) && int(l.amount) && str(l.ref))
    if (Securities.accepts(l.type)) {
      try {
        Securities.apply(securities, l, balance, true)
      } catch {
        check(false)
      }
    } else if (MarketBook.accepts(l.type)) {
      try {
        MarketBook.apply(market, l, balance, true)
      } catch {
        check(false)
      }
    } else if (l.type === 'promotion') {
      level++
      check(level < ranks.length && l.ref === 'rank' + level)
      if (l.scale === undefined) check(!currentPlan && l.amount === level * 50000)
      else {
        currentPlan = true
        check([0.5, 0.7, 1, 2].includes(l.scale) && l.amount === rankBonus(level))
        const [cost, active] = threshold(level, l.scale)
        check(salary >= cost && activeDates.size >= active)
      }
    } else if (l.type === 'purchase') {
      check(
        has(goods, l.ref) &&
          !bundled(l.ref) &&
          !purchases.has(l.ref) &&
          (l.amount === -goods[l.ref][2] * 100 ||
            (has(previousPrices, l.ref) && previousPrices[l.ref].includes(-l.amount / 100))) &&
          balance >= -l.amount,
      )
      purchases.add(l.ref)
    } else if (l.type === 'reward') check(cash(-l.amount) && balance >= -l.amount)
    else {
      const id = l.ref.slice(0, 32)
      check(items.has(id) && l.ref === id + '_' + l.date)
      if (l.type === 'undo') {
        check(refs.get(l.ref) === -l.amount)
        refs.delete(l.ref)
        const left = activeDates.get(l.date) - 1
        if (left) activeDates.set(l.date, left)
        else activeDates.delete(l.date)
      } else {
        check(items.get(id).kind === l.type && !refs.has(l.ref))
        if (l.base === undefined && l.rate10 === undefined) check(!currentPlan && cash(l.amount))
        else {
          currentPlan = true
          check(cash(l.base) && l.rate10 === (rates.get(l.ref) ?? ranks[level][4]))
          check(l.amount === payCents(l.base, l.rate10))
        }
        rates.set(l.ref, l.rate10 ?? 10)
        activeDates.set(l.date, (activeDates.get(l.date) || 0) + 1)
        refs.set(l.ref, l.amount)
      }
      salary += l.amount
      check(int(salary))
    }
    balance += l.amount
    check(int(balance))
  }
  for (const [key, m] of Object.entries(data.marks)) {
    check(
      obj(m) &&
        validDay(m.date) &&
        items.has(m.id) &&
        m.id + '_' + m.date === key &&
        str(m.name) &&
        category(m.category) &&
        bool(m.done) &&
        (m.unit === undefined || (has(units, m.unit) && str(m.custom))) &&
        num(m.value) &&
        m.value > 0 &&
        int(m.amount) &&
        m.amount >= 0,
    )
    if (m.done) {
      check(refs.get(key) === m.amount)
      refs.delete(key)
    } else check(m.amount === 0)
  }
  data = migrateHandset(data)
  check(!refs.size && owns(data.settings.phone, data))
  if (data.smsUnread !== undefined) {
    const ids = new Set(data.ledger.map((l) => l.id))
    check(
      arr(data.smsUnread) &&
        new Set(data.smsUnread).size === data.smsUnread.length &&
        data.smsUnread.every((id) => ids.has(id)),
    )
  }
  const activeCategories = new Set()
  for (const [k, [category]] of Object.entries(goods)) {
    if (phoneNames[k] || !Object.hasOwn(settings, k)) continue
    check(bool(settings[k]))
    if (!settings[k]) continue
    check(purchases.has(k) && !activeCategories.has(category))
    activeCategories.add(category)
  }
  if (data.savingGoal !== undefined) {
    const g = data.savingGoal
    check(obj(g) && Object.keys(g).length === 2 && !!Goals.resolve(data, g, market))
  }
  return data
}
const encoder = new TextEncoder(),
  decoder = new TextDecoder()
function as64(bytes) {
  let s = ''
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return btoa(s)
}
const from64 = (s) => Uint8Array.from(atob(s), (v) => v.charCodeAt(0))
async function cryptKey(password, salt) {
  if (!crypto.subtle) throw Error('Шифрование доступно в защищённом контексте.')
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    key,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}
async function pack(password) {
  if (!password) return JSON.stringify(db)
  let salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12))
  let key = await cryptKey(password, salt)
  let bytes = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(JSON.stringify(db)))
  return JSON.stringify({
    format: 'MERCER-AES-1',
    salt: as64(salt),
    iv: as64(iv),
    payload: as64(new Uint8Array(bytes)),
  })
}
async function unpack(input, password) {
  try {
    let obj = JSON.parse(input)
    if (obj.format === 'MERCER-AES-1') {
      let key = await cryptKey(password, from64(obj.salt))
      let bytes = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: from64(obj.iv) },
        key,
        from64(obj.payload),
      )
      obj = JSON.parse(decoder.decode(bytes))
    }
    return validate(obj)
  } catch {
    throw Error('Неверный пароль, версия или повреждённая копия. Данные не изменены.')
  }
}
async function zip(data, decode = false) {
  if (!window.CompressionStream) throw Error('В этом браузере используйте файл JSON.')
  const stream = new Blob([data])
    .stream()
    .pipeThrough(decode ? new DecompressionStream('gzip') : new CompressionStream('gzip'))
  const reader = stream.getReader(),
    chunks = []
  let size = 0
  while (true) {
    let { value, done } = await reader.read()
    if (done) break
    if ((size += value.byteLength) > 33554432) {
      await reader.cancel()
      throw Error('Используйте экспорт в файл.')
    }
    chunks.push(value)
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer())
}
async function copyString(str) {
  try {
    await navigator.clipboard.writeText(str)
    toast('Скопировано')
    return true
  } catch {
    let t = document.createElement('textarea')
    t.value = str
    page.prepend(t)
    t.focus()
    t.select()
    toast('Выделенный текст можно скопировать вручную')
  }
}
// This device's reminder is independent of the portable profile and the recovery snapshot.
const BackupReminder = (() => {
  const key = 'mercer-2005-v1.backupReminder'
  const labels = { file: 'Запрошен экспорт JSON', local: 'Локальная копия', code: 'Код скопирован' }
  let memory
  function stamp(kind = '') {
    memory = { date: today(), kind }
    try { localStorage.setItem(key, JSON.stringify(memory)) } catch {}
    return memory
  }
  function read() {
    let v = memory
    try { v = JSON.parse(localStorage.getItem(key)) || v } catch {}
    if (!v || typeof v.date !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(v.date) ||
        day(date(v.date)) !== v.date || v.date > today() ||
        !(v.kind === '' || Object.hasOwn(labels, v.kind))) return stamp()
    return v
  }
  function refresh() {
    const hint = page.querySelector('[data-backup-hint]')
    if (!hint) return
    const { date: d, kind } = read()
    const due = today() >= shift(d, 14)
    const last = kind ? labels[kind] + ' · ' + d.split('-').reverse().join('.') : ''
    const reminder = kind ? 'Пора обновить копию' : 'Пора сделать резервную копию'
    hint.textContent = hint.closest('button') ? (due ? reminder : '') :
      [last, due ? reminder : ''].filter(Boolean).join(' · ')
    hint.hidden = !hint.textContent
  }
  function record(kind) {
    stamp(kind)
    refresh()
  }
  window.addEventListener('storage', e => { if (e.key === key) refresh() })
  return { init: read, record, refresh }
})()
function fileExport(str) {
  let link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([str], { type: 'application/json' }))
  link.download = 'MERCER_BACKUP_' + today() + '.json'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
function previewSave(data) {
  const v = totals(data),
    book = MarketBook.read(data)
  const portfolio = Securities.preview(data)
  const expiring = [...book.active.values()].filter((c) => today() >= c.until)
  const refunds = expiring.reduce((sum, c) => sum + c.deposit, 0)
  go('restore', {
    data,
    summary: `<div class="pad"><h3>Проверка копии</h3>${split('Задачи', data.items.filter((x) => x.kind === 'task' && !x.removed).length)}${split('Привычки', data.items.filter((x) => x.kind === 'habit' && !x.removed).length)}${split('Заметки и дневник', data.notes.length + data.diary.length)}${split('Баланс', money(v.balance + refunds + portfolio.change))}${portfolio.total ? split('Акции, заявки и вклады', money(portfolio.total)) : ''}${split('Должность', ranks[v.level][1])}${book.owned.size ? split('Имущество', book.owned.size) : ''}${book.active.size ? split('Действующие договоры', book.active.size - expiring.length) : ''}${expiring.length ? '<p>При восстановлении закроются истёкшие договоры (' + expiring.length + '). Возврат залогов учтён в балансе.</p>' : ''}<p>Восстановление полностью заменит текущие записи. Перед заменой сохраните их в отдельный файл.</p>${act('Скачать текущие данные', 'export')}${act('Заменить данные', 'replace', 'btn danger')}</div>`,
  })
}
function storageView() {
  layout(
    'MERCER Backup',
    `<div class="pad"><small>Записи хранятся на этом устройстве. Очистка данных сайта может удалить прогресс. Скачивайте копии регулярно.</small><small data-backup-hint hidden></small>${input('Пароль для файла и кода (необязательно)', 'password', '', 'password', 'autocomplete="off"')}<small>Без пароля данные не зашифрованы. Восстановить забытый пароль невозможно.</small>${act('Скачать копию JSON', 'export', 'btn primary')}${act('Импорт из файла', 'import')}<details><summary>Код переноса</summary>${area('Для больших архивов выберите файл.', 'code')}<div class="flex">${act('Копировать код', 'code')}${act('Прочитать', 'decode')}</div></details>${act('Создать локальную копию', 'snap')}${act('Восстановить локальную копию', 'local')}<small>Одна дополнительная копия в этом браузере, без пароля. Следующая запись заменит предыдущую.</small>${act('Полный сброс', 'reset', 'btn danger')}</div>`,
    'Экспорт',
    'export',
  )
  BackupReminder.refresh()
}
function settingsView(h) {
  const s = db.settings
  if (h.id === 'settings') {
    layout(
      'Настройки',
      `<div class="pad">${Object.entries({
        profile: 'Профиль и карьера',
        phone: 'Телефон и графика',
        audio: 'Звук и вибрация',
        data: 'Данные и резервные копии',
        sms: 'SMS-сообщения',
        shop: 'MERCER Boutique',
      })
        .map(([id, v]) => (id === 'sms' ? Inbox.button() : act(v + '  ›' + (id === 'data' ? '<small data-backup-hint hidden></small>' : ''), 'go:' + id)))
        .join(
          '',
        )}${act('Показать весь телефон', 'wide')}${act('Закрыть телефон', 'close', 'btn primary')}<small>MERCER OS 3.0.3 · Executive Edition · ${phoneNames[s.phone]}<br>Индикаторы сети и заряда декоративные. Цифры 1–9 открывают разделы. Повторное нажатие Enter пропускает анимацию.</small></div>`,
      'Профиль',
      'go:profile',
    )
    BackupReminder.refresh()
    return
  }
  if (h.id === 'data') return storageView()
  if (h.id === 'restore') return layout('Импорт', h.summary, 'Отмена', 'back')
  let out = '',
    name = ''
  if (h.id === 'profile') {
    name = 'Профиль'
    out =
      input('Имя', 'first', s.first, 'text', 'maxlength="32"') +
      input('Фамилия', 'last', s.last, 'text', 'maxlength="32"') +
      select('Время', 'format', { 12: '12 часов', 24: '24 часа' }, s.format) +
      select('Дата', 'date', { short: 'День недели и месяц', numeric: 'ДД.ММ.ГГГГ' }, s.date) +
      select('Система оплаты труда', 'payMode', {
        auto: 'Корпоративная · расчёт',
        manual: 'Свободная · ручной ввод',
      }, s.payMode || 'auto') +
      '<small>Для задач и привычек. Смена режима сохраняет прежние суммы и выплаты.</small>' +
      select(
        'Условия повышения',
        'difficulty',
        new Map([
          [0.5, 'Легче · ×0,5'],
          [0.7, 'Сбалансированные · ×0,7'],
          [1, 'Обычные · ×1'],
          [2, 'Сложнее · ×2'],
        ]),
        s.difficulty,
      )
  } else if (h.id === 'phone') {
    name = 'Телефон'
    out =
      select(
        'Модель',
        'phone',
        Object.fromEntries(Object.entries(phoneNames).filter(([k]) => owns(k))),
        s.phone,
      ) +
      select(
        'Интерфейс этой модели',
        'interfaceMode',
        { native: 'Свой стиль телефона', classic: 'Стандартный · Executive V1' },
        s.interfaces?.[s.phone] || 'native',
      ) +
      select(
        'Качество графики',
        'quality',
        {
          auto: 'Автоматическое',
          high: 'Высокое',
          medium: 'Сбалансированное',
          low: 'Экономичное',
          min: 'Минимальное',
          flat: '2D без WebGL',
        },
        s.quality,
      ) +
      select(
        'При открытии',
        'wakeMode',
        { daily: 'Повседневный режим', startup: 'Фирменная заставка' },
        s.wakeMode || 'daily',
      ) +
      '<small>Если включена, заставка появится один раз после запуска MERCER.</small>'
    for (let [k, v] of Object.entries({
      auto: 'Приближать экран',
      reduce: 'Сократить анимации',
    }))
      out += check(v, k, s[k])
    out += act('Моя коллекция', 'go:collection') + act('MERCER Boutique', 'go:shop')
  } else if (h.id === 'audio') {
    name = 'Звук'
    out =
      check('Без звука', 'mute', s.mute) +
      select('Звуковой профиль', 'profile', { auto: 'Модель телефона', ...phoneNames }, s.profile)
    for (let [k, v] of Object.entries({
      volume: 'Общая громкость',
      mechanics: 'Механика',
      signals: 'Сигналы',
    }))
      out += input(v, k, s[k], 'range', 'min="0" max="100"')
    if (navigator.vibrate) out += check('Вибрация', 'vibration', s.vibration)
    out += act('Прослушать', 'listen')
  }
  layout(
    name,
    '<form>' + out + '<button class="btn primary">Сохранить</button></form>',
    'Сохранить',
    'submit',
  )
  if (h.id === 'phone') {
    const { phone, interfaceMode } = page.querySelector('form').elements
    const draft = { ...s.interfaces }
    interfaceMode.onchange = () => {
      draft[phone.value] = interfaceMode.value
    }
    phone.onchange = () => {
      interfaceMode.value = draft[phone.value] || 'native'
    }
  }
}
const pass = () => page.querySelector('[name=password]')?.value || ''
$('#import').onchange = (e) => {
  const f = e.target.files[0]
  e.target.value = ''
  if (f) run(async () => previewSave(await unpack(await f.text(), pass())))
}
async function settingsAction(a) {
  switch (a) {
    case 'listen': {
      let old = db.settings
      db.settings = valuesFrom(page.querySelector('form'))
      try {
        const id = db.settings.profile === 'auto' ? db.settings.phone : db.settings.profile
        Sound.play(
          ['onyx', 'titanium'].includes(id)
            ? 'slide'
            : id === 'revolve'
              ? 'spin'
              : id === 'prestige'
                ? 'wake'
                : 'open',
        )
        if (db.settings.wakeMode === 'startup') Sound.play('boot')
      } finally {
        db.settings = old
      }
      break
    }
    case 'export':
      fileExport(await pack(pass()))
      BackupReminder.record('file')
      break
    case 'import':
      $('#import').click()
      break
    case 'code': {
      const code = 'M1.' + as64(await zip(await pack(pass())))
      page.querySelector('[name=code]').value = code
      if (await copyString(code)) BackupReminder.record('code')
      break
    }
    case 'decode': {
      try {
        const code = page.querySelector('[name=code]').value.trim()
        if (!code.startsWith('M1.')) throw Error()
        previewSave(await unpack(decoder.decode(await zip(from64(code.slice(3)), true)), pass()))
      } catch {
        throw Error('Проверьте код и пароль. Данные не изменены.')
      }
      break
    }
    case 'snap':
      await Store.save(null, 'backup')
      BackupReminder.record('local')
      toast('Копия сохранена в этом браузере')
      break
    case 'local': {
      let data = await Store.read('backup')
      if (!data) throw Error('Локальная копия ещё не создана')
      previewSave(validate(data))
      break
    }
    case 'replace':
      if (confirm('Заменить текущие данные проверенной копией?')) {
        const snapshot = validate(here().data)
        await Store.save(() => {
          db = snapshot
          MarketBook.settle()
          Securities.settle()
        })
        BackupReminder.record()
        home()
        rephone()
        toast('Прогресс восстановлен')
      }
      break
    case 'reset':
      if (
        confirm('Удалить все данные MERCER на этом устройстве?') &&
        confirm('Локальная копия тоже будет удалена. Продолжить?')
      ) {
        await Store.save(() => {
          db = empty()
        })
        await Store.save(null, 'backup')
        BackupReminder.record()
        home()
        rephone()
      }
      break
  }
}
function valuesFrom(form) {
  let values = { ...db.settings }
  for (let el of form.elements) {
    if (!el.name) continue
    // Keep the legacy flag in sync for older readers of the export.
    if (el.name === 'wakeMode') values.intro = el.value === 'startup'
    if (el.name === 'interfaceMode') {
      values.interfaces = { ...values.interfaces, [form.elements.phone.value]: el.value }
      continue
    }
    values[el.name] =
      el.type === 'checkbox' ? el.checked : typeof values[el.name] === 'number' ? Number(el.value) : el.value
  }
  return values
}
async function settingsSubmit(form) {
  let settings = valuesFrom(form)
  const msg = await Store.save(() => {
    const previous = db.settings.difficulty
    Object.assign(db.settings, settings)
    return previous !== db.settings.difficulty ? promote() : ''
  })
  if (here().id === 'phone') rephone()
  Sound.play(msg ? 'promotion' : 'save')
  back()
  if (msg) smsNotice('MERCER HR', msg)
  else toast('Настройки сохранены')
}
