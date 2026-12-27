'use strict'
// Only the catalogue reference is saved. Money stays in the ordinary current account.
const Goals = (() => {
  function resolve(data, g, book) {
    if (!g || typeof g.id !== 'string') return
    const id = g.id
    if (g.kind === 'market') {
      const x = MarketData.byId.get(id)
      if (x?.price && !x.retired && !x.monthly && !(book || MarketBook.read(data)).owned.has(id)) return x
    } else if (g.kind === 'shop' && Object.hasOwn(goods, id) && !owns(id, data)) {
      return { name: goods[id][1], price: goods[id][2] * 100 }
    } else if (g.kind === 'reward') {
      const r = byId(data.rewards, id)
      if (r?.price > 0) return r
    }
  }
  const matches = (kind, id) => db.savingGoal?.kind === kind && db.savingGoal.id === id
  function clear(kind, id) {
    if (matches(kind, id)) delete db.savingGoal
  }
  function purchased(l) {
    if (l.type === 'acquire' || l.type === 'service') clear('market', l.ref)
    if (l.type === 'purchase') clear('shop', l.ref)
    if (l.type === 'reward') clear('reward', l.ref)
  }
  function control(kind, id) {
    return act(matches(kind, id) ? 'Снять цель' : 'Сделать целью', 'target:' + kind + ':' + id, 'goalLink')
  }
  function bank(balance) {
    const x = resolve(db, db.savingGoal)
    if (!x) return act('Цель накопления  ›', 'go:savings', 'btn')
    const left = Math.max(0, x.price - balance),
      saved = Math.max(0, Math.min(balance, x.price))
    const percent = Math.floor((saved * 100) / x.price)
    return act(
      `<span>Цель накопления · ${percent}%</span><strong>${esc(x.name)}  ›</strong>
    <i><i style="width:${(saved * 100) / x.price}%"></i></i>
    <span>${money(saved)} из ${money(x.price)}</span><b>${left ? 'Осталось ' + money(left) : 'Сумма собрана'}</b>`,
      'go:savings',
      'goalSlip',
    )
  }
  function view() {
    const g = db.savingGoal,
      x = resolve(db, g),
      balance = totals().balance
    const explain =
      '<small>Учитывается доступный баланс. Деньги остаются на счёте, покупку подтверждаете вы.</small>'
    let html = ''
    if (x) {
      const market = g.kind === 'market'
      html = `<b>${esc(x.name)}</b>${split('Цена', money(x.price))}${split('На счёте', money(balance))}
      ${balance < x.price ? split('Осталось', money(x.price - balance)) : '<b class="gain">Сумма собрана</b>'}
      ${market ? act('К предложению  ›', 'goalOffer', 'btn primary') : act('Купить · ' + money(x.price), (g.kind === 'shop' ? 'buy:' : 'reward:') + g.id, 'btn primary', balance < x.price ? 'disabled' : '')}
      ${control(g.kind, g.id)}`
    }
    layout(
      'Цель накопления',
      `<div class="pad">${html}${explain}
      ${title(x ? 'Выбрать другую цель' : 'Выбрать цель')}
      <small>Нажмите «Сделать целью» у товара, поездки или личной награды. Можно копить на одну покупку.</small>
      ${act('MERCER Market  ›', 'go:market')}${act('MERCER Boutique  ›', 'go:shop')}${act('Личные награды  ›', 'goalRewards')}</div>`,
      x && g.kind === 'market' ? 'Открыть' : 'Магазин',
      x && g.kind === 'market' ? 'goalOffer' : 'go:market',
    )
  }
  async function handle(a, kind, id) {
    if (a === 'goalOffer') go('offer', { item: db.savingGoal.id, rent: false })
    else if (a === 'goalRewards') go('shop', { tab: 'reward' })
    else if (a === 'target') {
      const g = { kind, id },
        x = resolve(db, g)
      if (!x) throw Error('Выберите доступную покупку')
      const remove = matches(kind, id),
        old = resolve(db, db.savingGoal)
      const question = remove
        ? 'Снять цель «' + x.name + '»?'
        : (old ? 'Заменить цель «' + old.name + '» на «' + x.name + '»?' : 'Копить на «' + x.name + '»?') +
          '\n' +
          money(x.price) +
          ' · деньги не блокируются.'
      if (confirm(question)) {
        await Store.save(() => {
          if (remove) clear(kind, id)
          else db.savingGoal = g
        })
        refresh()
        toast(remove ? 'Цель снята' : 'Цель сохранена в банке')
      }
    } else return false
    return true
  }
  return { resolve, purchased, clear, control, bank, view, handle }
})()
