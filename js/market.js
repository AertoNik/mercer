'use strict'
const Market = (() => {
  const B = MarketBook,
    D = MarketData
  const favorites = () => (db.favorites || []).filter((id) => !D.byId.get(id)?.retired)
  const fav = (id) => (db.favorites || []).includes(id)
  const stamp = (d) =>
    date(d).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' })
  const number = (l) => l.id.slice(0, 6).toUpperCase()
  const termName = (t) => (t === 'month' ? 'Месяц' : t === 1 ? '1 день' : t === 3 ? '3 дня' : t + ' дней')
  const period = (x) => (x.group === 1 ? 'мес.' : 'сут.')
  const link = (s, a, cls = '') => act(s, a, 'wapLink ' + cls)
  const button = (s, a, off = false) => act(s, a, 'btn primary', off ? 'disabled' : '')
  const photo = (id, alt = '', priority = false) =>
    `<img src="./assets/market/${id}.webp" ${priority ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'} alt="${esc(alt)}">`
  const credit = (id) => {
    const [title, author, license, url] = MarketPhotos[id]
    const commons = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(title)
    return `<div class="source"><a href="${esc(commons)}" target="_blank" rel="noreferrer">${esc(author)}</a> · ${url ? `<a href="${esc(url)}" target="_blank" rel="noreferrer">${esc(license)}</a>` : esc(license)}</div>`
  }
  const illustrations = (x) =>
    [x.number, x.number + 100]
      .filter((i) => MarketPhotos[i])
      .sort((a, b) => (x.number === 13 || x.number === 2 ? b - a : a - b))
  const price = (x, r) =>
    r
      ? money(x.rent * 100) + ' / ' + period(x)
      : money(x.price) + (x.monthly ? (x.number === 271 ? ' / 30 дн.' : ' / мес.') : '')
  const odometer = (x) => x.year + ' г. · ' + x.miles.toLocaleString('ru-RU') + ' миль'
  const passTerm = B.passTerm
  const leaseText = (c) =>
    c.pass ? 'До ' + stamp(c.due) : c.deposit ? 'Оплата ' + stamp(c.due) : 'Возврат ' + stamp(c.due)
  function alertText(c) {
    if (!B.canPay(c)) return ''
    if (c.pass) return 'Отключение ' + stamp(c.due) + ' · можно продлить'
    if (!c.deposit) return 'Завтра возврат · можно продлить'
    if (today() > c.due) return 'Просрочка · оплатите до ' + stamp(shift(c.until, -1)) + ' включительно'
    return today() === c.due ? 'Сегодня день оплаты' : 'Скоро платёж · ' + stamp(c.due)
  }
  const alerts = (b) => [...b.active.values()].filter((c) => alertText(c))
  function calendar(day) {
    const b = B.read()
    const travel = [...b.trips.values()]
      .filter((t) => day === t.departure || day === t.until)
      .map((t) =>
        act(esc(t.item.name) + (day === t.departure ? ' · Начало поездки' : ' · Возвращение'), 'go:passport'),
      )
      .join('')
    return (
      travel +
      [...b.active.values()]
        .filter((c) => c.due === day || (day === today() && B.canPay(c, day)))
        .map((c) => {
          const label =
            day === c.due
              ? c.pass
                ? 'Конец абонемента'
                : c.deposit
                  ? 'Платёж · ' + money(c.fee)
                  : 'Возврат авто'
              : alertText(c)
          return act(esc(D.byId.get(c.ref).name) + ' · ' + label, 'go:contracts')
        })
        .join('')
    )
  }
  function bankButton() {
    const n = alerts(B.read()).length
    return button('MERCER Market' + (n ? ' · сроки (' + n + ')' : '') + '  ›', 'go:market')
  }
  // Each plate is drawn at the same 3.5 × 2 inch scale. Type stays vector at any zoom.
  let lastCard, measure
  function businessCard(rank) {
    const owner = person()
    if (lastCard?.rank !== rank || lastCard.owner !== owner)
      lastCard = { rank, owner, html: drawCard(rank, owner) }
    return lastCard.html
  }
  function drawCard(rank, owner) {
    if (rank === 0)
      return `<div class="plaque paper rankCard rank0"><div class="callingBrand">MERCER<span>C O R P O R A T I O N</span></div>
      <div class="callingName"><b>${esc(owner.slice(0, 32))}</b><span>${ranks[0][0].toUpperCase()}</span></div>
      <div class="callingFoot">MANHATTAN &nbsp; · &nbsp; NEW YORK</div></div>`
    const position = ranks[rank][0]
    const initials = owner
      .trim()
      .split(/\s+/u)
      .slice(0, 2)
      .map((s) => Array.from(s)[0].toUpperCase())
      .join('')
    const serif = "Georgia, 'Times New Roman', serif",
      sans = 'Arial, sans-serif'
    measure ??= document.createElement('canvas').getContext('2d')
    const foil = `url(#mercerFoil${rank}) var(--foil)`
    const accent = rank >= 6 ? foil : 'var(--foil)'
    const text = (
      label,
      x,
      y,
      size,
      spacing,
      anchor = 'middle',
      color = 'currentColor',
      face = serif,
      style = '',
      width = 620,
    ) => {
      measure.font = `${style} ${size}px ${face}`.trim()
      const fit =
        measure.measureText(label).width + spacing * Array.from(label).length > width
          ? ` textLength="${width}" lengthAdjust="spacingAndGlyphs"`
          : ''
      return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${face}" font-size="${size}" letter-spacing="${spacing}" fill="${color}" ${style === 'italic' ? 'font-style="italic"' : style === 'bold' ? 'font-weight="bold"' : ''}${fit}>${esc(label)}</text>`
    }
    const name = (x, y, size, width, align = 'middle', face = serif, style = '', caps = false) => {
      const value = caps ? owner.toUpperCase() : owner
      const spacing = caps ? 2 : 0.4
      measure.font = `${style} ${size}px ${face}`.trim()
      const ratio = width / (measure.measureText(value).width + spacing * Array.from(value).length)
      if (ratio >= 0.64)
        return text(
          value,
          x,
          y,
          size * Math.min(1, ratio),
          spacing,
          align,
          'currentColor',
          face,
          style,
          width,
        )
      const words = Array.from(value),
        mid = Math.floor(words.length / 2)
      const br =
        words.reduce(
          (best, ch, i) => (ch === ' ' && Math.abs(i - mid) < Math.abs(best - mid) ? i : best),
          0,
        ) || mid
      return [words.slice(0, br), words.slice(br)]
        .map((line, i) =>
          text(line.join('').trim(), x, y - 20 + 30 * i, 27, 0.4, align, 'currentColor', face, style, width),
        )
        .join('')
    }
    const title = (x, y, align = 'middle', spacing = 3.1) =>
      text(position.toUpperCase(), x, y, 21, spacing, align, accent, sans)
    const brand = (x, y, align = 'middle', scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})">
      ${text('MERCER', 0, 0, 32, 5.4, align, accent, serif, 'bold')}
      ${text('CORPORATION', 0, 25, 15, 3.25, align, accent, sans)}</g>`
    const city = (x, y, align = 'middle') => text('MANHATTAN   ·   NEW YORK', x, y, 18, 3, align, accent)
    const line = (d, w = 1.5, color = accent) =>
      `<path d="${d}" stroke="${color}" stroke-width="${w}" fill="none"/>`
    const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
    const emblem = `<path fill="${accent}" d="M0 0h11l24 40L59 0h11v60h-9V16L35 59 9 16v44H0zM15 32l8 13v15h-8zM47 45l8-13v28h-8z"/>`
    let art
    switch (rank) {
      case 1: // A two-colour, left-aligned office letterhead
        art =
          brand(49, 66, 'start', 0.93) +
          text('MANHATTAN', 650, 63, 18, 3, 'end', accent, sans) +
          text('NEW YORK', 650, 88, 18, 3, 'end', accent, sans) +
          line('M49 115H651', 1.5) +
          name(49, 255, 46, 602, 'start') +
          text(position, 50, 301, 30, 1, 'start', accent, serif, 'italic')
        break
      case 2: // A compact trademark and asymmetric column of type
        art =
          `<g transform="translate(43 94)">${emblem}</g>` +
          line('M153 62V332', 2) +
          name(192, 155, 39, 476, 'start', sans) +
          title(194, 203, 'start', 2.6) +
          text('MERCER CORPORATION', 194, 289, 21, 3, 'start', accent, sans, 'bold') +
          city(194, 324, 'start')
        break
      case 3: // Black letterpress with a small printer's ornament
        art =
          text('MANHATTAN', 48, 64, 20, 2.4, 'start') +
          brand(653, 57, 'end', 0.86) +
          name(350, 202, 40, 604, 'middle', serif, '', true) +
          text(position, 350, 249, 28, 1.3, 'middle', accent, serif, 'italic') +
          line('M223 310H333M367 310H477M341 310l9 -6 9 6-9 6Z') +
          text('NEW YORK', 350, 355, 19, 5)
        break
      case 4: {
        // A ruled, engraved Manhattan skyline
        const roofs = [
          35, 53, 67, 48, 84, 61, 39, 62, 55, 92, 71, 54, 82, 58, 74, 87, 41, 60, 122, 56, 43, 80, 52, 37, 64,
        ]
        const skyline = roofs
          .map((h, i) => {
            const x = 28 * i,
              y = 395 - h
            return (
              line(`M${x} 395v-${h}h26v${h}M${x + 6} ${y}v-7h14v7`, 1.8) +
              repeat(4, (j) => line(`M${x + 5 + j * 5} ${y + 6}V395`, 1.2)) +
              (h > 100 ? line(`M${x + 9} ${y - 7}v-14h8v14M${x + 13} ${y - 21}v-31`, 2) : '')
            )
          })
          .join('')
        art =
          `<g opacity=".57">${skyline}</g>` +
          brand(47, 64, 'start') +
          city(654, 66, 'end') +
          name(47, 185, 46, 605, 'start') +
          title(49, 230, 'start')
        break
      }
      case 5: // Stepped corner dies and a single line of claret ink
        art =
          line('M52 23H648V38H666V54H679V341H666V357H648V372H52V357H34V341H21V54H34V38H52Z', 2) +
          line('M63 31H637V47H657V63H671V332H657V348H637V364H63V348H43V332H29V63H43V47H63Z', 1) +
          text('MERCER CORPORATION', 350, 96, 24, 5, 'middle', accent, serif, 'bold') +
          name(350, 202, 44, 570) +
          text(position.toUpperCase(), 350, 252, 22, 5) +
          line('M240 244H200M460 244H500', 2) +
          city(350, 329)
        break
      case 6: // Silver architectural column on navy laid stock
        art =
          `<g transform="translate(51 163)">${emblem}</g>` +
          repeat(7, (i) =>
            line(
              `M${56 + 10 * i} 0v${128 - 7 * Math.abs(i - 3)}M${56 + 10 * i} 395v-${136 - 7 * Math.abs(i - 3)}`,
              1.8,
            ),
          ) +
          line('M162 0V395M169 0V395', 1.3) +
          brand(640, 76, 'end', 0.94) +
          name(640, 213, 44, 439, 'end') +
          title(640, 261, 'end', 5) +
          city(640, 337, 'end')
        break
      case 7: // Engraved rosette, copper on unbleached cotton
        art =
          `<g transform="translate(350 89)" fill="none" stroke="${foil}">
          ${repeat(32, (i) => `<ellipse rx="40" ry="62" transform="rotate(${i * 5.625})" stroke-width=".95"/>`)}
          <circle r="36" stroke-width="2"/></g>` +
          text('M', 350, 106, 48, 0, 'middle', foil, serif, 'bold') +
          text('MERCER', 161, 95, 22, 4, 'middle', accent, serif, 'bold') +
          text('CORPORATION', 533, 95, 18, 2.5, 'middle', accent) +
          line('M69 112H252M434 112H630', 1.4) +
          name(350, 223, 47, 612) +
          text(position, 350, 271, 29, 1, 'middle', accent, serif, 'italic') +
          city(350, 353)
        break
      case 8: // Gold architectural engraving, black board
        art =
          `<g opacity=".86">${repeat(13, (i) => line(`M${495 + i * 12} 395V${232 + i * 9}L700 ${27 + i * 21}`, i % 4 === 0 ? 3 : 1.3))}</g>` +
          brand(47, 70, 'start', 1.08) +
          name(47, 200, 43, 506, 'start') +
          title(49, 247, 'start', 5) +
          line('M49 277H128', 3) +
          city(49, 348, 'start')
        break
      case 9: {
        // Bespoke initials, engraved laurel and gilt edge
        const laurel = `<g transform="translate(350 94)" fill="${foil}">${[-1, 1]
          .map(
            (side) => `<g transform="scale(${side} 1)">
          ${line('M-9 58 L0 60 A60 60 0 0 0 54.38 -25.36', 1.8)}
          ${repeat(9, (i) => `<path transform="rotate(${-i * 12 - 6}) translate(0 60)" d="M0 0Q1 -10 12 -14Q10 -4 0 0M0 0Q12 0 16 11Q5 11 0 0"/>`)}
          </g>`,
          )
          .join('')}</g>`
        art =
          line('M14 14H686V381H14ZM20 20H680V375H20Z', 1.6) +
          laurel +
          text(initials, 350, 109, 49, -2, 'middle', foil, serif, 'italic', 85) +
          text('MANHATTAN', 161, 107, 18, 3, 'middle', foil) +
          text('NEW YORK', 539, 107, 18, 3, 'middle', foil) +
          name(350, 222, 45, 599, 'middle', serif, '', true) +
          title(350, 266, 'middle', 3.2) +
          line('M80 327H166M534 327H620', 1.6) +
          text('MERCER CORPORATION', 350, 334, 20, 3.6, 'middle', foil, serif, 'bold')
        break
      }
    }
    const metal =
      rank === 6
        ? ['#9eafc0', '#fff', '#bccedd']
        : rank === 7
          ? ['#694123', '#ac7039', '#613918']
          : ['#c39146', '#fff0b9', '#d1a058']
    return `<div class="plaque paper rankCard stationery rank${rank}">
      <svg width="700" height="395" viewBox="0 0 700 395" role="img" aria-label="${esc('Mercer Corporation · ' + owner + ' · ' + position + ' · Manhattan, New York')}">
      ${
        rank >= 6
          ? `<defs><linearGradient id="mercerFoil${rank}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="700" y2="175" spreadMethod="reflect">
        ${[0, 1, 2, 1, 0].map((k, i) => `<stop offset="${i / 4}" stop-color="${metal[k]}"/>`).join('')}</linearGradient></defs>`
          : ''
      }
      ${art}</svg></div>`
  }

  function screen(title, html, center = 'В Market', action = 'marketHome') {
    layout(
      title,
      `<div class="wap"><div class="address"><b>GPRS</b> wap.mercer.com / market <i>2005</i></div>${html}</div>`,
      center,
      action,
      money(totals().balance),
    )
  }
  const section = (s) => `<h3 class="bluebar">${s}</h3>`
  function landing() {
    const b = B.read(),
      a = alerts(b),
      ops = db.ledger.filter((l) => B.accepts(l.type))
    const row = (name, count, to) => link(`<b>${name}</b><em>${count || ''} ›</em>`, 'go:' + to)
    screen(
      'MERCER Market',
      `<div class="storeLogo">${photo(9)}<strong>MERCER<br><i>Market</i></strong><span>NEW YORK · 2005</span></div>
      <div class="depart">${act('Купить', 'catalog:buy', '')}${act('Арендовать', 'catalog:rent', '')}${act('Услуги', 'catalog:service', '')}</div>
      ${a.length > 1 ? link('Договоров к продлению · ' + a.length + '<em>›</em>', 'go:contracts', 'alarm') : a.map((c) => link(esc(D.byId.get(c.ref).name) + ' · ' + alertText(c), 'offer:' + c.ref, 'alarm')).join('')}
      ${section('Личный кабинет')}
      ${row('Моё имущество', b.owned.size, 'estate') + row('Мои договоры', b.active.size, 'contracts') + row('Паспорт путешествий', 'Стран · ' + Passport.count(b), 'passport') + row('Избранное', favorites().length, 'stars') + row('Сообщения', ops.length, 'mMail')}
      <div class="finePrint">Executive Edition · ${D.items.length} предложений · Цены в виртуальных долларах США. Реальных платежей нет.</div>`,
      'Купить',
      'catalog:buy',
    )
  }
  function categories(h) {
    const rent = h.rent,
      service = !!h.service
    const list = D.groups
      .map((s, i) => {
        const xs = D.items.filter((x) => x.group === i && x.service === service && (rent ? x.rent : x.price))
        if (!xs.length) return ''
        return link(
          `${photo([6, 29, 42, 62, 721, 94, 256, 264, 265, 273, 282][i])}<span><b>${s}</b><small>${i === 0 && !rent ? 'Новые и с пробегом' : xs.length} · от ${price(
            xs.reduce((a, b) => (a[rent ? 'rent' : 'price'] < b[rent ? 'rent' : 'price'] ? a : b)),
            rent,
          )}</small></span><em>›</em>`,
          'group:' + i,
          'category',
        )
      })
      .join('')
    screen(
      service ? 'Услуги' : rent ? 'Аренда' : 'Покупка',
      section(service ? 'Услуги · Нью-Йорк' : rent ? 'Аренда по календарю' : 'Каталог товаров') +
        list +
        (service
          ? '<div class="finePrint">Разовая оплата или абонемент. Продление только вручную. Услуги не входят в капитал.</div>'
          : rent
            ? '<div class="finePrint">Автомобили возвращаются в день окончания срока. Жильё можно продлевать вручную. Автоматических списаний нет.</div>'
            : ''),
    )
  }
  function row(x, rent, subtitle = '', action = 'offer:', cost = '', priority = false) {
    return link(
      `${photo(illustrations(x)[0], '', priority)}<span><b>${esc(x.name)}</b><small>${esc(subtitle || (x.year ? odometer(x) : x.trip ? x.trip.country + ' · ' + x.details.split(' · ')[0] : x.details))}</small><strong>${cost || price(x, rent)}</strong></span><em>›</em>`,
      action + x.id,
      'listing',
    )
  }
  function results(h, xs, make) {
    if (!xs.length) return emptyMsg('Здесь пока пусто.')
    const pages = Math.ceil(xs.length / 6)
    const i = (h.index = Math.max(0, Math.min(h.index || 0, pages - 1)))
    return (
      xs
        .slice(i * 6, i * 6 + 6)
        .map(make)
        .join('') +
      (pages > 1
        ? `<div class="wpPager">${act('‹', 'paging:prev', 'btn', i ? '' : 'disabled')} ${i + 1} / ${pages} ${act('›', 'paging:next', 'btn', i + 1 < pages ? '' : 'disabled')}</div>`
        : '')
    )
  }
  function premiumTabs(h, all, label) {
    return tabs({ all, premium: label }, 'marketSet', h.premium ? 'premium' : 'all')
  }
  function listings(h) {
    const b = B.read(),
      r = h.rent,
      field = r ? 'rent' : 'price'
    let xs = D.items.filter((x) => x.group === h.group && x[field])
    const curated = xs.filter((x) => x.premium)
    const collected = curated.filter((x) => b.owned.has(x.id)).length
    if (curated.length && h.premium) xs = curated
    const travel = h.group === 6
    if (travel && h.region && h.region !== 'all') xs = xs.filter((x) => x.trip.region === h.region)
    const carTab = h.group === 0 && !r
    if (carTab && !h.premium) xs = xs.filter((x) => Boolean(x.year) === Boolean(h.used))
    const order = { low: 'Сначала дешевле', high: 'Сначала дороже' }
    const edition = (x) => x.city ? 3 : x.priceNote ? 2 : x.goodLife ? 1 : 0
    if (xs.some(edition)) order.latest = 'Сначала новинки'
    xs.sort((a, b) =>
      (h.sort === 'latest' && edition(b) - edition(a)) ||
      (a[field] - b[field]) * (h.sort === 'high' ? -1 : 1),
    )
    const toolbar = `<div class="wpSort">${select('Порядок', 'mSort', order, h.sort || 'low')}</div>`
    screen(
      D.groups[h.group],
      (carTab
        ? tabs({ new: 'Новые', used: 'С пробегом', premium: 'Премиум' }, 'carType', h.premium ? 'premium' : h.used ? 'used' : 'new')
        : curated.length
        ? premiumTabs(h, 'Все', `Премиум · ${collected}/${curated.length}`)
        : travel
          ? link('<b>Паспорт путешествий</b><em>›</em>', 'go:passport') +
            `<div class="wpSort">${select('Регион', 'mRegion', D.regions, h.region || 'all')}</div>`
          : section(
                h.group >= 6
                  ? h.group === 9
                    ? 'Без автопродления'
                    : 'Разовая оплата'
                  : r
                    ? 'Аренда'
                    : 'Купить',
              )) +
        toolbar +
        results(h, xs, (x, index) =>
          row(
            x,
            r,
            b.owned.has(x.id)
              ? 'В собственности'
              : b.active.has(x.id)
                ? x.monthly
                  ? 'Подключено'
                  : 'В аренде'
                : '',
            'offer:',
            '',
            index < 2,
          ),
        ),
    )
  }
  function gallery(h, x) {
    const ids = illustrations(x),
      i = h.slide || 0,
      id = ids[i]
    return `<div class="wpImage">${act(photo(id, x.name, true), 'photo', 'zoomPhoto', 'aria-label="Увеличить фото"')}
      ${ids.length > 1 ? act(`Фото ${i + 1} / ${ids.length} ›`, 'turnPhoto', 'nextPhoto') : ''}</div>`
  }
  function info(x) {
    const source = MarketPhotos.prices[x.number]
    const historical = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noreferrer">${label}</a>`
    let reason = 'Оценочная стоимость в долларах середины 2000-х.'
    if (x.city) {
      reason = x.estimate ? 'Оценка в ценах 2005 года. ' : ''
      if (source) reason += historical(source, x.estimate ? 'Ценовой ориентир' : x.number === 1412 ? 'Средняя цена билета · сезон 2005/06' : 'Цена в 2005 году')
    } else if (x.priceNote) {
      reason = (x.estimate ? 'Оценка в ценах 2005 года. ' : '') + historical(source, esc(x.priceNote))
      if (x.priceNote.includes('€'))
        reason += ' · ' + historical('https://fred.stlouisfed.org/data/AEXUSEU', 'Средний курс 2005 г. · $1,2449 за евро')
    } else if (x.goodLife && x.group === 1 && source) {
      reason = historical(source, 'Сделка 2005 года · реестр Нью-Йорка')
    } else if (x.goodLife && x.group !== 1) {
      reason = x.estimate
        ? 'Оценка в ценах 2005 года. ' + (source ? historical(source, 'Ориентир по серии или рынку') : '')
        : historical(source, x.year ? 'Объявление 2005 года' : 'Цена по архиву или каталогу')
      if (x.year) reason += ' Пробег и состояние условные.'
    } else if (x.group === 1 && x.number !== 40) {
      reason =
        'Объект и цена смоделированы по уровню цен Нью-Йорка в 2005 году. ' +
        historical(
          'https://taxadmin.org/wp-content/uploads/resources/07rev_est/schlain.pdf#page=6',
          'Продажи по районам',
        ) +
        ' · ' +
        historical(
          'https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2019/08/hvs_report_2005-part-2.pdf#page=60',
          'Обзор аренды',
        )
    } else if (x.year) {
      reason = source
        ? historical(source, 'Цена из объявления Greensheet, 2005 г.') +
          ' Характеристики лота могут отличаться.'
        : 'Оценка для 2005 года с учётом модели и возраста. Пробег условный.'
    } else if (x.trip && x.number >= 501) {
      const p = x.trip.sourcePage
      reason = source
        ? historical(source, 'Пакетный тур · сезон 2004–2005 гг.')
        : 'Оценка перелёта и размещения в ценах 2005 года.' +
          (p
            ? ' ' +
              historical(
                'https://bbmr.guam.gov/wp-bbmr-content/uploads/2016/10/03-Federal-Per-diem-Rates-OUTSIDE-CONUS-FOREIGN-OVERSEAS-ALL-AS-OF-10-2005.pdf#page=' +
                  p,
                'Ориентир по проживанию',
              )
            : '')
    } else if (x.service) {
      reason = source
        ? historical(
            source,
            [252, 255].includes(x.number)
              ? 'Оценка пакета по тарифам отелей 2005 года'
              : 'Ориентир цены · 2005 г.',
          )
        : 'Оценка стоимости услуги в ценах 2005 года.'
      if (x.monthly) reason += ' Условия абонемента игровые.'
    } else if (x.note) {
      reason = 'Оценка в ценах 2005 года. '
      if (source) {
        const label = [701, 709, 713].includes(x.number)
          ? 'Аукцион 2005 г. · близкая модель'
          : x.number === 726
            ? 'Цены у коллекционеров'
            : x.number === 721
              ? 'Архив цен серии'
              : 'Цены на часы в США'
        reason += historical(source, label)
      }
    } else if (source) reason = historical(source, 'Ориентир цены покупки · США')
    const subject =
      x.group === 1
        ? (x.priceNote ? 'Фото района или похожего объекта. Параметры жилья условные.' : 'Снимки района или здания.')
        : x.service
          ? 'Снимки разных лет иллюстрируют услугу или место.'
          : 'Фото модели или серии. Год съёмки и комплектация могут отличаться.'
    return `<details class="wpSource"><summary>О цене и фото</summary>
      ${reason} ${x.rent ? 'Тарифы аренды смоделированы.' : ''} ${subject}
      ${illustrations(x).map(credit).join('')}<small>Wikimedia Commons · уменьшено, WebP</small></details>`
  }
  function rental(x, h) {
    const home = x.group === 1,
      term = (h.term ??= home ? 'month' : 1),
      q = B.quote(x, term),
      total = q.fee + q.deposit
    return `${select('Период', 'leaseTerm', Object.fromEntries((home ? [14, 'month'] : B.terms).map((t) => [t, termName(t)])), term)}
      ${split('Аренда', money(q.fee))}${home ? split('Возвратный залог', money(q.deposit)) : ''}
      ${split(home ? 'Следующий платёж' : 'Возврат', stamp(B.due(today(), term, 1)))}
      <small>${home ? 'Продление вручную. Напомним за 3 дня. После даты платежа есть ещё 3 дня. Затем договор закроется, залог вернётся.' : 'Оплата за весь срок. Продление доступно накануне возврата. Скидка за длительный прокат учтена.'}</small>
      ${button('Оформить · ' + money(total), 'deal:lease')}`
  }
  function serviceDeal(x) {
    if (!x.monthly) {
      if (x.trip) {
        const { departure, until } = B.itinerary(B.read(), x)
        return `<div class="wpService"><b>${x.trip.country} · ${x.trip.port}</b>
        ${split(x.number === 254 ? 'Заезд' : 'Вылет', stamp(departure))}${split('Возвращение', stamp(until))}
        <small>${departure > today() ? 'После предыдущей поездки. ' : ''}Цена за одного в двухместном номере. Подтверждение придёт в SMS.</small></div>
        ${button('Забронировать · ' + money(x.price), 'deal:service')}
        ${link('Паспорт и документы <em>›</em>', 'go:passport')}`
      }
      return `<div class="wpService"><b>Разовая услуга</b>
        <small>После оплаты придёт SMS. Услуга не добавляется в имущество.</small></div>
        ${button('Оплатить' + ' · ' + money(x.price), 'deal:service')}`
    }
    const term = passTerm(x)
    return `${split('Срок', termName(term))}${split('Отключение', stamp(B.due(today(), term, 1)))}
      <small>Напомним за 3 дня. Без продления услуга отключится сама. Долгов и автосписаний нет.</small>
      ${button('Подключить · ' + money(x.price), 'deal:subscribe')}`
  }
  function contract(c) {
    if (c.pass)
      return `${section('Абонемент № ' + number(c))}${split('Отключение', stamp(c.due))}${split('За период', money(c.fee))}
      <small>Без автосписаний. ${B.canPay(c) ? 'Без продления услуга отключится в указанную дату.' : 'Продление с ' + stamp(c.notice) + '.'}</small>
      ${B.canPay(c) ? button('Продлить · ' + money(c.fee), 'deal:renew') : ''}`
    const status = alertText(c)
    return `${section('Договор № ' + number(c))}${split('Срок', termName(c.term))}${split('Начало', stamp(c.start))}
      ${split(c.deposit ? 'Дата платежа' : 'Дата возврата', stamp(c.due))}
      ${split('За период', money(c.fee))}${c.deposit ? split('Залог', money(c.deposit)) : ''}
      <small>${status || 'Продление с ' + stamp(c.notice)}. Без автосписаний.</small>
      ${B.canPay(c) ? button('Продлить · ' + money(c.fee), 'deal:renew') : ''}
      ${act(c.deposit ? 'Завершить аренду' : 'Вернуть автомобиль', 'deal:checkin')}`
  }
  const collectionBand = '<div class="wpCollection">MERCER <span>◆</span> COLLECTION</div>'
  function offer(h) {
    const x = D.byId.get(h.item),
      b = B.read(),
      c = b.active.get(x.id),
      o = b.owned.get(x.id)
    const rent = (h.rent ??= !x.price)
    const nav =
      !o && !c && x.price && x.rent
        ? tabs({ buy: 'Купить', rent: 'Арендовать' }, 'mode', rent ? 'rent' : 'buy')
        : ''
    let deal
    if (o)
      deal = `${section('В собственности')}${split('Куплено', stamp(o.date))}${split('Цена покупки', money(-o.amount))}
      ${x.group === 0 ? split('Номер · NY', number(o)) : split('Свидетельство', number(o))}
      <small>Обратный выкуп за ${x.group === 1 ? 90 : 80}% стоимости.</small>
      ${button('Продать · ' + money(B.sale(x)), 'deal:resale')}`
    else if (x.retired) deal = emptyMsg('Товар снят с продажи.')
    else if (c) deal = contract(c)
    else if (x.service) deal = serviceDeal(x)
    else deal = rent ? rental(x, h) : button('Купить · ' + price(x, false), 'deal:acquire')
    screen(
      'Предложение',
      `${x.premium ? collectionBand : ''}${gallery(h, x)}<div class="productBody"><div class="productTitle"><b>${esc(x.name)}</b>${act(fav(x.id) ? '★' : '☆', 'star', 'star', 'aria-label="Избранное" aria-pressed="' + fav(x.id) + '"')}</div>
      ${x.year ? '<div class="wpMileage">' + odometer(x) + '</div>' : ''}<small>${esc(x.details)}</small>${nav}${deal}${!rent && !o && !c && !x.retired && !x.monthly && x.price ? Goals.control('market', x.id) : ''}${x.note ? `<div class="wpNote">${esc(x.note)}</div>` : ''}${info(x)}</div>`,
      'Фото',
      'photo',
    )
  }
  function owned(h) {
    const b = B.read(),
      xs = [...b.owned.keys()].reverse().map((id) => D.byId.get(id))
    const collected = xs.filter((x) => x.premium)
    if (!collected.length) h.premium = false
    const heading = collected.length
      ? premiumTabs(h, 'Все · ' + xs.length, 'Коллекция · ' + collected.length)
      : section('В собственности · ' + xs.length)
    const value = xs.reduce((v, x) => v + x.price, 0)
    const funds = Securities.assets()
    const deposit = [...b.active.values()].reduce((a, c) => a + c.deposit, 0)
    screen(
      'Имущество',
      `<div class="capital"><small>ОБЩИЙ КАПИТАЛ</small><strong>${money(totals().balance + value + deposit + funds.total)}</strong>
      ${split('На счёте', money(totals().balance))}${split('Покупки', money(value))}${funds.shares ? split('Акции', money(funds.shares)) : ''}${funds.savings ? split('Вклады', money(funds.savings)) : ''}${funds.held ? split('Резерв заявок', money(funds.held)) : ''}${deposit ? split('Залоги', money(deposit)) : ''}</div>
      ${heading}${results(h, h.premium ? collected : xs, (x) => row(x, false, 'Куплено ' + stamp(b.owned.get(x.id).date), 'offer:', 'Продать · ' + money(B.sale(x))))}`,
    )
  }
  function contracts(h) {
    const b = B.read(),
      xs = [...b.active.values()].sort((a, b) => a.due.localeCompare(b.due))
    const old = b.history.filter((c) => c.end).reverse()
    screen(
      'Договоры',
      section('Действующие · ' + xs.length) +
        results(h, xs, (c) =>
          row(
            D.byId.get(c.ref),
            true,
            alertText(c) || leaseText(c),
            'offer:',
            money(c.fee) + ' / ' + termName(c.term).toLowerCase(),
          ),
        ) +
        (old.length
          ? `<details class="wpSource"><summary>Архив · ${old.length}</summary>${old.map((c) => `<p><b>${esc(D.byId.get(c.ref).name)}</b> · № ${number(c)}<br>${stamp(c.start)} — ${stamp(c.end)}<br>${B.labels[c.status]} · ${money(c.count * c.fee)} за ${c.pass ? 'услугу' : 'аренду'}</p>`).join('')}</details>`
          : ''),
    )
  }
  function message(l) {
    const x = D.byId.get(l.ref)
    if (l.type === 'reminder')
      return (
        l.title +
        '. Отключение ' +
        stamp(l.until) +
        '. Продлить за ' +
        money(x.price) +
        ' можно в Market → Мои договоры.'
      )
    if (l.type === 'renew' && x.monthly && l.until)
      return l.title + '. Продлено до ' + stamp(l.until) + '. Списано ' + money(-l.amount) + '.'
    if (l.type === 'expired' && x.monthly) return l.title + '. Услуга отключена. Средства не списаны.'
    if (l.type === 'subscribe')
      return (
        l.title +
        '. Подключено до ' +
        stamp(B.due(l.date, passTerm(x), 1)) +
        '. Списано ' +
        money(-l.amount) +
        '.'
      )
    if (l.type === 'takeoff')
      return `${l.title} · ${x.trip.port}. Начало поездки ${stamp(l.date)}. Отметка в паспорте. Приятного отдыха!`
    if (l.type === 'landed')
      return `${l.title} · ${stamp(l.date)}. С возвращением в Нью-Йорк! Паспорт обновлён.`
    if (l.type === 'service' && x.trip && l.departure)
      return `Бронь № ${number(l)}. ${l.title} (${x.trip.port}), ${stamp(l.departure)} — ${stamp(l.until)}. Списано ${money(-l.amount)}. ${x.number === 254 ? 'Ваучер' : 'Билет'} до возвращения в разделе «Паспорт путешествий».`
    if (l.type === 'service' && x.group === 6)
      return 'Бронь № ' + number(l) + ' подтверждена. ' + l.title + '. Списано ' + money(-l.amount) + '.'
    const operation = {
      service: 'Оплата услуги',
      acquire: 'Покупка',
      resale: 'Продажа',
      lease: 'Аренда',
      renew: x.monthly ? 'Услуга продлена' : 'Аренда продлена',
      checkin: 'Возврат',
      expired: 'Аренда завершена',
    }
    const amount =
      l.amount === 0 ? 'Без списания' : (l.amount > 0 ? 'Зачислено ' : 'Списано ') + money(Math.abs(l.amount))
    return operation[l.type] + ' · ' + l.title + '.\n' + amount + '.'
  }
  function mail(h) {
    const xs = db.ledger.filter((l) => B.accepts(l.type)).reverse()
    screen(
      'Сообщения',
      alerts(B.read())
        .map((c) => link(D.byId.get(c.ref).name + ' · ' + alertText(c), 'offer:' + c.ref, 'alarm'))
        .join('') + results(h, xs, (l) => smsReceipt(l, 'MERCER Market', message(l))),
    )
  }
  const screens = {
    market: landing,
    passport: Passport.view,
    depart: categories,
    listings,
    offer,
    estate: owned,
    contracts,
    mMail: mail,
    stars: (h) =>
      screen(
        'Избранное',
        results(
          h,
          favorites().map((k) => D.byId.get(k)),
          (x) => row(x, !x.price),
        ),
      ),
    mPhoto: (h) => {
      const x = D.byId.get(h.item),
        ids = illustrations(x),
        i = h.slide || 0
      screen(
        'Фото ' + (i + 1) + ' / ' + ids.length,
        `<div class="bigPhoto">${photo(ids[i], x.name, true)}<b>${esc(x.name)}</b>${credit(ids[i])}</div>`,
        ids.length > 1 ? 'Ещё фото' : 'Назад',
        ids.length > 1 ? 'turnPhoto' : 'back',
      )
    },
  }
  const isPage = (h) => Object.hasOwn(screens, h.id)
  function view(h) {
    if (!isPage(h)) return false
    screens[h.id](h)
    return true
  }
  function change(el) {
    if (el.name === 'mSort' || el.name === 'mRegion') {
      here()[el.name === 'mSort' ? 'sort' : 'region'] = el.value
      here().scroll = here().index = 0
      render()
      return true
    }
    if (el.name === 'leaseTerm') {
      here().term = el.value === 'month' ? el.value : Number(el.value)
      refresh()
      return true
    }
    return false
  }
  async function trade(type, h) {
    const b = B.read(),
      x = D.byId.get(h.item),
      c = b.active.get(x.id)
    const extra = {},
      day0 = today()
    let text
    if (type === 'acquire') text = 'Купить за ' + money(x.price) + '?'
    else if (type === 'service' && x.trip) {
      Object.assign(extra, B.itinerary(b, x, day0))
      text = `${stamp(extra.departure)} — ${stamp(extra.until)}\nПодтвердить бронь за ${money(x.price)}?`
    } else if (type === 'service') text = 'Оплатить услугу за ' + money(x.price) + '?'
    else if (type === 'subscribe')
      text =
        'Подключить до ' +
        stamp(B.due(day0, passTerm(x), 1)) +
        ' за ' +
        money(x.price) +
        '? Без автопродления.'
    else if (type === 'resale') {
      extra.parent = b.owned.get(x.id).id
      text = 'Продать за ' + money(B.sale(x)) + '?'
    } else if (type === 'lease') {
      extra.term = h.term
      const { fee, deposit } = B.quote(x, h.term)
      text =
        'Аренда · ' +
        termName(h.term) +
        '\nСписать ' +
        money(fee + deposit) +
        (deposit ? ' с учётом залога' : '') +
        '?'
    } else if (type === 'renew') {
      extra.parent = c.id
      text = 'Продлить до ' + stamp(B.due(c.start, c.term, c.count + 1)) + ' за ' + money(c.fee) + '?'
    } else if (type === 'checkin') {
      extra.parent = c.id
      text =
        'Вернуть сейчас? Остаток срока не компенсируется.' +
        (c.deposit ? ' Залог ' + money(c.deposit) + ' вернётся на счёт.' : '')
    } else return
    if (!confirm(x.name + '\n' + text)) return
    if (day0 !== today()) throw Error('Дата изменилась. Проверьте условия заново.')
    const op = await B.transact(type, x.id, extra)
    h.scroll = 0
    render()
    Sound.play(op.amount > 0 ? 'credit' : 'sms')
    smsNotice('MERCER Market', message(op))
  }
  async function handle(a, b) {
    const h = here()
    if (!isPage(h)) return false
    switch (a) {
      case 'leaf':
        Passport.turn(b)
        break
      case 'destinations':
        go('listings', { group: 6, rent: false })
        break
      case 'marketHome': {
        const ix = path.findLastIndex((p) => p.id === 'market')
        if (ix >= 0) {
          path.length = ix + 1
          render()
        } else go('market')
        break
      }
      case 'catalog':
        go('depart', { rent: b === 'rent', service: b === 'service' })
        break
      case 'group':
        go('listings', { group: Number(b), rent: h.rent })
        break
      case 'marketSet':
        h.premium = b === 'premium'
        h.scroll = h.index = 0
        render()
        break
      case 'carType':
        h.premium = b === 'premium'
        h.used = b === 'used'
        h.scroll = h.index = 0
        render()
        break
      case 'paging':
        h.index += b === 'next' ? 1 : -1
        h.scroll = 0
        render()
        break
      case 'offer':
        go('offer', { item: b, rent: h.rent })
        break
      case 'mode':
        h.rent = b === 'rent'
        refresh()
        break
      case 'turnPhoto':
        h.slide = ((h.slide || 0) + 1) % illustrations(D.byId.get(h.item)).length
        refresh()
        break
      case 'photo':
        go('mPhoto', { item: h.item, slide: h.slide })
        break
      case 'star':
        await Store.save(() => {
          db.favorites = fav(h.item)
            ? db.favorites.filter((id) => id !== h.item)
            : [h.item, ...(db.favorites || [])]
        })
        refresh()
        break
      case 'deal':
        await trade(b, h)
        break
      default:
        return false
    }
    return true
  }
  return { view, handle, isPage, change, bankButton, businessCard, calendar, message }
})()
