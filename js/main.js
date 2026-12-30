'use strict'
const names = [
  'Задачи',
  'Привычки',
  'Календарь',
  'Заметки',
  'Статистика',
  'Дневник',
  'Банк',
  'Карьера',
  'Настройки',
]
const routes = ['task', 'habit', 'calendar', 'note', 'stats', 'diary', 'bank', 'career', 'settings']
const icons = names.map((_, i) => {
  const img = new Image()
  img.alt = ''
  img.src = window.localIcons?.[i] || './assets/icons/' + i + '.svg'
  return img
})
const page = $('#page')
let path = [{ id: 'home' }],
  selected = 0,
  toastTimer,
  footerAction,
  working = false,
  autosaving = Promise.resolve()
const here = () => path[path.length - 1]
const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const act = (s, id, cls = 'btn', extra = '') =>
  `<button type="button" class="${cls}" data-a="${esc(id)}" ${extra}>${s}</button>`
const title = (s) => `<div class="caption">${s}</div>`
const emptyMsg = (s) => `<div class="empty">${s}</div>`
const input = (s, k, v = '', type = 'text', attr = '') =>
  `<label>${s}<input type="${type}" name="${k}" value="${esc(v)}" ${attr}></label>`
const fieldDate = (k, d, s = 'Дата', extra = '') =>
  input(s, k, d, 'date', 'required min="1900-01-01" max="2199-12-31" ' + extra)
const area = (s, k, v = '', cls = '') =>
  `<label class="${cls === 'big' ? 'editor' : ''}">${s}<textarea name="${k}" class="${cls}">${esc(v)}</textarea></label>`
const select = (s, k, options, v) =>
  `<label>${s}<select name="${k}">${(options instanceof Map ? [...options] : Object.entries(options))
    .map(([a, b]) => `<option value="${esc(a)}" ${String(v) === a ? 'selected' : ''}>${esc(b)}</option>`)
    .join('')}</select></label>`
const check = (s, k, v) => `<label><input type="checkbox" name="${k}" ${v ? 'checked' : ''}>${esc(s)}</label>`
const tabs = (options, key, value) =>
  `<div class="strip">${Object.entries(options)
    .map(([id, s]) => act(s, key + ':' + id, id == value ? 'on' : ''))
    .join('')}</div>`
