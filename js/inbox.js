'use strict'
// The transaction log is the only source of message content. Old logs open as read.
const Inbox = (() => {
  const senders = {
    bank: 'MERCER Bank',
    hr: 'MERCER HR',
    boutique: 'MERCER Boutique',
    market: 'MERCER Market',
    securities: 'MERCER Securities',
  }
  const openEnvelope = `<svg class="smsIcon" viewBox="0 0 24 20" aria-hidden="true" shape-rendering="crispEdges">
  <path d="M1 9L12 1L23 9V19H1Z" fill="#95adbd" stroke="#465565"/>
  <path d="M4 5H20V17H4Z" fill="#fff" stroke="#647790"/><path d="M7 8H17M7 10H16" stroke="#8091a2"/>
  <path d="M1 9L12 15L23 9V19H1Z" fill="#d5e3ea" stroke="#4c6172"/><path d="M1 19L9 14M23 19L15 14" stroke="#728594"/></svg>`
  const unread = () => db.smsUnread?.length || 0
  const source = (l) =>
    Securities.accepts(l.type)
      ? 'securities'
      : MarketBook.accepts(l.type)
        ? 'market'
        : l.type === 'promotion'
          ? 'hr'
          : l.type === 'purchase'
            ? 'boutique'
            : 'bank'
  const time = (d) => pad(d.getHours()) + ':' + pad(d.getMinutes())
  const dateText = (d) => pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getFullYear())
  const shortTime = (d) =>
    day(d) === today() ? time(d) : day(d) === shift(today(), -1) ? 'Вчера' : dateText(d)
  function button() {
    const n = unread()
    return act(
      `${n ? envelope : openEnvelope}<span>SMS-сообщения</span>${n ? `<b>${n}</b>` : ''} ›`,
      'go:sms',
      'btn smsEntry',
    )
  }
  function indicator() {
    if (!unread()) return ''
    return `<i class="smsFlag" role="img" aria-label="Новые SMS: ${unread()}">${envelope}</i>`
  }
  function groups() {
    const map = new Map(),
      fresh = new Set(db.smsUnread)
    let balance = 0
    for (const l of db.ledger) {
      balance += l.amount
      const sender = source(l),
        when = new Date(l.time)
      const id = sender === 'bank' ? day(when) : l.id
      const g = map.get(id) || { id, sender, rows: [], n: 0 }
      g.rows.push({ l, balance })
      g.when = when
      if (fresh.has(l.id)) g.n++
      // A day of bank notifications occupies one slot at its latest receipt.
      map.delete(id)
      map.set(id, g)
    }
    return [...map.values()].reverse()
  }
  function body(g, { l, balance }) {
    if (g.sender === 'securities') return Securities.sms(l)
    if (g.sender === 'market') return Market.message(l)
    if (g.sender === 'boutique') return Catalog.sms(l)
    if (g.sender === 'hr') {
      const rank = Number(l.ref.slice(4))
      return (
        'Новая должность — ' +
        ranks[rank][1] +
        '. Премия +' +
        money(l.amount) +
        '.\nПисьмо в разделе «Карьера».'
      )
    }
    const op = l.type === 'undo' ? 'Отмена начисления' : l.type === 'reward' ? 'Списано' : 'Зачислено'
    return op + ' ' + money(Math.abs(l.amount)) + '. ' + l.title + '\nБаланс ' + money(balance)
  }
  function list(h) {
    const xs = groups().filter((g) => !h.sender || h.sender === 'all' || g.sender === h.sender)
    const limit = 12,
      pages = Math.ceil(xs.length / limit)
    h.index = Math.min(h.index || 0, Math.max(0, pages - 1))
    const rows = xs.slice(h.index * limit, (h.index + 1) * limit)
    const nav =
      pages > 1
        ? `<div class="wpPager">${act('‹', 'smsPage:prev', 'btn', h.index ? '' : 'disabled')} ${h.index + 1} / ${pages} ${act('›', 'smsPage:next', 'btn', h.index + 1 === pages ? 'disabled' : '')}</div>`
        : ''
    const n = unread()
    const all = n ? act('Отметить все как прочитанные', 'smsAll', 'btn smsAll') : ''
    layout(
      'Входящие SMS',
      `<div class="smsList"><div class="smsTools">${select('Отправитель', 'smsSender', { all: 'Все', ...senders }, h.sender || 'all')}</div>${rows.length > 5 ? all : ''}
      ${
        rows
          .map((g) => {
            const summary =
              g.rows.length > 1
                ? (g.n ? 'Новых: ' + g.n + ' · ' : '') +
                  'За день: ' +
                  g.rows.length +
                  ' · ' +
                  body(g, g.rows.at(-1))
                : body(g, g.rows[0])
            return act(
              `${g.n ? envelope : openEnvelope}<span><span class="smsLine"><b>${senders[g.sender]}</b><time>${shortTime(g.when)}</time></span><span class="smsSnippet">${esc(summary)}</span></span>`,
              'smsOpen:' + g.id,
              'smsRow' + (g.n ? ' fresh' : ''),
            )
          })
          .join('') || emptyMsg('Сообщений пока нет.')
      }
      ${nav}${rows.length <= 5 ? all : ''}</div>`,
      rows.length ? 'Читать' : 'Назад',
      rows.length ? 'smsOpen:' + (rows.find((g) => g.n) || rows[0]).id : 'back',
      n ? 'Новых: ' + n : '',
    )
  }
  function detail(h) {
    const g = groups().find((g) => g.id === h.key)
    if (!g) return back()
    const sender = senders[g.sender]
    const bodyHtml = g.rows
      .slice()
      .reverse()
      .map(
        ({ l, balance }) =>
          `<section class="smsPart"><time>${dateText(new Date(l.time))} &nbsp; ${time(new Date(l.time))}</time><p>${esc(body(g, { l, balance }))}</p></section>`,
      )
      .join('')
    layout(
      'Чтение SMS',
      `<div class="smsReader"><div class="smsHead">${openEnvelope}<b>${sender}</b></div>${bodyHtml}</div>`,
      'Входящие',
      'back',
      g.rows.length > 1 ? 'За день · ' + g.rows.length : '',
    )
  }
  function view(h) {
    if (h.id === 'sms') list(h)
    else if (h.id === 'smsRead') detail(h)
    else return false
    return true
  }
  async function handle(a, b) {
    if (here().id !== 'sms') return false
    if (a === 'smsOpen') {
      const g = groups().find((g) => g.id === b)
      if (!g) return true
      if (g.n) {
        const ids = new Set(g.rows.map((r) => r.l.id))
        await Store.save(() => {
          db.smsUnread = db.smsUnread.filter((id) => !ids.has(id))
        })
      }
      go('smsRead', { key: b })
    } else if (a === 'smsAll') {
      await Store.save(() => {
        db.smsUnread = []
      })
      refresh()
    } else if (a === 'smsPage') {
      here().index += b === 'next' ? 1 : -1
      here().scroll = 0
      render()
    } else return false
    return true
  }
  return { view, handle, button, indicator }
})()
