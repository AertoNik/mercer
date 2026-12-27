'use strict'
// Fictional market. Day numbers encode New York civil dates, independent of the device zone.
const Tape = (() => {
  const ms = 86400000
  const iso = (d) => new Date(d * ms).toISOString().slice(0, 10)
  const dayOf = (s) => Date.parse(s + 'T00:00:00Z') / ms
  const civil = (y, m, d) => Date.UTC(y, m, d) / ms
  const ny = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  })
  function now(t = new Date()) {
    const v = Object.fromEntries(ny.formatToParts(t).map((x) => [x.type, +x.value]))
    return civil(v.year, v.month - 1, v.day) * 1440 + v.hour * 60 + v.minute
  }
  const dateOf = (t) => Math.floor(t / 1440)
  const clock = (t) => pad(Math.floor((t % 1440) / 60)) + ':' + pad(t % 60)
  const display = (d) => iso(d).split('-').reverse().join('.')
  const wd = (d) => new Date(d * ms).getUTCDay()
  const calendars = new Map()
  function year(y) {
    if (calendars.has(y)) return calendars.get(y)
    const nth = (m, w, i) => {
      const x = civil(y, m, 1)
      return x + ((w + 7 - wd(x)) % 7) + 7 * (i - 1)
    }
    const observed = (m, d) => {
      const x = civil(y, m, d)
      return x + (wd(x) === 6 ? -1 : wd(x) === 0 ? 1 : 0)
    }
    // Gregorian Easter (Meeus/Jones/Butcher).
    const f = Math.floor,
      a = y % 19,
      b = f(y / 100),
      c = y % 100,
      h = (19 * a + b - f(b / 4) - f((b - f((b + 8) / 25) + 1) / 3) + 15) % 30,
      l = (32 + 2 * (b % 4) + 2 * f(c / 4) - h - (c % 4)) % 7,
      e = h + l - 7 * f((a + 11 * h + 22 * l) / 451) + 114
    const jan = civil(y, 0, 1),
      thank = nth(10, 4, 4),
      may = civil(y, 4, 31)
    const closed = new Set([
      wd(jan) === 0 ? jan + 1 : jan,
      nth(0, 1, 3),
      nth(1, 1, 3),
      civil(y, f(e / 31) - 1, (e % 31) + 1) - 2,
      may - ((wd(may) + 6) % 7),
      observed(6, 4),
      nth(8, 1, 1),
      thank,
      observed(11, 25),
    ])
    if (y >= 2022) closed.add(observed(5, 19))
    if (y === 2025) closed.add(civil(y, 0, 9))
    const plan = { closed, early: new Set([civil(y, 6, 3), thank + 1, civil(y, 11, 24)]) }
    calendars.set(y, plan)
    return plan
  }
  function close(d) {
    if (!wd(d) || wd(d) === 6) return 0
    const y = year(new Date(d * ms).getUTCFullYear())
    return y.closed.has(d) ? 0 : y.early.has(d) ? 780 : 960
  }
  function session(t) {
    const day = dateOf(t),
      min = t - day * 1440,
      end = close(day),
      open = min >= 570 && min < end
    let last = day,
      next = day
    if (!end || min < 570)
      do last--
      while (!close(last))
    if (!end || min >= 570)
      do next++
      while (!close(next))
    const step = last !== day || min >= end ? 3 : min >= 870 ? 2 : min >= 720 ? 1 : 0
    return { day, open, last, step, next, end, key: day + '-' + last + '-' + step }
  }
  function nextQuarter(d) {
    const x = new Date(d * ms)
    let q = civil(x.getUTCFullYear(), Math.floor(x.getUTCMonth() / 3) * 3, 1)
    while (!close(q)) q++
    if (q <= d) {
      q = civil(x.getUTCFullYear(), Math.floor(x.getUTCMonth() / 3) * 3 + 3, 1)
      while (!close(q)) q++
    }
    return q
  }
  function hash(n) {
    n = Math.imul(n ^ (n >>> 16), 0x7feb352d)
    n = Math.imul(n ^ (n >>> 15), 0x846ca68b)
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296
  }
  const normal = (n) => (hash(n) + hash(n + 391939) + hash(n + 81733) - 1.5) * 2
  const sectors = ['Потребительские товары', 'Технологии', 'Промышленность', 'Финансы', 'Связь', 'Энергетика']
  const risks = ['Низкий', 'Средний', 'Повышенный', 'Высокий']
  // Nominal end-of-2005 USD starting levels in cents, sector, risk, simulated yield (basis points).
  const rows = [
    ['KO', 'Coca-Cola', 4031, 0, 0, 280],
    ['MCD', 'McDonald’s', 3372, 0, 0, 220],
    ['JNJ', 'Johnson & Johnson', 6010, 0, 0, 250],
    ['PG', 'Procter & Gamble', 5788, 0, 0, 210],
    ['WMT', 'Wal-Mart', 4680, 0, 0, 130],
    ['MSFT', 'Microsoft', 2615, 1, 1, 120],
    ['IBM', 'IBM', 8220, 1, 1, 100],
    ['XOM', 'ExxonMobil', 5617, 5, 1, 200],
    ['PEP', 'PepsiCo', 5908, 0, 1, 180],
    ['AXP', 'American Express', 5146, 3, 1, 100],
    ['BA', 'Boeing', 7024, 2, 1, 150],
    ['GS', 'Goldman Sachs', 12771, 3, 1, 80],
    ['INTC', 'Intel', 2496, 1, 2, 130],
    ['NOK', 'Nokia', 1830, 4, 2, 220],
    ['MOT', 'Motorola', 2259, 4, 2, 70],
    ['SNE', 'Sony', 4080, 4, 2, 60],
    ['F', 'Ford', 772, 2, 3, 400],
    ['AAPL', 'Apple Computer', 7189, 1, 3, 0],
    ['GOOG', 'Google', 41486, 1, 3, 0],
    ['YHOO', 'Yahoo!', 3918, 1, 3, 0],
  ]
  const stocks = rows.map(([code, name, base, sector, risk, yieldBP], i) => ({
    code,
    name,
    base,
    sector,
    risk,
    yieldBP,
    i,
  }))
  const byId = new Map(stocks.map((x) => [x.code, x]))
  // Shared market and sector shocks plus independent company news.
  function climate(d) {
    const block = Math.floor(d / 370),
      pos = d - block * 370
    const shift = hash(block + 392) * 90
    const z = hash(block * 733)
    if (z < 0.17 && pos < 65 + shift) return -2
    if (z < 0.17 && pos < 145 + shift) return 2
    if (pos < 70 + shift) return 1
    if (z < 0.77 && pos >= 170 + shift && pos < 198 + shift) return -1
    return 0
  }
  function event(x, d) {
    const seed = Math.imul(d, 7331) + x.i * 97
    return hash(seed + 202) < 0.018
      ? (hash(seed + 34) < 0.5 ? -1 : 1) * (0.021 + 0.052 * hash(seed + 901))
      : 0
  }
  function factors(x, d) {
    const state = climate(d),
      scale = [0.0065, 0.01, 0.014, 0.02][x.risk],
      stress = state < 0 ? 1.28 : 1
    const drift =
      ([0.061, 0.09, 0.117, 0.154][x.risk] - 0.22 * scale ** 2 * 252 - 0.004) / 252 +
      [-0.0015, -0.0014, 0, 0.00036, 0.00167][state + 2]
    const shock = event(x, d)
    return [0, 1, 2, 3].map((j) => {
      const id = Math.imul(d * 4 + j, 12731),
        signal =
          0.55 * normal(id) + 0.39 * normal(id + 3333 + x.sector * 315) + 0.74 * normal(id + 8391 + x.i * 331)
      return 1 + drift / 4 + (scale * stress * signal) / 2 + (j === 0 ? shock : 0)
    })
  }
  // Price cache is disposable. Replaying an export regenerates the same ticks.
  const cache = new Map()
  const price = (n) => Math.max(10, Math.min(100000000, Math.round(n)))
  function quote(x, s, anchor = db.created) {
    const origin = dayOf(anchor),
      key = anchor + x.code
    let a = cache.get(key)
    if (!a) {
      if (cache.size >= 60) cache.clear()
      a = { lo: origin, hi: origin - 1, first: x.base, last: x.base, days: new Map() }
      cache.set(key, a)
    }
    function make(d, reverse) {
      if (!close(d)) return
      const fs = factors(x, d),
        ex = x.yieldBP && new Date(d * ms).getUTCDate() <= 7 && nextQuarter(d - 1) === d
      const ratio = ex ? (x.yieldBP / 40000) * (0.8 + 0.4 * hash(d + x.i)) : 0
      const prior = a.first
      let p = reverse ? a.first / fs.reduce((v, f) => v * f, 1) / (1 - ratio) : a.last
      const prev = price(p),
        div = Math.round(prev * ratio)
      if (reverse) a.first = p
      p -= div
      const ticks = fs.map((f) => {
        p = Math.max(10, Math.min(100000000, p * f))
        return price(p)
      })
      if (!reverse) a.last = p
      else ticks[3] = price(prior)
      a.days.set(d, { prev, div, ticks })
    }
    while (a.hi < s.last) make(++a.hi, false)
    while (a.lo > s.last) make(--a.lo, true)
    const { prev, div, ticks } = a.days.get(s.last)
    return { prev, div, price: ticks[s.step], ticks: ticks.slice(0, s.step + 1) }
  }
  function news(s) {
    const items = []
    for (let d = s.last; d >= s.last - 10 && items.length < 3; d--) {
      if (!close(d)) continue
      for (const x of stocks) {
        const v = event(x, d)
        if (v)
          items.push({
            d,
            text:
              x.name +
              (v > 0
                ? v > 0.046
                  ? ' сообщает о крупном контракте.'
                  : ' повышает прогноз продаж.'
                : v < -0.046
                  ? ' публикует слабый отчёт.'
                  : ' снижает прогноз выручки.'),
          })
      }
    }
    return items.slice(0, 3)
  }
  return {
    iso,
    dayOf,
    now,
    dateOf,
    clock,
    display,
    session,
    nextQuarter,
    close,
    quote,
    climate,
    news,
    stocks,
    byId,
    sectors,
    risks,
  }
})()
