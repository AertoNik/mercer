'use strict'
const Securities = (() => {
  const T = Tape,
    fee = 495
  const labels = {
    stockBuy: 'Покупка акций',
    stockSell: 'Продажа акций',
    reserve: 'Заявка на открытие',
    withdraw: 'Заявка отменена',
    unfilled: 'Лимит не достигнут',
    coupon: 'Дивиденды',
    deposit: 'Открытие вклада',
    maturity: 'Выплата вклада',
    redeem: 'Досрочное закрытие',
  }
  const accepts = (k) => typeof k === 'string' && Object.hasOwn(labels, k)
  const plans = [
    [1, 250, 100],
    [3, 300, 250],
    [6, 350, 500],
    [12, 400, 1000],
    [24, 450, 2500],
  ]
  const rate = (bp) => (bp / 100).toFixed(2).replace('.', ',') + '%'
  const check = (ok, msg = 'Проверьте параметры операции') => {
    if (!ok) throw Error(msg)
  }
  const positive = (n) => Number.isSafeInteger(n) && n > 0
  function terms(d, months, sum) {
    const plan = plans.find((p) => p[0] === months)
    check(plan && positive(sum) && sum >= plan[2] * 100 && sum <= 1e11, 'Проверьте сумму и минимальный взнос')
    const date = new Date(d * 86400000),
      y = date.getUTCFullYear(),
      m = date.getUTCMonth() + months
    const end =
      Date.UTC(y, m, Math.min(date.getUTCDate(), new Date(Date.UTC(y, m + 1, 0)).getUTCDate())) / 86400000
    const bp = plan[1] + T.climate(d) * 10
    const interest = Number((BigInt(sum) * BigInt((end - d) * bp) + 1825000n) / 3650000n)
    return { months, sum, end, bp, interest }
  }
  function blank(data = db) {
    return {
      anchor: data.created,
      stocks: new Map(),
      orders: new Map(),
      deposits: new Map(),
      last: -Infinity,
      profit: 0,
      dividends: 0,
      interest: 0,
    }
  }
  const locked = (b, code) =>
    [...b.orders.values()].reduce((n, o) => n + (o.ref === code && o.side === 'sell' ? o.qty : 0), 0)
  const available = (b, code) => (b.stocks.get(code)?.qty || 0) - locked(b, code)
  function next(b) {
    let e
    const add = (at, type, ref, parent) => {
      if (!e || at < e.at) e = { type, at, ref, parent }
    }
    for (const [code, p] of b.stocks) if (p.q) add(p.q * 1440 + 570, 'coupon', code, code)
    for (const o of b.orders.values()) {
      const price = T.quote(T.byId.get(o.ref), { last: o.open, step: 0 }, b.anchor).price
      const fill = o.side === 'buy' ? price <= o.limit : price >= o.limit
      add(o.open * 1440 + 570, !fill ? 'unfilled' : o.side === 'buy' ? 'stockBuy' : 'stockSell', o.ref, o.id)
    }
    for (const o of b.deposits.values()) add(o.end * 1440, 'maturity', 'USD', o.id)
    return e
  }
  // Replay all cash flows from their original terms. Automatic events always precede new orders.
  function apply(b, l, balance, verify) {
    const { type, at, ref, parent, id } = l
    check(
      accepts(type) &&
        Number.isSafeInteger(at) &&
        at >= b.last &&
        at >= T.dayOf(b.anchor) * 1440 - 1440 &&
        at < T.dayOf('2200-01-01') * 1440,
      'Дата операции изменилась',
    )
    const s = T.session(at),
      x = T.byId.get(ref),
      p = b.stocks.get(ref)
    const due = next(b),
      auto = due && due.at <= at
    if (auto) check(due.type === type && due.at === at && due.ref === ref && due.parent === parent)
    else {
      check(['deposit', 'redeem', 'withdraw', 'stockBuy', 'stockSell', 'reserve'].includes(type))
      if (verify) check(T.now(new Date(l.time)) === at)
    }
    const out = { date: T.iso(s.day), title: labels[type] + ' · ' + ref }
    let amount = 0
    if (type === 'deposit') {
      check(ref === 'USD' && !parent)
      Object.assign(out, terms(s.day, l.months, l.sum))
      amount = -l.sum
      b.deposits.set(id, { ...out, id, at })
    } else if (type === 'maturity' || type === 'redeem') {
      const o = b.deposits.get(parent)
      check(ref === 'USD' && o)
      const interest = type === 'maturity' ? o.interest : 0
      amount = o.sum + interest
      Object.assign(out, { interest, sum: o.sum })
      b.interest += interest
      b.deposits.delete(parent)
    } else if (type === 'coupon') {
      check(auto && p)
      const per = T.quote(x, s, b.anchor).div
      amount = p.qty * per
      Object.assign(out, { per, qty: p.qty })
      b.dividends += amount
      p.q = T.nextQuarter(s.day)
    } else if (type === 'unfilled' || type === 'withdraw') {
      const o = b.orders.get(parent)
      check(o && o.ref === ref)
      amount = o.hold
      b.orders.delete(parent)
    } else {
      check(x)
      const o = auto ? b.orders.get(parent) : null
      check(auto ? o : !parent)
      if (o) b.orders.delete(parent)
      const qty = o ? o.qty : l.qty
      check(positive(qty) && qty <= 1000000, 'Введите целое количество акций')
      const side = type === 'reserve' ? l.side : type === 'stockBuy' ? 'buy' : 'sell'
      check(side === 'sell' || side === 'buy')
      if (side === 'sell') check(qty <= available(b, ref), 'Недостаточно свободных акций')
      if (type === 'reserve') {
        check(!s.open && positive(l.limit) && l.limit <= 100000000, 'Проверьте лимит заявки')
        const hold = side === 'buy' ? qty * l.limit + fee : 0
        check(hold || qty * l.limit > fee, 'Выручка должна превышать комиссию')
        amount = -hold
        Object.assign(out, { open: s.next, hold, qty, side, limit: l.limit })
        b.orders.set(id, { ...out, ref, id })
      } else {
        check(s.open, 'Торги закрыты')
        const price = T.quote(x, s, b.anchor).price,
          gross = qty * price
        Object.assign(out, { price, qty, fee })
        if (side === 'buy') {
          const cost = gross + fee
          amount = (o?.hold || 0) - cost
          b.stocks.set(ref, {
            qty: (p?.qty || 0) + qty,
            cost: (p?.cost || 0) + cost,
            q: x.yieldBP ? T.nextQuarter(s.day) : 0,
          })
        } else {
          amount = gross - fee
          check(amount > 0, 'Выручка должна превышать комиссию')
          const cost = qty === p.qty ? p.cost : Math.round(p.cost * (qty / p.qty))
          p.qty -= qty
          p.cost -= cost
          out.realized = amount - cost
          b.profit += out.realized
          if (!p.qty) b.stocks.delete(ref)
        }
      }
    }
    check(Number.isSafeInteger(amount) && Number.isSafeInteger(balance + amount))
    check(amount >= 0 || balance >= -amount, 'Недостаточно виртуальных средств')
    out.amount = amount
    if (verify) {
      for (const k of Object.keys(out)) check(out[k] === l[k])
      check(
        Object.keys(l).every(
          (k) => Object.hasOwn(out, k) || ['id', 'time', 'type', 'at', 'ref', 'parent'].includes(k),
        ),
      )
    } else Object.assign(l, out)
    b.last = at
  }
  function read(data = db) {
    const b = blank(data)
    let cash = 0
    for (const l of data.ledger) {
      if (accepts(l.type)) apply(b, l, cash, true)
      cash += l.amount
    }
    return b
  }
  function assets(b = read(), at = T.now()) {
    const s = T.session(at)
    let shares = 0,
      cost = 0,
      savings = 0,
      held = 0
    for (const [code, p] of b.stocks) {
      shares += T.quote(T.byId.get(code), s, b.anchor).price * p.qty
      cost += p.cost
    }
    for (const o of b.orders.values()) held += o.hold
    for (const o of b.deposits.values()) savings += o.sum
    return { shares, cost, savings, held, total: shares + savings + held }
  }
  function append(b, action, time = new Date().toISOString()) {
    const l = { ...action, id: uid(), time }
    apply(b, l, totals().balance, false)
    logOperation(l)
    return l
  }
  // Preview overdue settlements without writing to IndexedDB or altering the import.
  function preview(data, at = T.now()) {
    const b = read(data)
    let balance = totals(data).balance,
      change = 0,
      e
    while ((e = next(b)) && e.at <= at) {
      apply(b, e, balance, false)
      balance += e.amount
      change += e.amount
    }
    return { ...assets(b, at), change }
  }
  function settle(at = T.now()) {
    const b = read()
    let e
    while ((e = next(b)) && e.at <= at) append(b, e)
    return b
  }
  async function sync() {
    if (!db.ledger.some((l) => accepts(l.type))) return false
    if (!(next(read())?.at <= T.now())) return false
    await Store.save(() => settle())
    return true
  }
  function transact(action, key) {
    return Store.save(() => {
      const t = new Date(),
        at = T.now(t)
      check(T.session(at).key === key, 'Сессия сменилась. Обновите условия.')
      const b = settle(at)
      return append(b, { ...action, at }, t.toISOString())
    })
  }
  function sms(l) {
    const n = money(Math.abs(l.amount))
    switch (l.type) {
      case 'deposit':
        return `Вклад №${l.id.slice(0, 6).toUpperCase()} · ${n}, ${rate(l.bp)} годовых до ${T.display(l.end)}.`
      case 'redeem':
        return 'Вклад закрыт досрочно. Возвращено ' + n + ' без процентов.'
      case 'maturity':
        return 'Вклад завершён. Зачислено ' + n + ', в том числе проценты ' + money(l.interest) + '.'
      case 'coupon':
        return `${l.ref} · дивиденды за ${l.qty} шт. по ${money(l.per)}. Зачислено ${n}.`
      case 'reserve':
        return `${l.side === 'buy' ? 'Покупка' : 'Продажа'} ${l.ref} · ${l.qty} шт. Лимит ${money(l.limit)}. Открытие ${T.display(l.open)}.`
      case 'withdraw':
      case 'unfilled':
        return l.title + '. ' + (l.amount ? 'Возвращено ' + n + '.' : 'Акции доступны.')
      default:
        if (l.type === 'stockBuy' && l.parent)
          return `Куплено ${l.qty} ${l.ref} по ${money(l.price)}. Из резерва списано ${money(l.qty * l.price + fee)} с комиссией $4.95. Возвращено ${n}.`
        return `${l.type === 'stockBuy' ? 'Куплено' : 'Продано'} ${l.qty} ${l.ref} по ${money(l.price)}. Комиссия $4.95. ${l.amount < 0 ? 'Списано' : 'Зачислено'} ${n}.`
    }
  }
  return {
    labels,
    accepts,
    apply,
    blank,
    read,
    plans,
    terms,
    rate,
    fee,
    assets,
    available,
    preview,
    settle,
    sync,
    transact,
    sms,
  }
})()