const split = (s, n) => `<div class="between"><span>${s}</span><b>${n}</b></div>`
// Keep long archives small in the DOM. Filtering and totals always use the full dataset.
function archiveRows(items, draw) {
  const limit = 40
  if (items.length <= limit) return items.map(draw).join('')
  const h = here(), pages = Math.ceil(items.length / limit)
  const i = h.archive = Math.min(h.archive || 0, pages - 1)
  const options = Array.from({ length: pages }, (_, n) =>
    `<option value="${n}" ${n === i ? 'selected' : ''}>${n * limit + 1}–${Math.min(items.length, (n + 1) * limit)} из ${items.length}</option>`)
  const arrow = (text, n, label) => act(text, 'archive:' + n, 'btn',
    `aria-label="${label}" ${n < 0 || n >= pages ? 'disabled' : ''}`)
  return `<div class="archiveNav">${arrow('‹', i - 1, 'Предыдущая страница')}
    <select name="archivePage" aria-label="Страница списка">${options.join('')}</select>
    ${arrow('›', i + 1, 'Следующая страница')}</div>` +
    items.slice(i * limit, (i + 1) * limit).map(draw).join('') +
    (i + 1 < pages ? act('Далее ›', 'archive:' + (i + 1), 'btn archiveNext') : '')
}
function archivePage(n) {
  const h = here()
  h.archive = Math.max(0, Number(n) || 0)
  h.scroll = 0
  render()
  if (h.id === 'bank') page.querySelector('.archiveNav')?.scrollIntoView({ block: 'start' })
}
function toast(s, t = 2700) {
  clearTimeout(toastTimer)
  $('#toast').classList.remove('smsNotice', 'daySummary')
  $('#toast').textContent = s
  toastTimer = setTimeout(() => ($('#toast').textContent = ''), t)
}
// Simulated SMS. Stored messages are rendered from their original transactions.
const envelope = `<svg class="smsIcon" viewBox="0 0 24 18" aria-hidden="true" shape-rendering="crispEdges">
<path fill="#122234" d="M0 1H24V18H0Z"/><path fill="#e9a537" d="M1 2H23V17H1Z"/>
<path fill="#ffdf83" d="M1 3L12 11L23 3V16H1Z"/><path fill="#fff4be" d="M1 2H23L12 11Z"/>
<path fill="none" stroke="#8b5517" d="M1 3L12 11L23 3M1 16L9 9M15 9L23 16"/>
<path stroke="#fffdea" d="M1 2H23"/></svg>`
function smsNotice(sender, message) {
  const now = new Date()
  toast('', 3800)
  const box = $('#toast')
  box.classList.add('smsNotice')
  box.innerHTML = `<div class="smsHead">${envelope}<b>Новое SMS</b><time>${pad(now.getHours())}:${pad(now.getMinutes())}</time></div>
    <div class="smsBody"><div class="smsFrom">От кого <b>${esc(sender)}</b></div><div class="smsText">${esc(message)}</div></div>`
}
function smsReceipt(l, sender, message) {
  const d = new Date(l.time)
  const stamp =
    pad(d.getDate()) +
    '.' +
    pad(d.getMonth() + 1) +
    '.' +
    pad(d.getFullYear()) +
    ' ' +
    pad(d.getHours()) +
    ':' +
    pad(d.getMinutes())
  return `<article class="receipt smsReceipt"><div class="smsHead">${envelope}<b>${esc(sender)}</b><time>${stamp}</time></div><p>${esc(message)}</p></article>`
}

