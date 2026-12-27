'use strict'
// 0–7 are the original shape numbers. Display them automatically without rewriting a save.
// 8–23 pin an illustration. 24–31 explicitly select a classic shape.
const HabitIcons = (() => {
  const classic = ['◆', '✦', '◎', '△', '◒', '✚', '♢', '◈']
  const labels = [
    'Учёба',
    'Тренировка',
    'Вода',
    'Шаги',
    'Сон',
    'Утро',
    'Звезда',
    'Питание',
    'Время',
    'Работа',
    'Здоровье',
    'Записи',
    'Отдых',
    'Финансы',
    'Цель',
    'Дом',
  ]
  const valid = (id) => Number.isInteger(id) && id >= 0 && id < 32
  const ink = '#243448',
    silver = 'url(#hiSteel)',
    gold = 'url(#hiGold)',
    paper = 'url(#hiPaper)'
  const path = (d, fill = 'none', stroke = ink, w = 1.4) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
  const line = (d, c = '#fff', w = 1.7) => path(d, 'none', c, w)
  const disc = (x, y, r, fill, stroke = ink, w = 1.4) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
  const gloss = (d) => path(d, 'currentColor') + path(d, 'url(#hiGloss)', 'none')
  const shine = (d) => line(d, '#ffffffbe', 1.8)
  const turn = (n, fn) =>
    Array.from({ length: n }, (_, i) => `<g transform="rotate(${(i * 360) / n} 20 20)">${fn(i)}</g>`).join('')
  const plate = (x, w, h) =>
    `<rect x="${x}" y="${20 - h / 2}" width="${w}" height="${h}" rx="1.8" fill="currentColor" stroke="${ink}" stroke-width="1.4"/><rect x="${x}" y="${20 - h / 2}" width="${w}" height="${h}" rx="2" fill="url(#hiGloss)"/>`
  const pictures = [
    // Pocket dictionary with a cloth spine, a paper block and a bookmark.
    gloss('M6 9Q6 5 10 5L30 2 35 5V32L12 38Q6 38 6 33Z') +
      path('M8 9Q8 7 11 7L30 4 33 6 13 11Q10 12 8 9Z', paper) +
      gloss('M12 11L35 6V32L12 37Z') +
      shine('M14 13L33 8M8 13V32') +
      line('M17 29L22 16 28 27M19 24L26 22', '#fff8da', 2.6) +
      path('M27 3L30 3V12L28 10 26 13Z', gold, '#73451f', 0.8),
    // Chrome grip and rubber plates.
    `<g transform="rotate(-35 20 20)">` +
      path('M1 17H39V23H1Z', silver) +
      plate(4, 5, 18) +
      plate(9, 6, 26) +
      plate(25, 6, 26) +
      plate(31, 5, 18) +
      shine('M6 14V16M11 10V14M27 10V14M33 14V16') +
      '</g>',
    gloss('M20 2C18 10 6 18 6 25A14 13 0 0 0 34 25C34 17 24 10 20 2Z') +
      path('M10 23Q13 17 19 11Q10 27 27 32Q10 36 10 23', '#fff4', 'none') +
      line('M12 23Q10 28 15 31', '#fff', 3) +
      disc(15, 19, 1.6, '#fff', 'none'),
    // Running shoe with silver sole and stitched stripes.
    path('M3 26Q18 24 36 24L38 30Q35 37 16 35L3 33Z', paper) +
      gloss('M4 13Q10 24 17 11L24 18Q26 21 35 23Q39 24 37 29Q29 33 15 30L3 28Q1 23 4 13Z') +
      line('M12 20L9 26M17 21L14 27M21 23L19 28', '#fff', 2.6) +
      line('M16 15L20 14M19 18L23 17M22 21L26 20', '#fff6d9', 1.6) +
      line('M6 31L11 32M22 33L30 32', '#8b9499', 1.3),
    gloss('M22 3A17 17 0 1 0 37 26Q24 31 18 19Q14 10 22 3Z') +
      shine('M14 8Q3 17 11 28') +
      path('M29 4L31 10 37 12 31 14 29 20 27 14 21 12 27 10Z', gold, '#955e1c', 1) +
      disc(35, 21, 1.8, gold, '#935624', 0.8),
    // Sun cresting a pair of ripples.
    line('M20 3V8M7 9L11 13M33 9L29 13M2 21H6M34 21H38', '#a86413', 3.8) +
      line('M20 3V8M7 9L11 13M33 9L29 13M2 21H6M34 21H38', '#ffdc50', 1.8) +
      path('M8 26A12 12 0 1 1 32 26Z', gold, '#925415') +
      shine('M12 21Q13 15 19 15') +
      gloss('M2 25Q8 22 14 25T26 25T38 25V30Q32 27 26 30T14 30T2 30Z') +
      line('M7 35Q12 33 17 35T32 34', 'currentColor', 3),
    gloss('M20 2L25 14 38 15 28 24 31 37 20 30 9 37 12 24 2 15 15 14Z') +
      shine('M8 17L17 16 20 9') +
      path('M20 19L31 17 25 23 28 32 20 27Z', '#10162c35', 'none'),
    line('M20 16Q21 7 16 3', '#604124', 3) +
      path('M21 10Q22 1 33 3Q30 11 21 10', '#89bc39', '#385c19') +
      gloss('M20 13C5 4 -1 20 10 34Q14 39 20 36Q26 39 30 34C41 20 35 4 20 13Z') +
      line('M10 22Q9 16 15 16', '#ffffffdd', 3) +
      shine('M11 26L12 28'),
    disc(20, 20, 17, silver) +
      disc(20, 20, 14, 'currentColor') +
      disc(20, 20, 11.6, paper, ink, 1) +
      turn(12, (i) => line('M20 10V' + (i % 3 ? 11 : 12), ink, 1.4)) +
      line('M14 15L20 20 27 16', ink, 2.2) +
      disc(20, 20, 2, '#bd392b', ink, 0.8),
    path('M13 13V6Q13 4 16 4H24Q27 4 27 6V13H24V7H16V13Z', silver) +
      gloss('M3 12H37V34H3Z') +
      gloss('M3 10H37V20Q20 25 3 20Z') +
      shine('M5 12H35') +
      path('M16 19H24V26H16Z', gold) +
      line('M8 23V32M32 23V32', '#0004', 2),
    gloss('M20 36L6 22C-5 9 12 -2 20 11C28 -2 45 9 34 22Z') +
      shine('M7 15Q7 9 13 9') +
      line('M6 20H14L17 14 21 26 24 20H34', '#fff6d8', 2),
    gloss('M6 4H30V36H6Z') +
      path('M10 6H28V33H10Z', paper) +
      line('M13 13H25M13 18H23M13 23H21', '#7390b0') +
      line('M4 10H9M4 16H9M4 22H9M4 28H9', ink, 2.5) +
      path('M35 6L39 9 25 32 20 35 21 29Z', gold) +
      line('M33 10L36 12', ink),
    path('M27 14Q41 11 36 23L28 28Z', silver) +
      path('M2 30Q18 26 36 30Q31 39 8 36Z', paper) +
      gloss('M5 14H31Q30 34 20 32H15Q6 30 5 14Z') +
      path('M5 14Q18 9 31 14Q18 20 5 14', '#67412a', '#f5dfb4', 2) +
      shine('M9 19L11 25') +
      line('M15 10Q10 6 16 2M23 10Q18 6 24 2', '#748590', 2.2),
    disc(25, 12, 10, gold, '#82532c') +
      line('M25 6V16M21 9L25 6', '#885314', 2) +
      gloss('M3 14L33 18V36L3 33Z') +
      line('M6 17L30 20', '#fff8', 1) +
      path('M24 23H37V31H24Q19 27 24 23Z', silver) +
      disc(27, 27, 1.7, gold, ink, 1),
    disc(18, 22, 16, 'currentColor') +
      disc(18, 22, 12, paper, 'none') +
      disc(18, 22, 8, 'currentColor', 'none') +
      disc(18, 22, 4, paper, 'none') +
      line('M18 22L35 5', ink, 3) +
      path('M27 12V6L33 1V7H39L34 12Z', gold),
    path('M7 18H33V36H7Z', paper) +
      gloss('M2 18L20 3 38 18 35 22 20 10 5 22Z') +
      gloss('M12 23H20V36H12Z') +
      path('M23 21H30V28H23Z', '#87ccea') +
      shine('M9 15L20 6'),
  ]
  function gradient(id, stops) {
    return `<linearGradient id="hi${id}" x2="0" y2="1">${stops.map(([offset, c, opacity = 1]) => `<stop offset="${offset}" stop-color="${c}" stop-opacity="${opacity}"/>`).join('')}</linearGradient>`
  }
  const sprite = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  sprite.setAttribute('width', '0')
  sprite.setAttribute('height', '0')
  sprite.setAttribute('aria-hidden', 'true')
  sprite.style.position = 'absolute'
  sprite.innerHTML = `<defs>
    ${gradient('Gloss', [
      [0, 'white', 0.53],
      [0.31, 'white', 0.23],
      [0.48, 'white', 0.08],
      [0.51, 'black', 0.04],
      [0.85, 'black', 0.19],
      [1, 'white', 0.1],
    ])}
    ${gradient('Steel', [
      [0, '#75879d'],
      [0.25, '#fff'],
      [0.47, '#d4e1ed'],
      [0.6, '#657687'],
      [1, '#b6c8d5'],
    ])}
    ${gradient('Paper', [
      [0, '#fff'],
      [0.75, '#fffbdf'],
      [1, '#cbbb97'],
    ])}
    ${gradient('Gold', [
      [0, '#fff9a6'],
      [0.48, '#ffcf3d'],
      [1, '#dc7213'],
    ])}
    ${pictures.map((art, i) => `<g id="habitArt${i}" stroke-linecap="round" stroke-linejoin="round">${art}</g>`).join('')}
  </defs>`
  document.body.append(sprite)

  // Resolve the old choice at display time. A manually pinned icon always wins.
  function suggest(x) {
    const n = x.name.toLowerCase(),
      unit = (x.custom || '').trim().toLowerCase()
    if (x.kind === 'task') {
      if (/оплат|заплат|плат[её]ж|бюджет|банк|сч[её]т|налог|перевести деньги/.test(n)) return 13
      if (/врач|стоматолог|аптек|лекарств|поликлиник|здоров/.test(n)) return 10
      if (/убор|убрать|ремонт|домой|квартир|посуд|стирк|починить/.test(n)) return 15
      if (/встреч|созвон|позвон|напомн|записаться|звонок/.test(n)) return 8
      if (/отч[её]т|презентац|договор|клиент|офис|работ[ауеы]|проект|резюме/.test(n)) return 9
      if (/продукт|купить еду/.test(n)) return 7
      if (/кофе|отдых|перерыв/.test(n)) return 12
      if (/экзамен|урок|лекци|курс |домашнее задание/.test(n)) return 0
      if (/цель|достичь|завершить/.test(n)) return 14
    }
    if (x.unit === 'steps' || /шаг|ходьб|прогул|ежедневная активность/.test(n)) return 3
    if (/румын|язык|словар|изуч|читать|чтени|книг|учёб|учеб/.test(n)) return 0
    if (/трениров|физическ|спорт|зарядк|отжим|присед/.test(n)) return 1
    if (/утренний ритуал|стакан|пробужден|подъём|рассвет/.test(n)) return 5
    if (/водн|вод[ауы]|питьев/.test(n) || unit === 'мл') return 2
    if (/сон|сна|спать|высп|отбой/.test(n)) return 4
    if (/питан|рацион|завтрак|обед|ужин|овощ|фрукт/.test(n)) return 7
    return x.kind === 'task' ? 11 : (x.icon ?? 6)
  }
  function chosen(x) {
    return (x.icon ?? 6) < 8 ? suggest(x) : x.icon - 8
  }
  const name = (i) => (i < 16 ? labels[i] : 'Символ ' + classic[i - 16])
  const color = (c) => (/^#[\da-f]{6}$/i.test(c) ? c : '#346d89')
  function glyph(i, style = '') {
    return i < 16
      ? `<svg class="habitArt" viewBox="0 0 40 40" ${style} aria-hidden="true"><use href="#habitArt${i}"/></svg>`
      : `<span class="habitArt classicArt" ${style} aria-hidden="true">${classic[i - 16]}</span>`
  }
  const image = (x) => glyph(chosen(x), `style="color:${color(x.color)}"`)
  const caption = (x) => `${image(x)} Значок · ${(x.icon ?? 6) < 8 ? 'Авто · ' : ''}${name(chosen(x))}`
  function picker(x) {
    const auto = x.icon < 8 ? x.icon : 6
    const option = (i) =>
      `<label title="${name(i)}"><input type="radio" name="icon" aria-label="${name(i)}" value="${i + 8}" ${x.icon === i + 8 ? 'checked' : ''}><span>${glyph(i)}</span></label>`
    return `<details class="habitPick" style="--habit-color:${color(x.color)}"><summary><span class="habitPreview">${caption(x)}</span></summary>
      <label class="habitAuto"><input type="radio" name="icon" value="${auto}" ${(x.icon ?? 6) < 8 ? 'checked' : ''}> ${x.kind === 'task' ? 'По названию задачи' : 'По названию и режиму'}</label>
      <div class="habitChoices">${pictures.map((_, i) => option(i)).join('')}</div>
      <div class="habitTint">${input('Цвет', 'color', color(x.color), 'color')}</div>
      <details><summary>Прежние символы</summary><div class="habitChoices">${classic.map((_, i) => option(i + 16)).join('')}</div></details></details>`
  }
  function preview(form) {
    const f = form.elements
    const x = {
      name: f.namedItem('name').value,
      icon: +f.icon.value,
      kind: f.unit ? 'habit' : 'task',
      unit: f.unit?.value,
      custom: f.custom?.value,
      color: f.color.value,
    }
    form.querySelector('.habitPick').style.setProperty('--habit-color', color(x.color))
    form.querySelector('.habitPreview').innerHTML = caption(x)
  }
  return { image, picker, preview, valid }
})()
