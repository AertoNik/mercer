'use strict'
const Market = (() => {
  const B = MarketBook,
    D = MarketData
  const fav = (id) => (db.favorites || []).includes(id)
  const stamp = (d) =>
    date(d).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' })
  const number = (l) => l.id.slice(0, 6).toUpperCase()
  const termName = (t) => (t === 'month' ? 'Месяц' : t === 1 ? '1 день' : t === 3 ? '3 дня' : t + ' дней')
  const period = (x) => (x.group === 1 ? 'мес.' : 'сут.')
  const link = (s, a, cls = '') => act(s, a, 'wapLink ' + cls)
  const button = (s, a, off = false) => act(s, a, 'btn primary', off ? 'disabled' : '')
  const photo = (id, alt = '') => `<img src="./assets/market/${id}.webp" loading="lazy" alt="${esc(alt)}">`
  const credit = (id) => {
    const [title, author, license, url] = MarketPhotos[id]
    const commons = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(title)
    return `<div class="source"><a href="${esc(commons)}" target="_blank" rel="noreferrer">${esc(author)}</a> · ${url ? `<a href="${esc(url)}" target="_blank" rel="noreferrer">${esc(license)}</a>` : esc(license)}</div>`
  }
  const illustrations = (x) =>
    [x.number, x.number + 100]
      .filter((i) => MarketPhotos[i])
      .sort((a, b) => (x.number === 13 || x.number === 2 ? b - a : a - b))
  const price = (x, r) => (r ? money(x.rent * 100) + ' / ' + period(x) : money(x.price))
  const leaseText = (c) => (c.deposit ? 'Оплата ' + stamp(c.due) : 'Возврат ' + stamp(c.due))
  function alertText(c) {
    if (!B.canPay(c)) return ''
    if (!c.deposit) return 'Завтра возврат · можно продлить'
    if (today() > c.due) return 'Просрочка · оплатите до ' + stamp(shift(c.until, -1)) + ' включительно'
    return today() === c.due ? 'Сегодня день оплаты' : 'Скоро платёж · ' + stamp(c.due)
  }
  const alerts = (b) => [...b.active.values()].filter((c) => alertText(c))
  function calendar(day) {
    return [...B.read().active.values()]
      .filter((c) => c.due === day || (day === today() && B.canPay(c, day)))
      .map((c) => {
        const label = day === c.due ? (c.deposit ? 'Платёж · ' + money(c.fee) : 'Возврат авто') : alertText(c)
        return act(esc(D.byId.get(c.ref).name) + ' · ' + label, 'go:contracts')
      })
      .join('')
  }
  function bankButton() {
    const n = alerts(B.read()).length
    return button('MERCER Market' + (n ? ' · сроки аренды (' + n + ')' : '') + '  ›', 'go:market')
  }
  function businessCard(rank) {
    const owner = person(),
      sign = owner
        .trim()
        .split(/\s+/u)
        .slice(0, 2)
        .map((p) => Array.from(p)[0])
        .join('')
        .toUpperCase()
    return `<div class="plaque paper rankCard rank${rank}"><div class="callingBrand">MERCER<span>C O R P O R A T I O N</span></div>
    ${rank > 1 ? `<i class="crest">${rank === 9 ? esc(sign) : 'M'}</i>` : ''}
    <div class="callingName"><b>${esc(owner.slice(0, 32))}</b><span>${ranks[rank][0].toUpperCase()}</span></div>
    <div class="callingFoot">MANHATTAN &nbsp; · &nbsp; NEW YORK</div></div>`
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
      <div class="depart">${act('Купить', 'catalog:buy', '')}${act('Арендовать', 'catalog:rent', '')}</div>
      ${a.map((c) => link(esc(D.byId.get(c.ref).name) + ' · ' + alertText(c), 'offer:' + c.ref, 'alarm')).join('')}
      ${section('Личный кабинет')}
      ${row('Моё имущество', b.owned.size, 'estate') + row('Мои договоры', b.active.size, 'contracts') + row('Избранное', db.favorites?.length, 'stars') + row('Сообщения', ops.length, 'mMail')}
      <div class="finePrint">${D.items.length} предложений · Цены в виртуальных долларах США. Реальных платежей нет.</div>`,
      'Купить',
      'catalog:buy',
    )
  }
  function categories(h) {
    const rent = h.rent
    const list = D.groups
      .map((s, i) => {
        const xs = D.items.filter((x) => x.group === i && (rent ? x.rent : x.price))
        if (!xs.length) return ''
        return link(
          `${photo([6, 29, 42, 62, 84, 94][i])}<span><b>${s}</b><small>${xs.length} · от ${price(
            xs.reduce((a, b) => (a[rent ? 'rent' : 'price'] < b[rent ? 'rent' : 'price'] ? a : b)),
            rent,
          )}</small></span><em>›</em>`,
          'group:' + i,
          'category',
        )
      })
      .join('')
    screen(
      rent ? 'Аренда' : 'Покупка',
      section(rent ? 'Аренда по календарю' : 'Каталог товаров') +
        list +
        (rent
          ? '<div class="finePrint">Автомобили возвращаются в день окончания срока. Жильё можно продлевать вручную. Автоматических списаний нет.</div>'
          : ''),
    )
  }
  function row(x, rent, subtitle = '', action = 'offer:', cost = '') {
    return link(
      `${photo(illustrations(x)[0])}<span><b>${esc(x.name)}</b><small>${esc(subtitle || x.details)}</small><strong>${cost || price(x, rent)}</strong></span><em>›</em>`,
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
  function listings(h) {
    const b = B.read(),
      r = h.rent,
      field = r ? 'rent' : 'price'
    let xs = D.items.filter((x) => x.group === h.group && x[field])
    xs.sort((a, b) => (a[field] - b[field]) * (h.sort === 'high' ? -1 : 1))
    const toolbar = `<div class="wpSort">${select('Цена', 'mSort', { low: 'Сначала дешевле', high: 'Сначала дороже' }, h.sort || 'low')}</div>`
    screen(
      D.groups[h.group],
      section(r ? 'Аренда' : 'Купить') +
        toolbar +
        results(h, xs, (x) =>
          row(x, r, b.owned.has(x.id) ? 'В собственности' : b.active.has(x.id) ? 'В аренде' : ''),
        ),
    )
  }
  function gallery(h, x) {
    const ids = illustrations(x),
      i = h.slide || 0,
      id = ids[i]
    return `<div class="wpImage">${act(photo(id, x.name), 'photo', 'zoomPhoto', 'aria-label="Увеличить фото"')}
      ${ids.length > 1 ? act(`Фото ${i + 1} / ${ids.length} ›`, 'turnPhoto', 'nextPhoto') : ''}</div>`
  }
  function info(x, h) {
    const source = MarketPhotos.prices[x.number]
    return `<details class="wpSource"><summary>О цене и фото</summary>
      ${source ? `<a href="${esc(source)}" target="_blank" rel="noreferrer">Ориентир цены покупки · США</a>` : 'Оценочная стоимость в долларах середины 2000-х.'}
      ${x.rent ? ' Тарифы аренды игровые.' : ''}
      ${x.group === 1 ? ' Район или здание реальны. Объект, метраж и условия сделки смоделированы. На фото район или фасад.' : ' Фото иллюстрируют модель или серию. Год съёмки и комплектация могут отличаться.'}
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
  function contract(c) {
    const status = alertText(c)
    return `${section('Договор № ' + number(c))}${split('Срок', termName(c.term))}${split('Начало', stamp(c.start))}
      ${split(c.deposit ? 'Дата платежа' : 'Дата возврата', stamp(c.due))}
      ${split('За период', money(c.fee))}${c.deposit ? split('Залог', money(c.deposit)) : ''}
      <small>${status || 'Продление с ' + stamp(c.notice)}. Без автосписаний.</small>
      ${B.canPay(c) ? button('Продлить · ' + money(c.fee), 'deal:renew') : ''}
      ${act(c.deposit ? 'Завершить аренду' : 'Вернуть автомобиль', 'deal:checkin')}`
  }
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
    else if (c) deal = contract(c)
    else deal = rent ? rental(x, h) : button('Купить · ' + price(x, false), 'deal:acquire')
    screen(
      'Предложение',
      `${gallery(h, x)}<div class="productBody"><div class="productTitle"><b>${esc(x.name)}</b>${act(fav(x.id) ? '★' : '☆', 'star', 'star', 'aria-label="Избранное" aria-pressed="' + fav(x.id) + '"')}</div>
      <small>${esc(x.details)}</small>${nav}${deal}${info(x, h)}</div>`,
      'Фото',
      'photo',
    )
  }
  function owned(h) {
    const b = B.read(),
      xs = [...b.owned.keys()].reverse().map((id) => D.byId.get(id))
    const value = xs.reduce((v, x) => v + x.price, 0)
    const deposit = [...b.active.values()].reduce((a, c) => a + c.deposit, 0)
    screen(
      'Имущество',
      `<div class="capital"><small>ОБЩИЙ КАПИТАЛ</small><strong>${money(totals().balance + value + deposit)}</strong>
      ${split('На счёте', money(totals().balance))}${split('Покупки', money(value))}${deposit ? split('Залоги', money(deposit)) : ''}</div>
      ${section('В собственности · ' + xs.length)}${results(h, xs, (x) => row(x, false, stamp(b.owned.get(x.id).date)))}`,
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
          ? `<details class="wpSource"><summary>Архив · ${old.length}</summary>${old.map((c) => `<p><b>${esc(D.byId.get(c.ref).name)}</b> · № ${number(c)}<br>${stamp(c.start)} — ${stamp(c.end)}<br>${B.labels[c.status]} · ${money(c.count * c.fee)} за аренду</p>`).join('')}</details>`
          : ''),
    )
  }
  function mail(h) {
    const xs = db.ledger.filter((l) => B.accepts(l.type)).reverse()
    screen(
      'Сообщения',
      alerts(B.read())
        .map((c) => link(D.byId.get(c.ref).name + ' · ' + alertText(c), 'offer:' + c.ref, 'alarm'))
        .join('') +
        results(
          h,
          xs,
          (l) =>
            `<article class="receipt"><b>${B.labels[l.type]} · ${stamp(l.date)}</b><p>${esc(l.title)}<br>${l.amount === 0 ? 'Без списания' : (l.amount > 0 ? 'Зачислено ' : 'Списано ') + money(Math.abs(l.amount))}</p></article>`,
        ),
    )
  }
  const screens = {
    market: landing,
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
          (db.favorites || []).map((k) => D.byId.get(k)),
          (x) => row(x, !x.price),
        ),
      ),
    mPhoto: (h) => {
      const x = D.byId.get(h.item),
        ids = illustrations(x),
        i = h.slide || 0
      screen(
        'Фото ' + (i + 1) + ' / ' + ids.length,
        `<div class="bigPhoto">${photo(ids[i], x.name)}<b>${esc(x.name)}</b>${credit(ids[i])}</div>`,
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
    if (el.name === 'mSort') {
      here().sort = el.value
      here().index = 0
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
    toast(
      'SMS · MERCER Market\n' +
        B.labels[type] +
        ' · ' +
        x.name +
        (op.amount ? '\n' + (op.amount > 0 ? '+' : '') + money(op.amount) : ''),
    )
  }
  async function handle(a, b) {
    const h = here()
    if (!isPage(h)) return false
    switch (a) {
      case 'marketHome': {
        const ix = path.findLastIndex((p) => p.id === 'market')
        if (ix >= 0) {
          path.length = ix + 1
          render()
        } else go('market')
        break
      }
      case 'catalog':
        go('depart', { rent: b === 'rent' })
        break
      case 'group':
        go('listings', { group: Number(b), rent: h.rent })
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
  return { view, handle, isPage, change, bankButton, businessCard, calendar }
})()
