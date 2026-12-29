'use strict'
// The catalogue is a view of the existing purchases. Old boolean selections stay valid.
const Catalog = (() => {
  const finishes = {
    metro: ['#102c53', '#29618b', '#ffdb91', 'Синий пластик · раскладушка'],
    executive: ['#102338', '#325878', '#bde6ff', 'Серебро · раскладушка'],
    compact: ['#0d2824', '#3c6858', '#cbf5b9', 'Перламутр · раскладушка'],
    onyx: ['#140e12', '#603038', '#ff958d', 'Чёрная сталь · слайдер'],
    titanium: ['#061b21', '#235662', '#86f1eb', 'Титан · слайдер'],
    prestige: ['#221914', '#694d32', '#ffe0a5', 'Кожа · моноблок'],
    revolve: ['#24170f', '#79442a', '#ffc07a', 'Графит · поворот на 180°'],
    platinum: ['#0f3057', '#467eb3', '#dcebff', 'Сапфир · раскладушка'],
  }
  const cards = {
    classic: ['Classic', '0125', '205', 'Графит с матовым покрытием'],
    silver: ['Sterling Silver', '0318', '372', 'Шлифованное серебро'],
    card: ['Private Gold', '1024', '625', 'Сатиновое золото'],
    platinumCard: ['Platinum', '0702', '584', 'Платина с холодным отливом'],
    blackCard: ['Black Reserve', '0088', '091', 'Чёрный титан и тиснение'],
    imperial: ['Imperial', '0512', '746', 'Бордовая эмаль и золотая гравировка'],
    chairman: ['Chairman', '0001', '018', 'Глубокий синий и платиновая окантовка'],
  }
  const defaults = {
    Карты: ['classic', 'Classic'],
    Окружение: ['desk', 'Графит'],
    Подсветка: ['led', 'Заводская'],
    Корпуса: ['stock', 'Оригинальный корпус'],
    Обои: ['plain', 'Стандартные обои'],
    Темы: ['native', 'Стиль телефона'],
    Звуки: ['original', 'Стандартный сигнал'],
  }
  const categories = ['Телефоны', 'Карты', 'Окружение', 'Обои', 'Корпуса', 'Подсветка', 'Темы', 'Звуки']
  const color = {
    gold: '#e3c17f',
    blueSteel: '#31537d',
    copper: '#edac8a',
    light: '#8ff8df',
    polar: '#779bf9',
    amber: '#f3ac47',
    tone: '#727a8a',
    forest: '#24524a',
    theme: '#5a1921',
  }
  const active = (group, s = db.settings) =>
    group === 'Телефоны'
      ? s.phone
      : Object.keys(goods).find((id) => goods[id][0] === group && s[id]) || defaults[group][0]
  const interfaceFor = (phone, s) => (s.interfaces?.[phone] === 'classic' ? 'executive' : phone)
  function palette(phone, s) {
    if (s.theme) return ['#290b10', '#803441', '#ffb79d']
    if (s.forest) return ['#062224', '#246556', '#a4f4cc']
    return finishes[phone] || finishes.executive
  }
  function environment(s) {
    document.body.dataset.desk = active('Окружение', s)
  }
  function decorate(s) {
    environment(s)
    const body = document.body
    body.dataset.device = s.phone
    body.dataset.phone = interfaceFor(s.phone, s)
    body.dataset.wallpaper = active('Обои', s)
    body.dataset.case = active('Корпуса', s)
    const p = palette(body.dataset.phone, s)
    ;['--deep', '--mid', '--accent'].forEach((k, i) => body.style.setProperty(k, p[i]))
  }
  function choose(s, id, group) {
    if (group === 'Телефоны') {
      s.phone = id
      return
    }
    for (let [key, [cat]] of Object.entries(goods)) if (group === cat) s[key] = key === id
  }
  function apply(id) {
    const group = goods[id]?.[0] || categories.find((c) => defaults[c]?.[0] === id)
    if (!group || !(defaults[group]?.[0] === id || owns(id))) throw Error('Сначала приобретите предмет')
    choose(db.settings, id, group)
  }
  function pattern(id) {
    const idx = Object.keys(cards).indexOf(id)
    const draw = (shapes) =>
      `<svg viewBox="0 0 400 250" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${shapes}</svg>`
    const repeat = (n, step) => Array.from({ length: n }, (_, i) => step(i)).join('')
    const mark = `<path transform="translate(322 91)" d="M-46 22L-29 -27 0 -4 29 -27 46 22H33L24 -7 0 13 -24 -7 -33 22Z" fill="currentColor"/>`
    if (id === 'silver')
      return draw(
        repeat(
          33,
          (i) => `<path d="M0 ${72 + i * 3} Q160 ${114 + i * 5} 235 ${62 + i * 3} T421 ${69 + i * 5}"/>`,
        ) + mark,
      )
    if (id === 'blackCard')
      return draw(repeat(15, (i) => `<path d="M${197 + i * 5} 0l-90 250M${381 + i * 5} 0l-90 250"/>`) + mark)
    if (id === 'platinumCard')
      return draw(repeat(28, (i) => `<path d="M168 250L${310 + i * 6} 0 400 ${100 + i * 4}Z"/>`) + mark)
    if (id === 'chairman')
      return draw(
        repeat(
          13,
          (i) =>
            `<rect x="${253 + i * 4}" y="${28 + i * 4}" rx="4" width="${137 - i * 8}" height="${134 - i * 8}"/>`,
        ) + mark,
      )
    return `<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(322 130)">${Array.from({ length: 30 }, (_, i) => `<ellipse cx="0" cy="0" rx="${84 + idx * 4}" ry="${27 + idx * 5}" transform="rotate(${i * 6})"/>`).join('')}<path d="M-46 22L-29 -27 0 -4 29 -27 46 22H33L24 -7 0 13 -24 -7 -33 22Z" fill="currentColor"/></g></svg>`
  }
  function card(id = active('Карты')) {
    const [name, number, cvv] = cards[id]
    const owner = esc(person().slice(0, 30).toUpperCase()),
      title = esc(ranks[totals().level][0].toUpperCase())
    return `<button class="payment ${id}" data-a="flipCard" aria-label="Перевернуть виртуальную карту ${name}" aria-pressed="false"><span class="rotor">
   <span class="face obverse">${pattern(id)}<span class="cardBrand">MERCER <span>PRIVATE BANK</span></span><span class="contactChip" aria-hidden="true"><svg viewBox="0 0 48 36" preserveAspectRatio="none"><path d="M0 10H10L16 4H32L38 10H48 M0 26H10L16 32H32L38 26H48 M0 18H13M35 18H48 M24 0V4M24 32V36 M10 10L13 13V23L10 26 M38 10L35 13V23L38 26 M18 9H30V27H18Z"/></svg></span>
   <span class="emboss">2005  ••••  ••••  ${number}</span>
   <span class="owner">${owner}<span>${title}</span></span><span class="tier">${name}</span></span>
   <span class="face reverse" aria-hidden="true"><span class="stripe"></span><span class="signature"><i>${esc(person().slice(0, 20))}</i><b>CVV &nbsp; ${cvv}</b></span><span class="reverseText">MERCER PRIVATE BANK &nbsp; · &nbsp; MANHATTAN<br>Виртуальная карта для MERCER OS<br>Для реальных платежей не действует</span><span class="foil">M</span></span>
   </span></button>`
  }
  function flip() {
    const el = page.querySelector('.payment')
    if (!el) return
    const on = el.classList.toggle('flipped')
    el.setAttribute('aria-pressed', on)
    el.querySelector('.obverse').setAttribute('aria-hidden', on)
    el.querySelector('.reverse').setAttribute('aria-hidden', !on)
    el.setAttribute(
      'aria-label',
      on
        ? 'Виртуальный ' + el.querySelector('.signature b').textContent + '. Вернуть лицевую сторону'
        : 'Перевернуть виртуальную карту',
    )
  }
  function controls(id, owned, selected) {
    return act(
      selected ? 'Выбрано' : owned ? 'Применить' : 'Купить · ' + money(goods[id][2] * 100),
      (owned ? 'apply:' : 'buy:') + id,
      'btn primary',
      selected ? 'disabled' : '',
    )
  }
  function cardRoom(h) {
    const keys = Object.keys(cards),
      id = (h.item ??= active('Карты')),
      n = keys.indexOf(id)
    const [name, , , finish] = cards[id],
      owned = id === 'classic' || owns(id)
    const swatches = keys
      .map((k, i) =>
        act(
          `<i></i>`,
          'card:' + k,
          'swatch ' + k + (id === k ? ' chosenCard' : ''),
          'aria-label="' + cards[k][0] + '" aria-pressed="' + (k === id) + '"',
        ),
      )
      .join('')
    layout(
      'Карты',
      `<div class="cardRoom"><div class="between">${act('‹', 'card:' + keys.at(n - 1), 'turnCard', 'aria-label="Предыдущая карта"')}<b>${name}</b>${act('›', 'card:' + keys[(n + 1) % keys.length], 'turnCard', 'aria-label="Следующая карта"')}</div>${card(id)}<p>Нажмите, чтобы перевернуть</p><div class="swatches">${swatches}</div></div>
   <div class="pad">${split(finish, owned ? 'В коллекции' : '')}${controls(id, owned, id === active('Карты'))}<small>Все карты привязаны к одному виртуальному счёту. Номер и CVV вымышлены.</small></div>`,
      'Повернуть',
      'flipCard',
      pad(n + 1) + ' / 07',
    )
  }
  function buttonPreview(id, category) {
    return act(id === 'tone' ? 'Слушать' : category === 'Карты' ? 'Осмотреть' : 'Просмотр', 'preview:' + id)
  }
  function item(id, group, name, free = false) {
    let selected = active(group) === id,
      owned = free || owns(id),
      phone = group === 'Телефоны'
    let note = phone ? finishes[id][3] : group === 'Карты' ? cards[id][3] : group
    let image = phone
      ? `<img alt="" src="./assets/icons/unit-${id}.png">`
      : group === 'Карты'
        ? `<i class="miniCard ${id}"></i>`
        : `<i data-sample="${id}" class="sample" style="--chip:${color[id] || '#657585'}"></i>`
    const date = owned && db.ledger.find((l) => l.type === 'purchase' && l.ref === id)?.date
    return `<div class="product ${phone ? 'unit' : ''}">${image}<div class="productDetails"><div class="between"><b>${esc(name)}</b>${owned ? '<small>' + (date ? esc(date) : 'В комплекте') + '</small>' : ''}</div><small>${esc(note)}</small><div class="flex">${!free || group === 'Карты' ? buttonPreview(id, group) : ''}${controls(id, owned, selected)}</div>${owned ? '' : Goals.control('shop', id)}</div></div>`
  }
  function catalogue(h, ownedOnly = false) {
    const group = h.filter || (ownedOnly ? 'Телефоны' : 'Звуки')
    let html = '',
      groups = ownedOnly ? categories : categories.slice(1)
    if (ownedOnly || h.tab === 'style') {
      html += `<div class="filter">${select('Раздел', 'filterGoods', Object.fromEntries(groups.map((g) => [g, g])), group)}</div>`
    }
    let groupShown = ownedOnly || h.tab === 'style' ? group : 'Телефоны'
    const base = defaults[groupShown]
    if (base && (ownedOnly || groupShown === 'Карты')) html += item(base[0], groupShown, base[1], true)
    for (let [k, [cat, name]] of Object.entries(goods)) {
      if (cat === groupShown && (!ownedOnly || owns(k))) html += item(k, cat, name)
    }
    return html
  }
  function collection(h) {
    layout(
      'Моя коллекция',
      catalogue(h, true),
      'Бутик',
      'browse',
      Object.keys(goods).filter((id) => owns(id)).length + ' предм.',
    )
  }
  function preview(id) {
    if (cards[id]) return go('cards', { item: id })
    if (id === 'tone') return Sound.play('boot', true)
    const prefs = { ...db.settings }
    choose(prefs, id, goods[id][0])
    if (['Темы', 'Обои'].includes(goods[id][0])) return go('sample', { item: id, prefs })
    Phone.test(prefs.phone, prefs)
  }
  function sample(h) {
    decorate(h.prefs)
    const menu = names.map((name, i) => `<span><img alt="" src="${icons[i].src}">${name}</span>`).join('')
    layout(
      goods[h.item][1],
      `<div class="grid">${menu}</div><div class="menuLine">Предпросмотр · ${phoneNames[db.settings.phone]}</div>`,
      'Готово',
      'back',
    )
    decorate(h.prefs)
    page.className = 'menu'
  }
  const stamps = (l) =>
    new Date(l.time).toLocaleString('ru', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  function sms(l) {
    const product = (Object.hasOwn(phoneNames, l.ref) ? 'MERCER ' : '') + l.title
    return 'Покупка: ' + product + '.\nСписано ' + money(-l.amount) + '. Товар в коллекции.'
  }
  function inbox() {
    const receipts = db.ledger.filter((l) => l.type === 'purchase').reverse()
    layout(
      'Сообщения',
      receipts.map((l) => smsReceipt(l, 'MERCER Boutique', sms(l))).join('') ||
        emptyMsg('Здесь появятся сообщения о покупках.'),
      'В бутик',
      'back',
      'SMS',
    )
  }
  const lines = [
    'Мы рады приветствовать вас в MERCER. Первые задачи помогут выстроить рабочий ритм. Условия следующего повышения вы найдёте в разделе «Карьера».',
    'Вы успешно завершили стажировку. С сегодняшнего дня вы будете помогать команде с подготовкой рабочих материалов.',
    'Ваши результаты позволяют доверить вам первые самостоятельные аналитические записки.',
    'Вы переходите к самостоятельному ведению проектов. Благодарим за внимание к деталям.',
    'Мы ценим последовательность вашей работы. Теперь вы сможете делиться опытом с младшими аналитиками.',
    'Руководство поручает вам координацию проектной группы. Спасибо за надёжность и точность.',
    'Ваш вклад в развитие команды отмечен советом директоров. Мы доверяем вам руководство направлением.',
    'Совет директоров утвердил ваше назначение. Ждём вашего участия в формировании стратегии компании.',
    'От имени совета благодарим вас за вашу работу и желаем успехов во главе компании.',
    'Совет директоров единогласно поддержал вашу кандидатуру. Благодарим вас за преданность компании и готовность принять ответственность за её будущее.',
  ]
  function letters() {
    const ls = db.ledger.filter((l) => l.type === 'promotion')
    const body = [null, ...ls]
      .map(
        (l, i) =>
          `<div class="row">${act(`<b>${i ? 'Назначение · ' + ranks[i][1] : 'Добро пожаловать в MERCER'}</b><small>Отдел кадров · ${l ? stamps(l) : db.created}</small>`, 'letter:' + i, 'content')}</div>`,
      )
      .reverse()
      .join('')
    layout('Письма', body, 'Читать', 'letter:' + ls.length, 'MERCER CORP.')
  }
  function letter(h) {
    const i = h.number,
      l = db.ledger.filter((l) => l.type === 'promotion')[i - 1]
    layout(
      'Письмо',
      `<article class="letter"><b>MERCER CORPORATION</b><small>MANHATTAN &nbsp; · &nbsp; NEW YORK</small><hr><small>${l ? stamps(l) : db.created}</small><h3>${i ? 'Назначение на должность' : 'Добро пожаловать'}</h3><p>Здравствуйте, ${esc(person())}!</p><p>${lines[i]}</p>${i ? `<p>Ваша новая должность — ${ranks[i][1].toLowerCase()} (${ranks[i][0]}). Премия в размере <strong>${money(l.amount)}</strong> зачислена на ваш счёт в MERCER Private Bank.</p>` : ''}<p><i>С уважением,<br>Отдел кадров MERCER Corporation</i></p></article>`,
      'К письмам',
      'back',
    )
  }
  function view(h) {
    const renderers = { collection, cards: cardRoom, letters, letter, inbox, sample }
    if (!Object.hasOwn(renderers, h.id)) return false
    renderers[h.id](h)
    return true
  }
  async function handle(a, b) {
    switch (a) {
      case 'flipCard':
        flip()
        break
      case 'card':
        here().item = b
        render()
        break
      case 'letter':
        go('letter', { number: +b })
        break
      case 'browse':
        if (path.at(-2)?.id === 'shop') back()
        else go('shop')
        break
      default:
        return false
    }
    return true
  }
  function tilt(e) {
    const el = e.target.closest('.payment')
    if (!el || db.settings.reduce || matchMedia('(prefers-reduced-motion:reduce)').matches) return
    const r = el.getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width,
      y = (e.clientY - r.top) / r.height
    el.style.setProperty('--rx', 6 - 12 * y + 'deg')
    el.style.setProperty('--ry', 16 * x - 8 + 'deg')
    el.style.setProperty('--glare', x * 100 + '%')
  }
  document.addEventListener('pointermove', tilt)
  document.addEventListener('pointerdown', tilt)
  function relax(e) {
    let el = e.target.closest('.payment')
    if (el && (e.type === 'pointerup' || !el.contains(e.relatedTarget))) el.removeAttribute('style')
  }
  document.addEventListener('pointerout', relax)
  document.addEventListener('pointerup', relax)
  return {
    card,
    view,
    handle,
    apply,
    decorate,
    environment,
    active,
    preview,
    catalogue,
    sms,
    palette,
    interfaceFor,
  }
})()
