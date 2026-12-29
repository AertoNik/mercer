'use strict'
// The passport is a read-only projection of the Market ledger. Only the visible page is illustrated.
const Passport = (() => {
  const count = (b) =>
    new Set([...b.trips.values()].filter((t) => t.departure <= today()).map((t) => t.item.trip.country)).size
  const fmt = (d) => d.split('-').reverse().join('.')
  const souvenir = (t) => t.item.trip.country === 'США' || t.item.number === 257
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
  const serial = (s) => [...s].reduce((n, c) => (Math.imul(n, 31) + c.codePointAt(0)) >>> 0, 2005)
  const plane =
    '<path fill="currentColor" stroke="none" d="M-12 -4h3l3 3h4l-4-10h3l7 10h6q5 1 0 3H4l-7 9h-3l4-9h-4l-3 3h-3l2-5Z"/>'
  function crest() {
    const branch = `<path d="M106 172Q23 159 24 77" fill="none" stroke="currentColor" stroke-width="2"/>
      ${repeat(12, (i) => `<g transform="rotate(${-i * 7} 113 79) translate(24 79)"><path d="M0 3Q-15 -7 -9 -17Q1 -9 0 3M2 2Q1 -11 11 -15Q12 -5 2 2"/></g>`)}`
    return `<svg viewBox="0 0 220 195" aria-hidden="true" fill="currentColor">
      <g stroke="currentColor" stroke-width="1.4" fill="none">
      <circle cx="110" cy="88" r="63"/><circle cx="110" cy="88" r="59"/>
      ${repeat(3, (i) => `<ellipse cx="110" cy="88" rx="${17 + i * 15}" ry="59"/>`)}
      <path d="M51 88H169M110 29V147M56 65Q110 46 164 65M56 111Q110 130 164 111M73 42Q110 29 147 42M73 134Q110 147 147 134"/>
      <circle cx="110" cy="88" r="68" stroke-dasharray="1 4" stroke-width="4"/></g>
      ${branch}<g transform="translate(220) scale(-1 1)">${branch}</g>
      <path d="M110 0l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z"/>
      <path d="M110 42l8 36 37 10-37 10-8 36-9-36-36-10 36-10Z" fill="#182c40" stroke="currentColor" stroke-width="2"/>
      <circle cx="110" cy="88" r="29" fill="var(--center,#1c3045)" stroke="currentColor" stroke-width="2"/>
      <text x="110" y="103" text-anchor="middle" font-size="45" font-family="Georgia,serif">M</text>
      <g transform="translate(110 171) rotate(-90) scale(1.6)">${plane}</g></svg>`
  }
  const cover = () =>
    act(
      `<span class="ppBrand">MERCER</span><span class="ppClub">INTERNATIONAL</span>
      ${crest()}<span class="ppTitle">PASSPORT</span><span class="ppYear">✦　WORLD EDITION　✦</span>`,
      'leaf:next',
      'ppLeaf ppCover',
      'aria-label="Открыть паспорт"',
    )
  function paper() {
    return `<svg class="ppWater" viewBox="0 0 300 400" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width=".45" aria-hidden="true">
      ${repeat(40, (i) => `<ellipse cx="150" cy="200" rx="140" ry="77" transform="rotate(${i * 4.5} 150 200)"/>`)}
      ${repeat(16, (i) => `<path d="M0 ${i * 1.5 + 21}q75 -28 150 0t150 0M0 ${i * 1.5 + 354}q75 28 150 0t150 0"/>`)}
      <circle cx="150" cy="200" r="73"/><circle cx="150" cy="200" r="70"/>
      <path d="M80 200h140M150 130v140M87 170q63 -25 126 0M87 230q63 25 126 0"/>
      ${repeat(3, (i) => `<ellipse cx="150" cy="200" rx="${16 + i * 14}" ry="70"/>`)}</svg>`
  }
  function identity(b) {
    const name = person(),
      no = ('00000000' + serial(db.created + name)).slice(-8)
    const signature = name
      .split(/\s+/)
      .map((w) => w[0] + '.')
      .slice(0, 3)
      .join(' ')
    return `<div class="ppIdentity">${crest()}
      <div>Владелец · Holder</div><strong style="font-size:${name.length > 40 ? 4.4 : name.length > 21 ? 5.6 : 7}cqw">${esc(name)}</strong>
      <div>Номер · Passport No.</div><b>MC ${no}</b>
      <div class="ppPair"><span>Дата выдачи<b>${fmt(db.created)}</b></span><span>Место выдачи<b>NEW YORK</b></span></div>
      <i>${esc(signature)}</i>Подпись владельца
      ${act(`Стран · ${count(b)}　 Поездок · ${[...b.trips.values()].filter((t) => t.departure <= today()).length}　›`, 'leaf:last', 'ppStats', 'aria-label="К последней странице отметок"')}</div>`
  }
  const inks = ['#20387b', '#116151', '#7b2740', '#452979', '#174568', '#99432b']
  function seal(mark) {
    const { t, exit, d } = mark,
      { port, local, region } = t.item.trip
    const n = t.item.number,
      seed = serial(t.id + d),
      domestic = souvenir(t)
    const color = inks[(n + (exit ? 2 : 0)) % inks.length],
      angle = ((seed % 11) + 3) * (exit ? 1 : -1)
    const shape = domestic ? 0 : ['eu', 'east'].includes(region) ? 1 : 2 + (n % 3)
    const frames = [
      '<circle cx="90" cy="75" r="70"/><circle cx="90" cy="75" r="63" stroke-width="2" stroke-dasharray="2 3"/>',
      `<rect x="8" y="18" width="164" height="114" rx="${exit ? 22 : 5}"/><rect x="14" y="24" width="152" height="102" stroke-width="1.5" rx="${exit ? 17 : 2}"/>`,
      '<ellipse cx="90" cy="75" rx="86" ry="66"/><ellipse cx="90" cy="75" rx="80" ry="60" stroke-width="1.6"/>',
      '<path d="M30 13H150L174 40V110L150 137H30L6 110V40Z"/><path stroke-width="1.4" d="M33 19H147L168 42V108L147 131H33L12 108V42Z"/>',
      '<rect x="11" y="7" width="158" height="136" rx="33"/><path stroke-width="2" d="M26 53H154M26 99H154M62 15h56M62 135h56"/>',
    ]
    const label = domestic ? (exit ? 'RETURN' : 'VISIT') : exit ? 'DEPARTURE' : 'ARRIVAL'
    const stampDate =
      shape === 1
        ? fmt(d)
        : date(d)
            .toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
            .toUpperCase()
    return `<svg class="ppInk" viewBox="0 0 180 150" style="color:${color};transform:rotate(${angle}deg)" aria-hidden="true">
      <g fill="none" stroke="currentColor" stroke-width="4">${frames[shape]}
      <path stroke-width="2" d="M28 59H152M28 91H152"/></g>
      <g fill="currentColor" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold">
      <text x="90" y="${shape === 0 ? 43 : 46}" font-size="${Math.min(21, (shape === 0 ? 154 : 197) / local.length)}">${local}</text>
      <text x="90" y="82" fill="${shape === 1 ? '#9b2334' : color}" font-family="Courier New,monospace" font-size="${shape === 1 ? 20 : 18}">${stampDate}</text>
      <g transform="translate(${shape === 0 ? 49 : shape === 2 ? 43 : 35} 107) scale(${exit ? '-0.8' : '0.8'} .8)">${plane}</g>
      <text x="${shape === 0 ? 106 : shape === 2 ? 108 : 115}" y="114" font-size="17" letter-spacing="1">${port} · ${pad(seed % 99)}</text>
      <text x="90" y="${shape === 1 ? 0 : 129}" font-size="11" letter-spacing="1.6">${shape === 1 ? '' : label}</text>
      ${shape === 1 ? `<path d="M52 104h10v-4l7 6-7 6v-4H52Z" transform="${exit ? 'rotate(180 60 106)' : ''}"/>` : ''}
      </g></svg>`
  }
  const kind = (m) => (souvenir(m.t) ? (m.exit ? 'Возврат' : 'Визит') : m.exit ? 'Выезд' : 'Въезд')
  function stamps(marks, first) {
    if (!marks.length)
      return `<div class="ppEmpty">Здесь появятся отметки о поездках.${act('Выбрать поездку', 'destinations', 'btn')}</div>`
    return `<div class="ppGrid">${marks
      .slice(first, first + 4)
      .map((m, i) =>
        act(
          seal(m) + `<span>${m.t.item.name} · ${kind(m)}</span>`,
          'leaf:mark' + (first + i),
          'ppMark',
          `aria-label="${m.t.item.name} · ${kind(m)} · ${fmt(m.d)}"`,
        ),
      )
      .join('')}</div>`
  }
  function detail(m) {
    const x = m.t.item
    return `<div class="ppDetail">${seal(m)}<strong>${x.name}</strong><span>${x.trip.country} · ${kind(m)} · ${fmt(m.d)}</span>
    <span>Бронь № ${esc(m.t.id.slice(0, 6).toUpperCase())}</span>${fmt(m.t.departure)} — ${fmt(m.t.until)}</div>`
  }
  // A round trip has two coupons. The return coupon stays available until the return stamp.
  const hotel = t => t.item.number === 254
  function stub(plans, now) {
    if (!plans.length) return ''
    const t = plans[0]
    const label = hotel(t) ? 'Ваучер' : 'Авиабилет'
    return act(`<span>${label}${plans.length > 1 ? ' +' + (plans.length - 1) : ''}</span>
      <b>${esc(t.item.name)} · ${now >= t.departure ? 'до ' + fmt(t.until) : fmt(t.departure)}</b><i>›</i>`,
      'leaf:ticket', 'ppStub')
  }
  function ticket(h, plans, index, now) {
    const t = plans[index], { item: x } = t, { port, country } = x.trip
    const voucher = hotel(t)
    const booking = esc(t.id.slice(0, 6).toUpperCase())
    const coupon = (inbound) => {
      const route = inbound ? port + ' → JFK' : 'JFK → ' + port
      const seed = serial(t.id + (inbound ? 'B' : 'A'))
      const seat = (9 + seed % 26) + 'ABCDEF'[Math.floor(seed / 26) % 6]
      const flight = 'MC ' + (100 + x.number * 2 % 800 + Number(inbound))
      const used = !inbound && now >= t.departure
      return `<div class="ppLeg"><div><small>${inbound ? 'Возвращение' : 'Вылет'}</small>
        <strong>${route}</strong></div><div><small>Рейс / место</small><b>${flight} · ${seat}</b></div>
        <div class="ppWhen">${fmt(inbound ? t.until : t.departure)}</div>
        ${used ? '<span class="ppUsed">ИСПОЛЬЗОВАН</span>' : '<span class="ppOK">OK</span>'}</div>`
    }
    const stay = `<div class="ppLeg"><div><small>Заезд</small><b>${fmt(t.departure)}</b></div>
      <div><small>Выезд</small><b>${fmt(t.until)}</b></div></div>
      <div class="ppLeg"><b>Отель · ${x.trip.nights} ночи</b><span>Без перелёта</span></div>`
    const seq = serial(t.id).toString().padStart(10, '0')
    const bars = repeat(60, i => {
      const n = Number(seq[i % 10])
      return `<rect x="${i * 5}" width="${1 + (n + i) % 4}" height="28"/>`
    })
    const label = voucher ? 'Ваучер' : 'Авиабилет'
    layout(label, `<div class="ppDesk ppWallet"><article class="ppTicket">
      <div class="ppCompany"><b>MERCER</b> ${voucher ? 'TRAVEL' : 'AIR'}<span>${voucher ? 'HOTEL VOUCHER' : 'PASSENGER TICKET'}</span></div>
      <div class="ppItin">
        <div class="ppHolder"><small>${voucher ? 'Гость' : 'Пассажир'}</small><small>Бронь № ${booking}</small></div>
        <strong class="ppPassenger">${esc(person())}</strong>
        <div class="ppCity">${esc(x.name)} · ${esc(country)}</div>
        ${voucher ? stay : coupon(false) + coupon(true)}
      </div>
      <div class="ppCoupon"><div><small>Купон ${voucher ? 'гостя' : 'пассажира'}</small>
        <b>${booking} / ${voucher ? 'HTL' : port}</b></div>
        <svg aria-hidden="true" viewBox="0 0 300 28" preserveAspectRatio="none">${bars}</svg></div>
      </article>
      <div class="ppNav">
        ${index > 0 ? act('‹','leaf:prev','ppKey','aria-label="Предыдущая бронь"') : ''}
        ${act('К паспорту', 'back', 'ppKey')}
        ${index + 1 < plans.length ? act('›','leaf:next','ppKey','aria-label="Следующая бронь"') : ''}
      </div>
      <span class="ppExpiry">После возвращения ${fmt(t.until)} в паспорте останутся штампы поездки.</span></div>`,
      'К паспорту', 'back', (index + 1) + ' / ' + plans.length)
    h.prev = plans[index - 1]?.id
    h.next = plans[index + 1]?.id
  }
  function view(h) {
    const b = MarketBook.read(),
      now = today(),
      marks = [],
      plans = []
    for (const t of b.trips.values()) {
      if (t.departure <= now) marks.push({ t, d: t.departure, exit: false })
      if (t.until <= now) marks.push({ t, d: t.until, exit: true })
      else plans.push(t)
    }
    marks.sort((a, b) => a.d.localeCompare(b.d))
    const last = (h.last = Math.max(2, 1 + Math.ceil(marks.length / 4)))
    if (h.ticket) {
      const index = plans.findIndex(t => t.id === h.ticket)
      if (index >= 0) return ticket(h, plans, index, now)
      // Midnight can pass with the coupon open. Show its completed passport page.
      h.at = 2 + Math.floor(Math.max(0, marks.findIndex(m => m.t.id === h.ticket && m.exit)) / 4)
      delete h.ticket
    }
    h.firstTicket = plans[0]?.id
    const at = (h.at = Math.min(h.at || 0, last)),
      m = marks[h.mark]
    const content = m ? detail(m) : at === 1 ? identity(b) : stamps(marks, (at - 2) * 4)
    const leaf =
      at === 0
        ? cover()
        : `<div class="ppLeaf ppPaper">${paper()}<div class="ppHead">${m ? 'ОТМЕТКА' : at === 1 ? 'MERCER  ·  TRAVEL CLUB' : 'ПОЕЗДКИ  ·  VISAS'}<b>${String(at).padStart(2, '0')}</b></div>${content}
      <span class="ppMargin" aria-hidden="true">MC · 2005 · NYC　◆　${String(at).padStart(2, '0')}</span><div class="ppFoot">MERCER　✦　WORLD EDITION</div></div>`
    const action = m ? 'return' : at === last ? 'close' : 'next'
    const label = m ? 'К штампам' : at === 0 ? 'Открыть' : at === last ? 'Закрыть' : 'Далее'
    const key = (text, a, alt) => act(text, 'leaf:' + a, 'ppKey', `aria-label="${alt}"`)
    layout(
      'Паспорт',
      `<div class="ppDesk${plans.length ? ' ppBooked' : ''}">
      <div class="ppBook">${leaf}</div>
      <div class="ppNav">${
        m || !at
          ? key(label, action, label)
          : key('‹', 'prev', 'Предыдущая страница') +
            key('Закрыть', 'close', 'Закрыть паспорт') +
            (at < last ? key('›', 'next', 'Следующая страница') : key('«', 'first', 'К первой странице'))
      }</div>
      ${stub(plans, now)}
      </div>`,
      label,
      'leaf:' + action,
      at ? `${at} / ${last}` : 'World Edition',
    )
    const book = page.querySelector('.ppBook')
    let press
    book.onpointerdown = (e) => {
      if (e.isPrimary) press = [e.clientX, e.clientY]
    }
    book.onpointercancel = () => {
      press = null
    }
    book.onpointerup = (e) => {
      if (!e.isPrimary || !press) return
      const dx = e.clientX - press[0],
        dy = e.clientY - press[1]
      press = null
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.35)
        turn(m ? 'return' : dx < 0 ? 'next' : 'prev')
    }
  }
  // Each rendered book owns at most one animation. Rapid inputs change the
  // destination without detaching a moving sheet or building a backlog of timers.
  const turns = new WeakMap()
  function turn(dir) {
    const h = here()
    if (h.id !== 'passport') return
    if (dir === 'ticket' && h.firstTicket) {
      Sound.play('paper')
      return go('passport', { ticket: h.firstTicket })
    }
    if (h.ticket) {
      if ((dir === 'prev' || dir === 'next') && h[dir]) {
        h.ticket = h[dir]
        h.scroll = 0
        Sound.play('paper')
        render()
      }
      return
    }
    const book = page.querySelector('.ppBook')
    const active = turns.get(book)
    if (dir.startsWith('mark') || h.mark !== undefined) {
      if (active) return
      if (dir.startsWith('mark')) h.mark = Number(dir.slice(4))
      else delete h.mark
      refresh()
      return
    }
    const at = active?.target ?? h.at
    const target =
      dir === 'last' ? h.last : dir === 'first' ? 1 : dir === 'close' ? 0 : at + (dir === 'prev' ? -1 : 1)
    if (target < 0 || target > h.last || target === at) return
    if (active) {
      active.target = target
      // An immediate back or close during opening retraces the same motion.
      const rate = target === active.from ? -1.6 : 1.8
      active.animation.playbackRate = rate
      return
    }
    flip(h, target)
  }
  function flip(h, to) {
    const from = h.at
    const previous = page.querySelector('.ppLeaf')
    h.at = to
    Sound.play('paper')
    refresh()
    if (db.settings.reduce || matchMedia('(prefers-reduced-motion: reduce)').matches || !previous.animate)
      return

    const book = page.querySelector('.ppBook')
    const current = book.firstElementChild
    const forward = from < to
    const sheet = forward ? previous : current
    previous.inert = true
    previous.setAttribute('aria-hidden', 'true')
    book.append(previous)
    sheet.classList.add('ppTurning')
    const frames = [
      { transform: 'rotateY(0deg)' },
      { transform: 'rotateY(-42deg)', offset: 0.55 },
      { transform: 'rotateY(-90deg)' },
    ]
    // Hold both endpoints until cleanup, including the first frame of a close.
    const animation = sheet.animate(frames, {
      duration: from && to ? 310 : 375,
      direction: forward ? 'normal' : 'reverse',
      easing: 'cubic-bezier(.33,.12,.32,1)',
      fill: 'both',
    })
    const state = { from, target: to, animation }
    turns.set(book, state)
    function settle() {
      animation.onfinish = animation.oncancel = null
      turns.delete(book)
      previous.remove()
      sheet.classList.remove('ppTurning')
      animation.cancel()
      if (here() !== h || !book.isConnected) return
      if (state.target === from) {
        h.at = from
        refresh()
      } else if (state.target !== to) flip(h, state.target)
    }
    animation.onfinish = animation.oncancel = settle
  }
  return { count, view, turn }
})()
