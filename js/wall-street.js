'use strict'
const WallStreet = (() => {
  const T = Tape,
    B = Securities
  const nav = { market: 'Рынок', hold: 'Портфель', save: 'Вклады', log: 'Операции' }
  const isPage = (h) => ['broker', 'ticker', 'ticket', 'certificate', 'invest'].includes(h.id)
  const signed = (n) => `<b class="${n < 0 ? 'down' : 'up'}">${n > 0 ? '+' : ''}${money(n)}</b>`
  const price = (p) => '$' + (p / 100).toFixed(2)
  const pct = (v, r) =>
    `<strong class="${v < r ? 'down' : 'up'}">${v < r ? '▼' : v > r ? '▲' : '–'} ${Math.abs((100 * (v - r)) / r).toFixed(2)}%</strong>`
  const bar = (t) => `<div class="ssBar">${t}</div>`
  const hint = (t) => `<div class="ssHint">${t}</div>`
  const btn = (t, a, off = false) => act(t, a, 'btn primary', off ? 'disabled' : '')
  function chart(x, s, n) {
    const points = []
    for (let d = s.last - n + 1; d <= s.last; d++) {
      if (!T.close(d)) continue
      const q = T.quote(x, { last: d, step: d === s.last ? s.step : 3 })
      points.push(...(n === 7 ? q.ticks : [q.price]))
    }
    const hi = Math.max(...points),
      lo = Math.min(...points)
    const line = points
      .map(
        (p, i) =>
          `${((i * 312) / Math.max(1, points.length - 1)).toFixed(1)},${(hi === lo ? 53 : 96 - (86 * (p - lo)) / (hi - lo)).toFixed(1)}`,
      )
      .join(' ')
    const col = points.at(-1) >= points[0] ? '#b4ed78' : '#ff9579'
    return `<div class="ssPlot"><div>${T.display(s.last - n + 1)} — ${T.display(s.last)}<b>${price(hi)}</b></div>
   <svg viewBox="0 0 312 106" role="img" aria-label="График за ${n} дн. Минимум ${price(lo)}, максимум ${price(hi)}">
   <path d="M0 10H312 M0 32H312 M0 53H312 M0 74H312 M0 96H312 M52 0V106 M104 0V106 M156 0V106 M208 0V106 M260 0V106" stroke="#416073" stroke-dasharray="2 3"/>
   <polygon points="0,106 ${line} 312,106" fill="${col}" opacity=".09"/>
   <polyline fill="none" stroke="${col}" stroke-linejoin="round" stroke-width="2" points="${line}"/></svg>
   <div>USD · ${n === 7 ? 'по сессиям' : 'по дням'}<b>${price(lo)}</b></div></div>
   ${tabs({ 7: '7 дней', 30: 'Месяц', 365: 'Год' }, 'ssRange', n)}`
  }
  function market(s) {
    const news = T.news(s)
    return `${news.length ? `<details class="ssNews"><summary>Новости · ${news[0].text}</summary>${news.map((i) => `<p>${T.display(i.d)} · ${i.text}</p>`).join('')}</details>` : ''}
   <div class="ssLine ssHead"><span>Компания</span><span>Цена</span><span>За день</span></div>
   ${T.stocks
     .map((x) => {
       const q = T.quote(x, s)
       return act(
         `<span><b>${x.code}</b><small>${esc(x.name)}</small></span><span>${price(q.price)}</span>${pct(q.price, q.prev)}`,
         'ssStock:' + x.code,
         'ssLine',
       )
     })
     .join('')}
   <details><summary>Условия торгов</summary>
   Игровой рынок на основе цен конца 2005 года. Часть стартовых цен оценочная. Дальнейшие котировки и новости вымышлены.
   <p>Сессии по Нью-Йорку в 09:30, 12:00, 14:30 и 16:00. В короткие дни закрытие в 13:00. Вне торгов доступны лимитные заявки на ближайшее открытие. Комиссия $4.95 за исполненную сделку.</p>
   В первый торговый день квартала до исполнения заявок начисляются дивиденды за ранее купленные акции. Выплата уменьшает цену открытия. Ни прибыль, ни убыток не меняют зарплату или карьеру.</details>`
  }
  function portfolio(b, s) {
    const a = B.assets(b)
    return `<div class="ssCard"><small>ПОРТФЕЛЬ АКЦИЙ</small><strong>${money(a.shares)}</strong>
    ${split('По открытым позициям', signed(a.shares - a.cost))}${split('По продажам', signed(b.profit))}
    ${split('Дивиденды', money(b.dividends))}${a.held ? split('Резерв заявок', money(a.held)) : ''}</div>
    ${b.orders.size ? bar('Заявки на открытие') : ''}
    ${[...b.orders.values()]
      .map(
        (
          o,
        ) => `<div class="ssBody">${split(o.ref + ' · ' + (o.side === 'buy' ? 'Купить' : 'Продать') + ' ' + o.qty + ' шт.', money(o.limit))}
    ${T.display(o.open)} · 09:30 · ${o.hold ? 'Резерв ' + money(o.hold) : 'Акции зарезервированы'}
    ${act('Отменить заявку', 'ssCancel:' + o.id)}</div>`,
      )
      .join('')}
    ${bar('Мои акции')}
    ${
      [...b.stocks]
        .map(([code, p]) => {
          const amount = T.quote(T.byId.get(code), s).price * p.qty
          return act(
            `<span>${code} · ${p.qty} шт.</span><span>${money(amount)} ${signed(amount - p.cost)}</span>`,
            'ssStock:' + code,
            'ssRow',
          )
        })
        .join('') || hint('После покупки здесь появятся акции и их текущая стоимость.')
    }
    ${hint('В себестоимость включена комиссия за покупку. При продаже вычитается ещё $4.95.')}`
  }
  function ticker(b, s, h) {
    const x = T.byId.get(h.code),
      q = T.quote(x, s),
      p = b.stocks.get(x.code)
    const change = pct(q.price, q.prev)
    return `<div class="ssName"><b>${esc(x.name)}</b> · ${x.code}<div>${price(q.price)} ${change}</div></div>
    ${chart(x, s, h.range || 7)}
    <div class="ssBody"><div class="flex">${btn('Купить', 'ssTrade:buy')}${btn('Продать', 'ssTrade:sell', !B.available(b, x.code))}</div>
    ${p ? split('У вас · ' + p.qty + ' шт.', signed(q.price * p.qty - p.cost)) + split('Средняя с комиссией', money(Math.round(p.cost / p.qty))) : ''}
    ${split('Открытие', price(q.ticks[0]))}${split('Мин. / макс.', price(Math.min(...q.ticks)) + ' / ' + price(Math.max(...q.ticks)))}
    ${split('Отрасль', T.sectors[x.sector])}${split('Риск', T.risks[x.risk])}
    ${split('Дивиденды', x.yieldBP ? 'Раз в квартал' : 'Нет')}
    ${x.yieldBP ? split('Ориентир за год', B.rate(x.yieldBP)) : ''}
    ${x.yieldBP ? split('Следующая отсечка', T.display(T.nextQuarter(s.last))) : ''}</div>`
  }
  function deposits(b, s) {
    return `${b.deposits.size ? bar('Действующие вклады') : ''}
    ${[...b.deposits.values()].map((o) => act(`<span>${money(o.sum)} · ${B.rate(o.bp)}<small>До ${T.display(o.end)}</small></span><b>Сертификат ›</b>`, 'ssCert:' + o.id, 'ssRow')).join('')}
    ${bar('Новый вклад · годовые ставки')}
    ${B.plans.map(([m, , min]) => act(`<span>${m} мес.</span><b>${B.rate(B.terms(s.day, m, min * 100).bp)}</b><span>от ${money(min * 100)} ›</span>`, 'ssPlan:' + m, 'ssRow')).join('')}
    ${hint('Ставка фиксируется при открытии. Начисление по фактическим дням из расчёта 365 дней в году. В конце срока сумма и проценты вернутся автоматически. При досрочном закрытии проценты не выплачиваются.')}
    ${b.interest ? bar('Получено процентов · ' + money(b.interest)) : ''}`
  }
  function certificate(o) {
    return `<div class="ssCert"><div>MERCER PRIVATE BANK</div><h3>Депозитный сертификат</h3>
    № ${o.id.slice(0, 8).toUpperCase()}<strong>${money(o.sum)}</strong>${esc(person())}
    <hr>${split('Внесено', T.display(T.dateOf(o.at)))}${split('Срок', o.months + ' мес.')}
    ${split('Ставка', B.rate(o.bp))}${split('Выплата', T.display(o.end))}
    ${split('Проценты', money(o.interest))}<hr>${split('К получению', money(o.sum + o.interest))}</div>
    <div class="ssBody">${act('Закрыть досрочно', 'ssClose:' + o.id, 'btn danger')}</div>`
  }
  function ticket(h, b, s) {
    const savings = h.id === 'invest',
      buy = h.side === 'buy',
      x = T.byId.get(h.code)
    const min = savings ? B.plans.find((p) => p[0] === h.months)[2] : 1
    const v = savings ? 0 : T.quote(x, s).price
    return `<form class="ssForm">${
      savings
        ? bar('Вклад на ' + h.months + ' мес. · от ' + money(min * 100))
        : bar((buy ? 'Покупка' : 'Продажа') + ' · ' + x.code + ' · ' + money(v)) +
          (!buy ? split('Доступно акций', B.available(b, x.code)) : '')
    }
    ${input(savings ? 'Сумма в долларах' : 'Количество акций', 'qty', min, 'text', 'required maxlength="14" inputmode="' + (savings ? 'decimal' : 'numeric') + '"')}
    ${
      !savings && !s.open
        ? input(
            buy ? 'Максимум за акцию, $' : 'Минимум за акцию, $',
            'limit',
            (v / 100).toFixed(2),
            'text',
            'required maxlength="12" inputmode="decimal"',
          ) +
          hint(
            'Только на открытие ' +
              T.display(s.next) +
              ' в 09:30. При неподходящей цене заявка снимется без комиссии.',
          )
        : ''
    }
    <div class="ssCalc" aria-live="polite"></div>
    <button type="submit" class="btn primary">${savings ? 'Открыть вклад' : s.open ? (buy ? 'Купить' : 'Продать') : 'Оставить заявку'}</button></form>`
  }
  function calculate(form, h, s) {
    const parse = (v, unit) => {
      if (!(unit ? /^\d+$/ : /^\d+([.,]\d{1,2})?$/).test(v)) throw Error('Проверьте формат числа')
      return unit ? Number(v) : cents(v.replace(',', '.'))
    }
    const v = form.elements.qty.value
    if (h.id === 'invest') {
      const sum = parse(v, false),
        o = B.terms(s.day, h.months, sum)
      return [
        { type: 'deposit', ref: 'USD', months: h.months, sum },
        [
          ['Взнос', money(sum)],
          ['Годовая ставка', B.rate(o.bp)],
          ['Дата выплаты', T.display(o.end)],
          ['Проценты', money(o.interest)],
          ['Итого', money(sum + o.interest)],
        ],
      ]
    }
    const qty = parse(v, true),
      ref = h.code,
      side = h.side,
      buy = side === 'buy',
      limit = s.open ? T.quote(T.byId.get(ref), s).price : parse(form.elements.limit.value, false)
    if (qty < 1 || qty > 1e6 || limit < 1 || limit > 1e8) throw Error('Проверьте цену и количество')
    const net = qty * limit + (buy ? B.fee : -B.fee)
    if (net <= 0) throw Error('Выручка должна превышать комиссию')
    return [
      s.open
        ? { type: buy ? 'stockBuy' : 'stockSell', ref, qty }
        : { type: 'reserve', side, ref, qty, limit },
      [
        [
          (buy ? 'Купить ' : 'Продать ') + qty + ' ' + ref,
          (s.open ? 'по ' : buy ? 'до ' : 'от ') + money(limit),
        ],
        ['Комиссия при сделке', '$4.95'],
        [
          s.open ? (buy ? 'К списанию' : 'К получению') : buy ? 'В резерв' : 'Минимум к получению',
          money(net),
        ],
      ],
    ]
  }
  function preview() {
    const f = page.querySelector('.ssForm')
    if (!f) return
    const out = f.querySelector('.ssCalc')
    try {
      out.innerHTML = calculate(f, here(), T.session(T.now()))[1]
        .map(([a, b]) => split(a, b))
        .join('')
    } catch (e) {
      out.textContent = e.message
    }
  }
  function history(h) {
    const list = db.ledger.filter((l) => B.accepts(l.type)).reverse()
    return (
      list
        .slice(0, h.limit || 15)
        .map(
          (l) =>
            `<div class="ssRecord"><b>${T.display(T.dateOf(l.at))} · ${T.clock(l.at)}</b><div>${esc(B.sms(l))}</div></div>`,
        )
        .join('') + (list.length > (h.limit || 15) ? act('Ещё операции', 'ssMore') : '') ||
      emptyMsg('Здесь будут сделки и выплаты.')
    )
  }
  function view(h) {
    if (!isPage(h)) return false
    const b = B.read(),
      at = T.now(),
      s = T.session(at)
    h.session = s.key
    const status = `<div class="ssHeader"><b>MS <i>·</i> WALL STREET</b><span id="ssClock">NY ${T.clock(at)}</span></div>
   <div class="ssState">${s.open ? 'Торги до ' + T.clock(s.end) : 'Открытие ' + T.display(s.next) + ' · 09:30'}<span>Симуляция</span></div>`
    let body,
      label = 'Назад',
      action = 'back'
    if (h.id === 'broker') {
      h.tab ??= 'market'
      body =
        tabs(nav, 'ssTab', h.tab) +
        {
          market: () => market(s),
          hold: () => portfolio(b, s),
          save: () => deposits(b, s),
          log: () => history(h),
        }[h.tab]()
      label = h.tab === 'market' ? 'Портфель' : 'Рынок'
      action = 'ssTab:' + (h.tab === 'market' ? 'hold' : 'market')
    } else if (h.id === 'ticker') {
      body = ticker(b, s, h)
      label = 'Купить'
      action = 'ssTrade:buy'
    } else if (h.id === 'certificate') {
      body = b.deposits.has(h.key)
        ? certificate(b.deposits.get(h.key))
        : hint('Вклад закрыт. См. «Операции».')
    } else {
      body = ticket(h, b, s)
      action = 'submit'
      label = 'Далее'
    }
    layout(
      'MERCER Securities',
      `<div class="ss">${status}${body}</div>`,
      label,
      action,
      money(totals().balance),
    )
    preview()
    return true
  }
  async function execute(action, text) {
    const h = here()
    if (!confirm(text)) return
    const op = await B.transact(action, h.session)
    if (action.type === 'withdraw') refresh()
    else back()
    Sound.play('sms')
    smsNotice('MERCER Securities', B.sms(op))
  }
  async function submit(form) {
    if (!form.matches('.ssForm')) return false
    const h = here(),
      s = T.session(T.now())
    if (h.session !== s.key) {
      refresh()
      throw Error('Сессия сменилась. Проверьте условия.')
    }
    const [op, lines] = calculate(form, h, s)
    await execute(op, lines.map((a) => a.join(' · ')).join('\n') + '\nПодтвердить?')
    return true
  }
  async function handle(a, k) {
    const h = here()
    if (!isPage(h)) return false
    switch (a) {
      case 'ssTab':
        h.tab = k
        h.scroll = 0
        render()
        break
      case 'ssStock':
        go('ticker', { code: k })
        break
      case 'ssRange':
        h.range = Number(k)
        refresh()
        break
      case 'ssTrade':
        go('ticket', { code: h.code, side: k })
        break
      case 'ssPlan':
        go('invest', { months: Number(k) })
        break
      case 'ssCert':
        go('certificate', { key: k })
        break
      case 'ssMore':
        h.limit = (h.limit || 15) + 15
        refresh()
        break
      case 'ssClose':
        await execute({ type: 'redeem', ref: 'USD', parent: k }, 'Вернуть сумму вклада без процентов?')
        break
      case 'ssCancel':
        await execute(
          { type: 'withdraw', ref: B.read().orders.get(k)?.ref, parent: k },
          'Отменить заявку без комиссии?',
        )
        break
      default:
        return false
    }
    return true
  }
  return { view, handle, submit, preview, isPage }
})()