function fail(e) {
  if (!(e instanceof Error) || e instanceof TypeError) console.error(e)
  Sound.play('error')
  toast(e.message || 'Ошибка сохранения', 5000)
}
function showToday() {
  const v = coverInfo()
  const line = (name, group) =>
    `<div class="dayLine"><span>${name}</span><progress max="${group.total || 1}" value="${group.done}"></progress><b>${group.done} / ${group.total}</b></div>`
  toast('', 4000)
  const box = $('#toast')
  box.classList.add('daySummary')
  const caption = !v.total
    ? 'План пуст'
    : v.done === v.total
      ? 'Всё выполнено'
      : 'Осталось: ' + (v.total - v.done)
  box.innerHTML = `<div class="smsHead"><b>Сегодня</b><time>${caption}</time></div>${line('Задачи', v.task)}${line('Привычки', v.habit)}`
}
function header() {
  let v = coverInfo()
  $('header').innerHTML =
    `<span><i aria-hidden="true" class="signal"></i><b>MERCER</b></span><span>${Inbox.indicator()}<button type="button" class="todayCount" data-a="showToday" aria-label="Сегодня выполнено ${v.done} из ${v.total}. Задачи и привычки" title="План на сегодня">✓ ${v.done}/${v.total}</button></span><span>${v.time}${db.settings.format === '12' ? (new Date().getHours() < 12 ? ' AM' : ' PM') : ''}<i class="battery" aria-hidden="true"></i></span>`
  Catalog.decorate(here().prefs || db.settings)
  document.body.classList.toggle('platinum', document.body.dataset.phone === 'platinum')
  document.body.classList.toggle('burgundy', db.settings.theme)
  document.body.classList.toggle('reduce', db.settings.reduce)
}
function layout(heading, html, center = 'Выбрать', action = 'first', sub = '') {
  header()
  footerAction = action
  $('#title').innerHTML = '<span>' + esc(heading) + '</span><small>' + esc(sub) + '</small>'
  page.className = here().id === 'home' ? 'menu' : ''
  page.innerHTML = html
  $('footer').innerHTML =
    act('Меню', 'home', '') +
    act(center, 'center', '') +
    act('Назад', 'back', '', 'aria-label="' + (path.length === 1 ? 'Назад · весь телефон' : 'Назад') + '"')
  page.scrollTop = here().scroll || 0
}
function go(id, extra = {}) {
  toast('')
  here().scroll = page.scrollTop
  path.push({ id, ...extra })
  render()
}
function home() {
  toast('')
  path = [{ id: 'home' }]
  render()
}
function back() {
  Sound.play('back')
  if (path.length > 1) {
    path.pop()
    render()
  } else Phone.transition(Phone.flat ? 'close' : 'out')
}
function refresh() {
  here().scroll = page.scrollTop
  render()
}
function render() {
  const h = here()
  const i = routes.indexOf(h.id)
  if (i >= 0) selected = i
  if (h.id === 'home') {
    layout(
      'Главное меню',
      `<div class="grid">${names.map((s, i) => act(`<span>${s}</span>`, 'go:' + routes[i], i === selected ? 'selected' : '')).join('')}</div><div class="menuLine">${esc(new Date().toLocaleDateString('ru', { weekday: 'long', day: 'numeric', month: 'long' }))}</div>`,
      'Выбрать',
      'select',
      phoneNames[db.settings.phone],
    )
    page.querySelectorAll('.grid button').forEach((b, i) => b.prepend(icons[i]))
  } else if (!Inbox.view(h) && !Catalog.view(h) && !organizerView(h) && !financeView(h)) settingsView(h)
}
function choose(k) {
  if (k === 'menu' || k === '0') path = [{ id: 'home' }]
  else {
    const ix = /^[1-9]$/.test(k) ? +k - 1 : selected
    path = [{ id: 'home' }, { id: routes[ix] }]
  }
}
function highlight(n) {
  selected = (selected + n + 9) % 9
  Sound.play('nav')
  document.querySelectorAll('.grid button').forEach((b, i) => b.classList.toggle('selected', i === selected))
}
async function dispatch(key) {
  let [a, b, c] = key.split(':')
  if (a === 'showToday') return showToday()
  if (a === 'center') return dispatch(footerAction)
  if (a === 'first') {
    page.querySelector('button,summary,input,textarea,select')?.click()
    return
  }
  if (
    here().id === 'write' &&
    here().failed &&
    ['home', 'back'].includes(a) &&
    !confirm('Последнее изменение не сохранилось. Выйти из редактора?')
  )
    return
  if (a === 'home') return home()
  if (a === 'back') return back()
  if (a === 'archive') return archivePage(b)
  if (a === 'select') return go(routes[selected])
  if (a === 'go') return go(b)
  if (a === 'submit') {
    page.querySelector('form').requestSubmit()
    return
  }
  if (a === 'close') {
    path = [{ id: 'home' }]
    return Phone.transition('close')
  }
  if (a === 'wide') {
    if (Phone.flat) return toast('Обзор корпуса доступен в режиме WebGL.')
    path = [{ id: 'home' }]
    return Phone.transition('out')
  }
  if (await Inbox.handle(a, b)) return
  if (await Catalog.handle(a, b, c)) return
  if (await organizerAction(a, b, c)) return
  if (await financeAction(a, b, c)) return
  await settingsAction(a, b, c)
}
async function run(fn) {
  if (working) return
  working = true
  try {
    await autosaving
    await fn()
  } catch (err) {
    fail(err)
  } finally {
    working = false
  }
}
$('#work').onclick = (e) => {
  const btn = e.target.closest('button[data-a]')
  if (!btn) return
  Sound.unlock()
  const key = btn.dataset.a
  if (!['back', 'tick', 'leaf', 'folder', 'close'].includes((key === 'center' ? footerAction : key).split(':')[0]))
    Sound.play('confirm')
  if (key === 'center' && footerAction === 'submit') return page.querySelector('form').requestSubmit()
  run(() => dispatch(key))
}
page.onsubmit = (e) => {
  e.preventDefault()
  let form = e.target,
    f = new FormData(form)
  run(async () => {
    if (await organizerSubmit(form, f)) return
    if (await financeSubmit(form, f)) return
    await settingsSubmit(form, f)
  })
}
page.oninput = (e) => {
  if (e.target.closest('.ssForm')) return WallStreet.preview()
  const h = here()
  if (h.id === 'edit' && ['icon', 'color', 'name', 'unit', 'custom'].includes(e.target.name))
    HabitIcons.preview(e.target.form)
  if (h.id === 'edit' && e.target.name === 'price') updatePayPreview(e.target)
  if (e.target.name === 'search') filterEntries(e.target.value)
  else if (h.id === 'write') saveText(e.target.form)
  if (e.target.name === 'repeat') $('#customDays').hidden = e.target.value !== 'custom'
}
page.onchange = (e) => {
  if (e.target.name === 'archivePage') return archivePage(e.target.value)
  if (here().id === 'edit' && e.target.name === 'iconSet') {
    for (const grid of page.querySelectorAll('.habitChoices[data-set]'))
      grid.hidden = grid.dataset.set !== e.target.value
    return
  }
  if (here().id === 'edit' && e.target.closest('.payScale')) return quotePay(e.target.form)
  if (e.target.name === 'smsSender') {
    Object.assign(here(), { sender: e.target.value, index: 0, scroll: 0 })
    render()
    return
  }
  if (e.target.name === 'category') {
    const el = page.querySelector('[name=newCategory]')
    const add = e.target.value === 'add'
    el.closest('div').hidden = !add
    el.required = add
    if (add) el.focus()
    return
  }
  if (Market.change(e.target)) return
  if (e.target.name === 'filterGoods') {
    here().filter = e.target.value
    here().scroll = 0
    render()
    return
  }
  if (e.target.name === 'jump') {
    if (!validDay(e.target.value)) {
      e.target.value = here().day
      return toast('Проверьте дату и год от 1900 до 2199')
    }
    here().day = e.target.value
    refresh()
  }
}
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input,select,textarea,[contenteditable]'))
    return
  const k = e.key
  if (Phone.view !== 'focus') {
    if (Phone.testing && e.target.closest('nav')) return
    if (k === ' ' || k === 'Enter') e.preventDefault()
    Phone.key(k)
    return
  }
  if (here().id === 'passport' && ['ArrowLeft', 'ArrowRight'].includes(k)) {
    e.preventDefault()
    return run(() => Passport.turn(k === 'ArrowRight' ? 'next' : 'prev'))
  }
  if (k === 'Escape') return run(() => dispatch('back'))
  if (k === 'Enter' && e.target.closest('button,summary')) return
  if (/^[1-9]$/.test(k)) {
    choose(k)
    render()
    return
  }
  if (here().id === 'home') {
    if (k.startsWith('Arrow')) {
      e.preventDefault()
      highlight({ ArrowUp: -3, ArrowLeft: -1, ArrowDown: 3, ArrowRight: 1 }[k])
      page.querySelector('.selected')?.focus()
    }
    if (k === 'Enter') go(routes[selected])
  } else if (k === 'Enter') $('footer button:nth-child(2)').click()
  else if (k === 'ArrowDown' || k === 'ArrowUp') {
    let items = [...page.querySelectorAll('button,summary,input,select,textarea')].filter(
      (el) => el.offsetHeight,
    )
    let j = items.indexOf(document.activeElement)
    if (items.length) {
      e.preventDefault()
      items[(j + (k === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus()
    }
  }
})
function rephone() {
  const s = db.settings
  Phone.load(s.phone, s, false)
  header()
}
async function boot() {
  try {
    await Store.open()
    BackupReminder.init()
    await Securities.sync()
    await MarketBook.sync()
  } catch (e) {
    fail(e)
    return
  }
  await Phone.init({
    settings: db.settings,
    status: coverInfo,
    icons,
    selected: () => selected,
    select: highlight,
    choose,
    show: render,
    sound: Sound.play,
    unlock: Sound.unlock,
    volume: (n) =>
      Store.save(() => {
        db.settings.volume = Math.max(0, Math.min(100, db.settings.volume + n))
      })
        .then(() => toast('Громкость · ' + db.settings.volume + '%'))
        .catch(fail),
    exit() {
      Phone.resume()
      rephone()
    },
  })
  let d = today(),
    marketKey = Tape.session(Tape.now()).key,
    last = clock()
  async function tick() {
    if (document.hidden) return
    if (last !== clock() || today() !== d) {
      last = clock()
      if (Phone.view !== 'focus') Phone.paint()
      header()
      const ny = Tape.now(),
        key = Tape.session(ny).key
      const nyClock = $('#ssClock')
      if (nyClock) nyClock.textContent = 'NY ' + Tape.clock(ny)
      if (key !== marketKey || today() !== d) {
        try {
          const changed = await Securities.sync()
          marketKey = key
          if (
            (WallStreet.isPage(here()) && !page.querySelector('.ssForm')) ||
            (changed && ['bank', 'estate', 'sms', 'settings'].includes(here().id))
          )
            refresh()
        } catch (e) {
          fail(e)
          return
        }
      }
      if (today() !== d) {
        BackupReminder.refresh()
        try {
          await MarketBook.sync()
        } catch (e) {
          fail(e)
          return
        }
        if (
          ['task', 'habit', 'home', 'bank', 'stats', 'calendar', 'sms', 'settings', 'personnel'].includes(here().id) ||
          Market.isPage(here())
        )
          refresh()
      }
      d = today()
    }
  }
  setInterval(tick, 8000)
  document.addEventListener('visibilitychange', tick)
  if (Store.local) toast('Используется резервное хранилище браузера')
  if ('serviceWorker' in navigator && location.protocol !== 'file:' && isSecureContext)
    navigator.serviceWorker
      .register('./service-worker.js', { updateViaCache: 'none' })
      .catch((e) => console.warn(e))
}
// Safari reports keyboard resize and viewport pan separately. Apply one layout
// per frame and keep it through blur/focus pairs while the keyboard is visible.
let viewportFrame = 0, revealField = false
function viewport(e) {
  revealField ||= e.type === 'focusin' || e.type === 'resize'
  if (viewportFrame) return
  viewportFrame = requestAnimationFrame(() => {
    viewportFrame = 0
    const reveal = revealField
    revealField = false
    const v = window.visualViewport
    if (!v || Math.abs(v.scale - 1) > 0.01) return
    const frame = $('#work'), target = document.activeElement
    const editing = page.contains(target) && target.matches('input,textarea,select')
    const dock = v.height < innerHeight - 80 && (editing || frame.classList.contains('keyboard'))
    frame.classList.toggle('keyboard', dock)
    if (!dock) {
      frame.style.removeProperty('--visible-height')
      frame.style.removeProperty('--visible-top')
      return
    }
    frame.style.setProperty('--visible-height', Math.round(v.height) + 'px')
    frame.style.setProperty('--visible-top', Math.round(v.offsetTop) + 'px')
    if (!reveal || !editing) return
    const field = target.getBoundingClientRect(), area = page.getBoundingClientRect()
    if (field.top < area.top + 8 || field.height > area.height - 16)
      page.scrollTop += field.top - area.top - 8
    else if (field.bottom > area.bottom - 8)
      page.scrollTop += field.bottom - area.bottom + 8
  })
}
window.addEventListener('resize', viewport)
document.addEventListener('focusin', viewport)
window.visualViewport?.addEventListener('resize', viewport)
window.visualViewport?.addEventListener('scroll', viewport)
boot()
