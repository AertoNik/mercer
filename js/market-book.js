'use strict'
// Market ownership and contract state are derived exclusively from signed ledger amounts (cents).
const MarketBook = (() => {
  const labels = {
    acquire: 'Покупка имущества',
    resale: 'Продажа',
    lease: 'Аренда',
    renew: 'Продление',
    checkin: 'Возврат',
    expired: 'Срок истёк',
    service: 'Услуга',
    takeoff: 'Начало поездки',
    landed: 'Возвращение',
    subscribe: 'Абонемент',
    reminder: 'Напоминание',
  }
  const accepts = (type) => typeof type === 'string' && Object.hasOwn(labels, type)
  const terms = [1, 3, 7, 14, 30]
  const cuts = [100, 95, 85, 78, 70]
  function due(start, term, count) {
    if (term !== 'month') return shift(start, term * count)
    const d = date(start),
      anchor = d.getDate()
    d.setDate(1)
    d.setMonth(d.getMonth() + count)
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
    d.setDate(Math.min(anchor, last))
    return day(d)
  }
  const passTerm = (item) => (item.number === 271 ? 30 : 'month')
  const sale = (item) => Math.round(item.price * (item.group === 1 ? 0.9 : 0.8))
  function quote(item, term) {
    if (item.group === 1 && item.rent && (term === 'month' || term === 14)) {
      const fee = term === 'month' ? item.rent * 100 : Math.round((item.rent * 12 * 14) / 365) * 100
      return { fee, deposit: fee }
    }
    if (item.group === 0 && item.rent && terms.includes(term))
      return { fee: item.rent * term * cuts[terms.indexOf(term)], deposit: 0 }
    throw Error('Недоступный срок аренды')
  }
  function schedule(c) {
    c.due = due(c.start, c.term, c.count)
    c.until = c.deposit ? shift(c.due, 4) : c.due
    c.notice = shift(c.due, c.deposit || c.pass ? -3 : -1)
    c.reminded = false
    return c
  }
  const canPay = (c, d = today()) => d >= c.notice && d < c.until
  const blank = () => ({ owned: new Map(), active: new Map(), history: [], trips: new Map(), free: '' })
  function itinerary(book, item, d = today()) {
    const departure = book.free > d ? book.free : d
    return { departure, until: shift(departure, item.trip.nights) }
  }
  // One set of rules for live purchases and backup replay. A closure always references
  // its own original contract. The deadline is exclusive and uses local calendar days.
  function apply(book, l, balance, verify) {
    const check = (v, msg = 'Недопустимая операция Market') => {
      if (!v) throw Error(msg)
    }
    const item = MarketData.byId.get(l.ref)
    check(item && accepts(l.type))
    const c = book.active.get(l.ref),
      asset = book.owned.get(l.ref)
    let amount
    switch (l.type) {
      case 'service':
        check(item.service && !item.monthly, 'Недоступная услуга')
        if (item.trip) {
          // Legacy receipts could overlap. Keep their actual purchase dates and never resend old mail.
          const legacy = verify && item.number < 500 && l.departure === undefined && l.until === undefined
          const dates = legacy
            ? { departure: l.date, until: shift(l.date, item.trip.nights) }
            : itinerary(book, item, l.date)
          if (!verify && l.departure === undefined) Object.assign(l, dates)
          if (!legacy)
            check(l.departure === dates.departure && l.until === dates.until, 'Проверьте даты поездки')
          if (dates.until > book.free) book.free = dates.until
          book.trips.set(l.id, {
            ...dates,
            item,
            id: l.id,
            takeoff: legacy || dates.departure === l.date,
            landed: legacy,
          })
        }
        amount = -item.price
        break
      case 'takeoff':
      case 'landed': {
        const trip = book.trips.get(l.parent)
        check(trip && trip.item === item && !trip[l.type])
        check(l.type === 'takeoff' ? l.date === trip.departure : trip.takeoff && l.date === trip.until)
        trip[l.type] = true
        amount = 0
        break
      }
      case 'subscribe': {
        check(item.monthly && !c, 'Услуга уже подключена или недоступна')
        amount = -item.price
        const pass = schedule({
          ref: l.ref,
          id: l.id,
          start: l.date,
          term: passTerm(item),
          count: 1,
          fee: item.price,
          deposit: 0,
          pass: true,
        })
        book.active.set(l.ref, pass)
        book.history.push(pass)
        break
      }
      case 'reminder':
        check(c?.pass && l.until === c.due && c.id === l.parent && !c.reminded && canPay(c, l.date))
        amount = 0
        c.reminded = true
        break
      case 'acquire':
        check(verify || !item.retired, 'Товар снят с продажи')
        check(!item.service, 'Услугу нельзя оформить как имущество')
        check(!asset && !c, 'Объект уже у вас')
        check(item.price > 0, 'Только для аренды')
        amount = -item.price
        book.owned.set(l.ref, l)
        break
      case 'resale':
        check(asset && l.parent === asset.id, 'Объект уже продан')
        amount = sale(item)
        book.owned.delete(l.ref)
        break
      case 'lease': {
        check(!asset && !c, 'Объект уже у вас')
        const { fee, deposit } = quote(item, l.term)
        amount = -(fee + deposit)
        const contract = schedule({
          ref: l.ref,
          id: l.id,
          start: l.date,
          term: l.term,
          count: 1,
          fee,
          deposit,
        })
        book.active.set(l.ref, contract)
        book.history.push(contract)
        break
      }
      case 'renew':
        check(c && c.id === l.parent && canPay(c, l.date), 'Продление сейчас недоступно')
        amount = -c.fee
        c.count++
        schedule(c)
        if (c.pass) {
          if (verify) check(l.until === c.due)
          else l.until = c.due
        }
        break
      case 'checkin':
      case 'expired':
        check(
          c &&
            (!c.pass || l.type === 'expired') &&
            c.id === l.parent &&
            (l.type === 'expired' ? l.date === c.until : l.date >= c.start && l.date < c.until),
          'Проверьте срок договора',
        )
        amount = c.deposit
        c.end = l.date
        c.status = l.type
        book.active.delete(l.ref)
        break
    }
    check(amount >= 0 || balance >= -amount, 'Недостаточно виртуальных средств')
    if (verify) check(l.amount === amount)
    else l.amount = amount
  }
  function read(data = db) {
    const book = blank()
    for (const l of data.ledger) if (accepts(l.type)) apply(book, l, Infinity, true)
    return book
  }
  function append(book, type, ref, extra = {}, d = today()) {
    const item = MarketData.byId.get(ref)
    const l = { type, ref, id: uid(), date: d, time: new Date().toISOString(), title: item.name, ...extra }
    apply(book, l, totals().balance, false)
    logOperation(l)
    return l
  }
  const needsNotice = (c, d) => c.pass && !c.reminded && canPay(c, d)
  function* flightNotices(book, d) {
    for (const trip of book.trips.values()) {
      if (!trip.takeoff && trip.departure <= d) yield ['takeoff', trip, trip.departure]
      if (!trip.landed && trip.until <= d) yield ['landed', trip, trip.until]
    }
  }
  function settle() {
    const b = read(),
      d = today()
    for (const [type, trip, when] of flightNotices(b, d))
      append(b, type, trip.item.id, { parent: trip.id }, when)
    for (const c of b.active.values()) {
      if (d >= c.until) append(b, 'expired', c.ref, { parent: c.id }, c.until)
      else if (needsNotice(c, d)) append(b, 'reminder', c.ref, { parent: c.id, until: c.due })
    }
  }
  async function sync() {
    const d = today()
    const b = read()
    if (
      flightNotices(b, d).next().done &&
      ![...b.active.values()].some((c) => d >= c.until || needsNotice(c, d))
    )
      return false
    await Store.save(settle)
    return true
  }
  function transact(type, ref, extra) {
    return Store.save(() => {
      settle()
      return append(read(), type, ref, extra)
    })
  }
  return {
    labels,
    accepts,
    terms,
    passTerm,
    quote,
    sale,
    due,
    canPay,
    itinerary,
    blank,
    apply,
    read,
    sync,
    settle,
    transact,
  }
})()
