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
  const valid = (id) => Number.isInteger(id) && id >= 0 && id < pictures.length + classic.length + 8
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
  // Glyphs 16–23 stay reserved for the original symbols. New artwork starts at 24.
  const box = (x, y, w, h, fill = silver, r = 3) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${ink}" stroke-width="1.4"/>`
  const aqua = '#86d5f8', ruby = '#b62f3d', green = '#5a993b'
  const rim = (x, y, r) => disc(x, y, r, silver) + disc(x, y, r-3, 'currentColor') + disc(x, y, r-5, paper)
  const groups = [
    ['Учёба и развитие', [
      [32, 'Глобус', path('M24 3Q45 20 22 32V35H29V38H9V35H17V31Q39 24 23 5Z',gold) +
        disc(17,17,14,'url(#hiGlass)') + line('M4 17H30M17 4Q7 16 17 30Q27 16 17 4','#e3faff88',1) +
        path('M5 11L12 6 20 7 19 11 12 12 14 16 9 20ZM18 18L25 16 29 20 20 29Z','#75b448','#42723a',1) +
        shine('M7 13Q10 5 19 6')],
      [33, 'Диплом', box(3,5,34,25,paper,1) + line('M6 8H34V27H6Z','#b88737',1.2) +
        line('M11 12H29M10 17H27M10 21H17',ink,1.5) +
        path('M22 26L19 38 26 34 32 38 31 26Z',ruby) + disc(26,25,7,gold) +
        disc(26,25,4,'currentColor','#99661a',1) + shine('M22 22L25 20')],
      [34, 'Карандаш', path('M3 37L6 25 28 3 37 12 14 34Z',gold) + path('M6 25L15 34 3 37Z',paper) +
        path('M3 37L5 31 9 35Z',ink) + line('M11 27L29 9') + path('M25 6L30 1 39 10 34 15Z',ruby)],
      [35, 'Открытая книга', gloss('M2 9H38V35H2Z') + path('M4 6Q13 4 20 9Q29 4 36 6V30Q27 28 20 33Q13 28 4 30Z',paper) +
        line('M20 9V32M8 13L16 15M8 18L16 20M24 15L32 13M24 20L32 18',ink,1.2)],
      [36, 'Иностранный язык', gloss('M2 3H26V23H14L7 29V23H2Z') +
        line('M7 18L13 8 18 18M10 15H16','#fff',2.4) +
        path('M18 14H38V33H34V38L27 33H18Z',paper) +
        line('M32 29V18H28C22 18 22 24 28 24H32M28 24L24 29',ink,2.3)],
      [37, 'Шахматы', box(4,32,32,5) + gloss('M9 31Q17 21 13 17L6 21 3 16 14 7V2L20 6Q32 7 31 31Z') +
        disc(15,11,1.6,gold) + shine('M22 9Q28 12 27 24')],
      [38, 'Идея', path('M14 28Q14 25 10 21A13 13 0 1 1 30 21Q26 25 26 28Z',gold) +
        line('M18 28L15 16 20 19 25 16 22 28',ink) + box(14,28,12,9,silver) +
        line('M15 32L25 30M15 35L25 33',ink,1.4) + shine('M11 14Q12 7 18 7') +
        line('M2 9L4 10M38 9L36 10M2 21L5 20M38 21L35 20','#b06f1d',2.1)],
      [39, 'Экзамен', box(6,4,27,33,paper) + box(12,2,15,7) + line('M11 15H27M11 20H23',ink) + line('M13 28L18 33 32 18',green,4)],
      [84, 'Поиск и исследование', line('M23 23L35 35',ink,8) +
        line('M26 26L35 35','currentColor',5) + line('M28 27L35 34','#ffffffa8',1.4) +
        disc(16,16,13,silver) + disc(16,16,10,'url(#hiGlass)') +
        line('M9 15Q10 9 16 9','#fff',2.4) + line('M14 22L22 14','#fff7',1.8)],
      [85, 'Геометрия', path('M3 4L36 36H3ZM10 21V30H19Z',gold) +
        line('M5 12V33H28','#fff4ab',1.6) + line('M8 36V33M14 36V33M20 36V33M26 36V33',ink,1.2) +
        gloss('M14 25L17 18 32 3 37 8 22 23Z') + path('M14 25L17 18 22 23Z',paper) +
        path('M30 5L33 2 38 7 35 10Z',ruby) + shine('M20 18L29 9')],
      [86, 'Наука', path('M15 5H25V15L36 31Q39 37 32 37H8Q1 37 4 31L15 15Z','#dcf1fa') +
        gloss('M12 23Q16 19 22 22L28 23 34 33Q34 35 31 35H8Q5 35 7 32Z') +
        box(12,2,16,5,silver,2) + line('M18 9V16L10 30','#fff',2.2) +
        disc(17,28,2,aqua,'none') + disc(24,31,1.6,'white','none') + disc(21,18,2,'currentColor','none')],
      [87, 'Выпускной', gloss('M9 16H31V28Q20 36 9 28Z') +
        path('M2 13L20 5 38 13 20 22Z',ink) + path('M5 13L20 7 35 13 20 19Z','currentColor','none') +
        line('M20 13L35 16V26','#ebaa21',1.8) + disc(20,13,2,gold) + path('M35 23L38 33H32Z',gold) +
        shine('M12 22V27M8 13L19 9')],
    ]],
    ['Спорт и здоровье', [
      [40, 'Велосипед', [10,30].map(x => disc(x,27,8.3,ink) + disc(x,27,6.4,silver,'none') +
        disc(x,27,5.2,paper,'none') + line('M'+x+' 22v10m-5 -5h10','#8293a4',1)).join('') +
        line('M10 27L16 15 21 27H10M21 27L27 15H16M30 27L25 7H31M16 15L14 10',ink,3.3) +
        line('M10 27L16 15 21 27H10M21 27L27 15H16','currentColor',2) +
        line('M30 27L25 7H31',gold,1.6) + line('M10 10H18',ink,3.5) + disc(21,27,3,gold) + line('M21 27L24 31H27',ink,1.5)],
      [41, 'Секундомер', box(16,1,8,7,silver,1) + path('M28 9L32 5 36 9 32 13Z',gold) +
        rim(20,22,16) + path('M20 22V12Q27 12 29 17Z','#f4cd72','none') +
        line('M20 12V15M10 22H13M27 22H30M20 29V32M13 15L15 17',ink,1.6) +
        line('M17 25L27 15',ruby,2.2) + disc(20,22,1.8,ink) + shine('M8 16L12 12')],
      [42, 'Плавание', path('M4 23L15 16 11 12 4 16Q1 16 3 12L11 5Q13 4 15 6L25 16 30 23 19 27Z',gold) +
        gloss('M3 22L13 17 21 25 12 28Z') + disc(30,14,6.3,gold) +
        gloss('M24 14A6.3 6.3 0 0 1 36 11L24 15Z') + line('M30 15L36 13',ink,2.6) +
        path('M2 24Q6 20 11 24T20 24T29 24T38 24V30Q34 26 29 30T20 30T11 30T2 30Z','url(#hiGlass)') +
        line('M4 34Q7 32 11 34T20 34T29 34T37 34','#247caa',2.6)],
      [43, 'Теннис', line('M5 35L19 21',ink,6) + line('M5 35L18 22',silver,3.6) +
        line('M4 36L11 29','currentColor',4) + line('M6 31L9 34M9 28L12 31',gold,1.6) +
        path('M14 17L13 27 24 25Z',silver) +
        gloss('M34 5A10 12.73 45 0 1 16 23A10 12.73 45 0 1 34 5Z') +
        path('M32 7A7.6 9.9 45 0 1 18 21A7.6 9.9 45 0 1 32 7Z',paper,'none') +
        line('M28 6L17 17M32 7L18 21M33 11L22 22M23 7L32 16M20 9L30 19M17 12L26 21','#54728b',1.1) +
        shine('M21 6Q26 2 31 5') + disc(30,32,6,'#bdde37') + line('M26 29Q31 30 32 36','#fff',1.8)],
      [44, 'Пульс', box(2,5,36,30,silver,5) + box(5,8,30,23,ink,3) +
        line('M7 15H33M7 24H33M13 10V29M21 10V29M29 10V29','#597085',0.8) +
        line('M7 21H12L15 16 19 27 23 12 26 21H33','#8bffad',2.5) +
        disc(31,12,2,ruby,'none') + line('M15 33H25','currentColor',2)],
      [45, 'Весы', box(3,3,34,34,silver,6) + path('M8 11Q20 2 32 11L27 20H13Z',paper) +
        line('M13 11L15 13M20 9V12M27 11L25 13',ink,1.5) + line('M20 18L25 12',ruby,2.3) +
        box(8,22,9,11,'currentColor',3) + box(23,22,9,11,'currentColor',3) + shine('M10 25H14M25 25H29')],
      [46, 'Таблетки',path('M4 25L24 5C31 -2 42 9 35 16L15 36C8 43 -3 32 4 25Z',paper)+gloss('M14 15L24 5C31 -2 42 9 35 16L25 26Z')+shine('M20 14L27 7')+disc(31,31,7,gold)+line('M27 27L35 35',ink)],
      [47, 'Растяжка', disc(17,7,5,gold) + shine('M14 6L16 4') +
        path('M3 14L14 12H20L35 13Q39 15 35 17L22 18 24 24H14L13 17 4 18Q1 17 3 14Z',gold) +
        gloss('M10 13L14 12Q17 17 20 12L25 13V18H22L24 25H13L14 18H10Z') +
        path('M14 23H31Q33 23 33 26L34 34 29 35 27 28H21L9 36 6 33Z',ink) +
        line('M15 25H30L32 32M16 25L9 32','currentColor',2.5) +
        path('M8 32L12 36 3 38 2 36ZM29 34H34L38 36V38H29Z',paper) + shine('M15 21H20')],
      [88, 'Футбол', disc(20,20,17.5,paper) +
        path('M20 13L27 18 24 26H16L13 18ZM13 5L20 3 27 5 20 9ZM3 16L8 15 9 22 4 25ZM37 16L32 15 31 22 36 25ZM8 32L13 29 18 33 17 37ZM32 32L27 29 22 33 23 37Z',ink,ink,1) +
        line('M20 7V14M7 15L14 18M26 18L33 15M13 30L16 25M24 25L27 30M9 22L13 30M31 22L27 30M8 15L13 5M32 15L27 5M18 33H22',ink,1.2) +
        disc(20,20,17,'url(#hiGloss)','none') + shine('M8 13L12 8')],
      [89, 'Бокс', path('M12 29Q3 22 5 12Q6 2 18 2Q30 2 29 12L28 16Q36 10 37 17Q39 22 27 30Z',ruby) +
        path('M12 29Q3 22 5 12Q6 2 18 2Q30 2 29 12L28 16Q36 10 37 17Q39 22 27 30Z','url(#hiGloss)','none') +
        line('M29 15Q22 19 26 24M15 15Q20 15 23 18',ink) + shine('M9 12Q10 6 17 6M30 18L33 16') +
        box(9,27,21,10,'currentColor',2) + box(14,29,11,6,paper,1) + line('M18 32H21',ruby,1.6)],
      [90, 'Медитация', disc(20,7,5.5,gold) +
        gloss('M16 14H24L29 22 36 21 37 25 27 27 24 23 25 29H15L16 23 13 27 3 25 4 21 11 22Z') +
        path('M20 31Q3 24 4 32Q5 39 20 35Q35 39 36 32Q37 24 20 31Z',ink) +
        line('M8 31L24 35M17 35L32 31',silver,2.8) + shine('M17 17H22')],
      [91, 'Аптечка', box(12,3,16,10,ink) + box(15,6,10,5,paper,1) +
        box(2,10,36,26,silver,5) + box(4,12,32,22,paper,4) +
        path('M17 15H23V20H28V26H23V31H17V26H12V20H17Z',ruby,'#82232c',1) +
        line('M7 15V31M33 15V31','currentColor',2) + shine('M18 16H21')],
    ]],
    ['Работа и связь', [
      [48, 'Письмо', box(2,8,36,25,paper) + line('M3 32L16 19M37 32L24 19','#907e5b') +
        gloss('M2 9L20 24 38 9Z') + shine('M8 11H32') + disc(20,22,4.5,ruby) +
        disc(20,22,2,gold,'#792830',0.8)],
      [49, 'Звонок', gloss('M5 4L12 2 17 12 12 16Q14 23 24 28L28 23 38 28 36 35Q30 42 14 27Q0 14 5 4Z') +
        shine('M7 6Q5 12 9 17M29 26L34 29') + line('M8 14L15 10M26 29L31 34',silver,2.6) +
        line('M23 10Q29 11 30 17M24 4Q35 5 36 16','#ad731e',2.4)],
      [50, 'Ноутбук', box(5,4,30,23) + box(8,7,24,17,'currentColor',1) +
        path('M9 8H31V11L9 20Z','#ffffff47','none') + shine('M11 17L18 10M17 17L24 10') +
        path('M5 27H35L39 35 37 37H3L1 35Z',silver) + line('M8 30H32M7 32H33',ink,1.2) +
        box(16,33,8,3,paper,1)],
      [51, 'График', box(3,4,34,32,silver,2) + box(5,6,30,28,paper,1) +
        gloss('M8 31V24H13V31ZM18 31V19H23V31ZM28 31V15H33V31Z') +
        line('M7 20L15 13 20 15 29 9',green,2.7) + path('M24 8H32L30 14Z',green,'#38662d',0.8)],
      [52, 'Калькулятор', box(7,2,26,36,silver,4) + box(10,6,20,8,'#c8deb1',1) +
        line('M20 9L21 8V12M24 8H27V12H24Z','#354425',1.2) +
        Array.from({length:9},(_,i)=>box(10+i%3*7,17+Math.floor(i/3)*6,5,4,i===8?gold:'currentColor',1)).join('')],
      [53, 'Календарь', box(4,8,32,30,silver,2) + box(4,6,32,29,paper,2) + gloss('M4 6H36V15H4Z') +
        box(9,2,4,9,silver,2) + box(27,2,4,9,silver,2) + line('M10 22L14 19V30M20 20H29L23 30',ink,2.6)],
      [54, 'Документы',box(8,2,26,28,paper)+line('M12 7H28M12 11H25',ink)+gloss('M2 13H16L20 17H38L34 36H6Z')+box(11,22,16,5,paper,1)],
      [55, 'Банковская карта',gloss('M2 7H38V33H2Z')+line('M3 13H37',ink,5)+box(6,19,10,7,gold,1)+line('M6 29H12M15 29H21M24 29H30')],
      [92, 'Печать', box(9,2,22,17,paper,1) + line('M13 6H27M13 10H23','#748592',1.5) +
        box(2,13,36,17,silver,4) + box(6,21,28,6,ink,1) + disc(32,17,2,'#90da3c') +
        path('M10 24H30L33 37H7Z',paper) + line('M13 29H27M12 33H25','currentColor',1.7)],
      [93, 'Компьютер', box(28,3,10,31,silver,2) + line('M30 8H36M30 12H36',ink,1.8) +
        disc(33,25,2,'#a6da38') + box(9,26,10,6,silver,1) + box(2,6,24,21,silver,3) +
        box(5,9,18,14,'currentColor',3) + shine('M8 16L13 11M13 17L18 12') +
        path('M6 31H24L28 37H2Z',silver) + line('M7 33H23M12 35H18',ink,1.2)],
      [94, 'Встреча', path('M14 31V26Q15 17 26 17Q37 17 38 27V31Z',silver) + disc(26,12,7,gold) +
        gloss('M2 37V32Q2 22 15 22Q28 22 28 32V37Z') + disc(15,15,8,gold) +
        path('M10 23L15 34 20 23Z',paper) + line('M15 24V29',ruby,2.4) +
        shine('M10 14Q11 10 15 10M22 10L25 8')],
      [95, 'Накопления', box(3,8,32,22,'currentColor',2) + box(6,11,26,16,'#c1daac',2) +
        disc(19,19,6,paper) + line('M17 17L20 15V23M17 23H22',green,2) +
        box(19,26,18,10,gold,3) + line('M20 31H36M21 34H35','#9c5914',1) +
        path('M19 26C19 21 37 21 37 26S19 31 19 26Z',gold) + shine('M22 26H28')],
    ]],
    ['Дом и питание', [
      [56, 'Стакан воды', path('M7 5H33L30 36Q20 39 10 36Z','#e4f6ff') +
        path('M9 14Q14 11 20 14T31 14L28 33Q20 36 12 33Z','url(#hiGlass)') +
        path('M7 5Q20 0 33 5Q20 10 7 5Z',silver) + shine('M13 10L15 29') +
        disc(23,27,2,'#fff9','white',0.8) + disc(25,21,1.3,'white','none')],
      [57, 'Бутылка', path('M15 7H25V11L29 16V35Q20 39 11 35V16L15 11Z','url(#hiGlass)') +
        box(14,2,12,6,'currentColor',1.5) + shine('M16 4H22M16 13L14 16M14 31V33') +
        box(11,18,18,11,paper,1) + path('M20 19Q12 28 20 28Q28 28 20 19Z','currentColor','none')],
      [58, 'Яблоко',path('M20 13Q7 6 4 18Q2 26 12 36L20 34 27 36Q40 22 33 14Q28 9 20 13Z',ruby)+path('M19 11Q18 2 31 3Q28 12 19 11Z',green)+shine('M9 22Q8 16 14 16')],
      [59, 'Готовка', box(2,19,36,5,ink) + gloss('M6 16H34V31Q34 36 29 36H11Q6 36 6 31Z') +
        box(15,8,10,6,gold) + path('M4 16Q20 8 36 16V19H4Z',silver) +
        shine('M10 22L11 31M14 22V27') + line('M9 11Q5 8 10 4M29 10Q25 7 30 3','#608294',2.2)],
      [60, 'Уборка',line('M16 25L31 3',ink,5)+line('M16 25L31 3',silver,3)+path('M2 28L13 17 25 25 19 38Z',gold)+line('M9 30L14 24M15 34L19 27',ink)+gloss('M13 17L17 13 28 21 25 26Z')],
      [61, 'Душ',path('M7 36V12Q7 1 20 5L25 9 21 13Q12 5 12 14V36Z',silver)+gloss('M17 17L30 6 34 16 25 23Z')+line('M26 27L29 32M32 23L36 28M22 31L25 36','#328bc1',2.4)],
      [62, 'Покупки', line('M12 15V11C12 0 28 0 28 11V15',ink,4) + line('M12 15V11C12 0 28 0 28 11V15',gold,2) +
        gloss('M6 13H34L36 37H4Z') + shine('M8 16H23M9 20L8 32') +
        path('M20 19L23 24 29 25 25 29 25 34 20 31 15 34 16 28 12 24 18 24Z',gold)],
      [63, 'Будильник',line('M9 36L14 30M31 36L26 30',ink,4)+disc(9,9,6,gold)+disc(31,9,6,gold)+rim(20,22,15)+line('M20 14V22L27 25',ink,2.5)],
      [96, 'Овощи', path('M21 14Q13 2 21 3L25 10Q27 -1 32 3L30 10Q41 5 37 13L26 18Z','#79b538') +
        path('M3 37Q8 19 16 12Q21 7 28 15Q35 22 25 26Q16 33 3 37Z','#ef8c29') +
        path('M3 37Q8 19 16 12Q21 7 28 15Q35 22 25 26Q16 33 3 37Z','url(#hiGloss)','none') +
        line('M14 15L18 19M25 26L21 23M9 25L12 28','#9f4716',1.8) + shine('M18 14L21 13')],
      [97, 'Завтрак', line('M23 18L35 5',ink,8) + line('M24 17L35 5',silver,4.5) + disc(35,5,1.6,ink,'none') +
        disc(16,23,14,silver) + disc(16,23,11.5,ink) +
        path('M9 27Q4 22 11 19Q16 10 21 17Q29 22 22 27Q20 35 13 31Z',paper,'none') +
        disc(16,23,5,gold,'#c37408',1) + disc(15,21,1.5,'white','none')],
      [98, 'Постель', box(4,7,32,19,'currentColor',5) + box(7,11,12,9,paper,3) + box(21,11,12,9,paper,3) +
        gloss('M5 18H35L38 30H2Z') + line('M6 21H34','#f5d488',2.5) +
        line('M6 30V36M34 30V36',ink,4) + box(2,28,36,6,silver,1)],
      [99, 'Освещение', box(17,5,6,30,silver,1) + disc(20,20,6,gold) +
        line('M31 20V30',ink,1.4) + disc(31,30,2,gold) + box(9,33,22,5,silver,2) +
        gloss('M11 4H29L36 21H4Z') + path('M16 6H20L17 19H10Z','#fff6','none') +
        line('M6 20H34','#f8d173',2)],
    ]],
    ['Увлечения и поездки', [
      [64, 'Фотоаппарат', box(5,7,8,6) + box(2,10,36,25,silver,4) + box(3,18,34,13,'currentColor',2) +
        box(14,6,14,6,ink) + box(29,12,6,4,gold,1) + disc(21,23,11,silver) +
        disc(21,23,8.4,ink) + disc(21,23,6.2,'currentColor','#73cad9',1) + disc(19,21,3,aqua,'none') +
        disc(18,20,1.6,'#fff','none') + disc(7,14,1.8,ruby)],
      [65, 'Компакт-диск', disc(20,20,17,silver) + path('M20 20L6 12Q10 5 16 5L20 20 34 28Q30 35 24 35Z',aqua,'none') +
        path('M20 20L26 5 32 10 20 20 14 35 8 30Z','currentColor','none') +
        path('M20 20L10 8 14 6 20 20 30 32 26 34Z',gold,'none') +
        disc(20,20,7,paper) + disc(20,20,3,ink) + shine('M6 18Q7 8 19 6')],
      [66, 'Наушники', line('M5 25V17C5 -1 35 -1 35 17V25',ink,6) + line('M5 25V17C5 -1 35 -1 35 17V25',silver,3) +
        box(2,20,9,13,silver,4) + box(29,20,9,13,silver,4) + box(7,17,8,19,'currentColor',4) +
        box(25,17,8,19,'currentColor',4) + shine('M10 21V28M28 21V28')],
      [67, 'Кино',gloss('M4 15H36V35H4Z')+path('M3 10L34 2 36 9 5 17Z',ink)+line('M9 10L14 13M19 8L24 11M27 5L32 8','#fff',3)+path('M16 19L27 25 16 31Z',gold)],
      [68, 'Самолёт',path('M18 5Q20 -1 22 5L24 15 38 24V28L23 23 22 31 27 35V38L20 36 13 38V35L18 31 17 23 2 28V24L16 15Z',silver)+line('M20 8V26','currentColor',2.4)],
      [69, 'Автомобиль', box(5,26,6,11,ink,2) + box(29,26,6,11,ink,2) +
        gloss('M3 22L9 10Q10 7 15 7H25Q30 7 31 10L37 22V32H3Z') +
        path('M8 19L12 10H28L32 19Z','url(#hiGlass)') + shine('M12 17L17 12M18 17L23 12M6 22H33') +
        box(5,24,7,5,gold,2) + box(28,24,7,5,gold,2) + box(14,24,12,4,ink,1) + box(16,29,8,4,paper,1)],
      [70, 'Компас', disc(20,20,17,gold) + disc(20,20,14,paper) +
        turn(8, i=>line('M20 7V'+(i%2?8:10),ink,1.4)) + path('M30 9L23 23 16 17Z',ruby) +
        gloss('M10 31L16 17 23 23Z') + disc(20,20,2.4,silver) + shine('M7 14Q9 8 16 6')],
      [71, 'Кубок', path('M11 8H3Q3 22 15 21M29 8H37Q37 22 25 21', 'none',ink,5) +
        line('M11 8H3Q3 22 15 21M29 8H37Q37 22 25 21',gold,2.6) +
        path('M10 4H30Q30 22 22 24V29H27V33H13V29H18V24Q10 22 10 4Z',gold) +
        box(9,2,22,4,gold) + shine('M14 8Q14 16 17 19') + box(8,33,24,5,'currentColor',1) + box(16,34,8,3,gold,0)],
      [100, 'Гитара', path('M14 14Q14 9 21 12L28 19Q30 25 23 26C21 42 8 41 3 30Q-1 20 8 19Q13 19 14 14Z',gold) +
        path('M16 21L31 5 35 9 20 25Z','currentColor') + path('M28 6L35 1 39 5 34 12Z',silver) +
        disc(15,25,5,ink) + line('M8 28L12 32',ink,3) + line('M10 30L33 7','#fff9dc',1.1) + shine('M5 26Q6 22 10 22')],
      [101, 'Видеоигры', path('M15 10Q21 9 20 4Q19 1 26 2','none',ink,2.6) +
        path('M6 14Q8 9 14 11H26Q32 9 34 14L38 30Q37 39 30 33L24 27H16L10 33Q3 39 2 30Z',silver) +
        disc(12,20,7,ink) + line('M8 20H16M12 16V24',paper,2.8) +
        disc(26,21,3,'currentColor') + disc(31,17,3,ruby) + shine('M19 14H24')],
      [102, 'Поход', disc(31,9,6,gold,'#a75a13',1) + line('M2 34H38','#437336',3) +
        gloss('M3 33L16 7 27 10 38 33Z') + path('M3 33L16 7 28 33Z',gold) +
        path('M10 33L16 17 22 33Z',ink) + line('M17 3L4 31M14 3L28 32','#54432b',1.6) + shine('M22 12L29 27')],
      [103, 'Багаж', box(13,3,14,11,silver,2) + box(16,6,8,6,paper,1) + box(2,11,36,24,ink,5) +
        gloss('M5 12H35V33H5Z') + box(8,11,4,23,gold,1) + box(28,11,4,23,gold,1) +
        box(16,19,8,6,silver,1) + line('M9 36H12M28 36H31',ink,3) + shine('M15 14H25')],
    ]],
    ['На каждый день', [
      // Enamel, polished metal and paper at the same 40-unit scale as the original set.
      [72, 'Уход за зубами', path('M20 6C9 -1 1 6 5 17C9 25 8 37 14 37C18 37 16 23 20 23C24 23 22 37 26 37C32 37 31 25 35 17C39 6 31 -1 20 6Z',paper) +
        path('M6 13Q10 21 17 18T33 17Q29 24 27 33Q26 20 20 20Q14 20 13 32Z','#92c9dc','none') +
        line('M15 5L22 8','#6d8a98') + gloss('M30 1L32 8 39 10 32 12 30 19 28 12 21 10 28 8Z')],
      [73, 'Стирка', box(5,2,30,36,silver,3) + box(7,4,26,7,paper,1) + line('M10 7H17',ink,2) +
        disc(28,7,2,gold) + disc(20,24,11,ink) + disc(20,24,8.8,aqua) +
        gloss('M12 23Q16 20 20 24T28 23A8 8 0 0 1 12 23Z') + shine('M14 21Q16 17 20 17')],
      [74, 'Растения', path('M20 19Q4 21 3 6Q17 5 20 19Z',green) +
        path('M20 15Q21 1 37 2Q34 18 20 15Z','#9bca49') +
        line('M20 25V15L29 8M19 18L10 12','#365725',2) + shine('M24 9L28 6') +
        gloss('M8 23H32L29 37H11Z') + box(6,21,28,6,gold) + shine('M13 29L14 34')],
      [75, 'Домашние животные', gloss('M20 17C14 17 12 23 7 28C3 36 10 39 16 36Q20 34 24 36C30 39 37 36 33 28C28 23 26 17 20 17Z') +
        [ [6,17],[15,9],[25,9],[34,17] ].map(([x,y]) =>
          disc(x,y,4.4,'currentColor') + disc(x-1,y-1,1.5,'#fff9','none')).join('') + shine('M12 29L17 23')],
      [76, 'Ключи', path('M20 16L37 33 32 38 27 33 25 35 21 31 23 29 15 21Z',silver) +
        line('M20 20L34 34','#fff',1.5) + disc(13,13,11,gold) + disc(11,11,4,'currentColor') +
        shine('M6 8Q10 2 17 6') + line('M10 20L16 20','#a56119')],
      [77, 'Ремонт', gloss('M18 28L8 38 2 32 13 21Z') + path('M8 4L36 31 31 36 4 8Z',silver) +
        path('M4 5L10 2 18 10 11 17 3 10Z',gold) +
        path('M3 31L21 13Q19 1 31 2L26 8 31 13 38 7Q40 20 27 19L9 37Q1 39 3 31Z',silver) +
        line('M12 29L25 16','currentColor',2.5) + disc(8,32,2,ink)],
      [78, 'Посылка', path('M3 10L20 3 37 10V30L20 38 3 30Z',gold) +
        gloss('M20 17L37 10V30L20 38Z') + line('M3 10L20 17V37',ink) +
        path('M10 7L16 5 32 12V20L27 22V14Z',paper) + path('M6 17L16 21V28L6 24Z',paper) +
        line('M8 20L13 22',ink,1)],
      [79, 'Поезд и метро', line('M12 30L6 38M28 30L34 38M9 35H31',ink,2.5) +
        gloss('M6 29V9Q6 2 14 2H26Q34 2 34 9V29Q34 32 29 32H11Q6 32 6 29Z') +
        box(9,10,22,11,aqua,2) + line('M20 10V21',ink) + shine('M11 17L15 12M23 17L27 12') +
        box(14,5,12,3,gold,1) + disc(12,26,2.6,gold) + disc(28,26,2.6,gold) + line('M17 29H23',silver,2)],
      [80, 'Резервная копия', gloss('M4 3H31L37 9V37H4Z') + box(10,3,18,12,silver,1) +
        box(21,5,4,8,ink,0) + box(9,20,23,17,paper,1) + line('M13 25H28M13 30H25','#7192ac',1.5) +
        line('M6 5V26','#fff9') + disc(34,33,1,'#fff','none')],
      [81, 'Запись голоса', box(17,26,6,10) + box(10,35,20,3,silver,1) +
        line('M7 17C7 35 33 35 33 17',ink,5) + line('M7 17C7 35 33 35 33 17',silver,2.5) +
        box(12,2,16,23,'currentColor',8) + line('M15 9H25M15 14H25M16 19H24','#edf8fc',2) +
        disc(32,7,4,ruby) + disc(31,6,1.2,'white','none')],
      [82, 'Рисование', path('M25 4C7 -2 -4 18 6 31Q15 41 24 35Q28 33 23 28Q21 24 28 24C42 26 40 9 25 4Z',paper) +
        disc(11,14,3.3,ruby) + disc(20,9,3.3,gold) + disc(10,24,3.3,green) + disc(17,31,3,'currentColor') +
        gloss('M19 22Q14 18 29 9L38 3 32 13Z') + path('M20 19Q12 18 14 26Q22 26 22 21Z',ink) + line('M21 16L24 19',silver,3)],
      [83, 'Баскетбол', disc(20,20,17,'#e98a33') + disc(20,20,17,'url(#hiGloss)') +
        line('M7 9L33 31M31 7L9 33M17 4Q14 15 3 17M37 23Q26 25 23 37',ink,2) +
        shine('M9 12Q14 5 21 6')],
    ]],
  ]
  // Saved IDs are independent of row order. 0–7 auto, 8–23 base, 24–31 classic.
  const sets = [{ title: 'Основные', ids: Array.from({length:16}, (_,i) => i + 8) }]
  for (const [group, entries] of groups) {
    const ids = []
    for (const [id, title, art] of entries) {
      ids.push(id)
      labels[id - 16] = title
      pictures[id - 16] = art
    }
    sets.push({ title: group, ids })
  }
  const titles = sets.map(({ title }) => title)
  const glyphId = i => i < 16 ? i : i + classic.length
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
    ${gradient('Glass', [[0,'#c6f5ff'],[0.45,'#78c9ed'],[0.51,'#3694c9'],[1,'#205784']])}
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
    ${pictures.map((art, i) => `<g id="habitArt${glyphId(i)}" stroke-linecap="round" stroke-linejoin="round">${art}</g>`).join('')}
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
  const name = i => i < 16 ? labels[i] : i < 24 ? 'Символ ' + classic[i - 16] : labels[i - 8]
  const color = (c) => (/^#[\da-f]{6}$/i.test(c) ? c : '#346d89')
  function glyph(i, style = '') {
    return i < 16 || i >= 24
      ? `<svg class="habitArt" viewBox="0 0 40 40" ${style} aria-hidden="true"><use href="#habitArt${i}"/></svg>`
      : `<span class="habitArt classicArt" ${style} aria-hidden="true">${classic[i - 16]}</span>`
  }
  const image = (x) => glyph(chosen(x), `style="color:${color(x.color)}"`)
  const caption = (x) => `${image(x)} Значок · ${(x.icon ?? 6) < 8 ? 'Авто · ' : ''}${name(chosen(x))}`
  function picker(x) {
    const auto = x.icon < 8 ? x.icon : 6
    const option = (i) =>
      `<label title="${name(i)}"><input type="radio" name="icon" aria-label="${name(i)}" value="${i + 8}" ${x.icon === i + 8 ? 'checked' : ''}><span>${glyph(i)}</span></label>`
    const section = Math.max(0, sets.findIndex(set => set.ids.includes(x.icon)))
    const grids = sets.map(({ ids }, n) => {
      return `<div class="habitChoices" data-set="${n}" ${n === section ? '' : 'hidden'}>${ids.map(id => option(id - 8)).join('')}</div>`
    }).join('')
    return `<details class="habitPick" style="--habit-color:${color(x.color)}"><summary><span class="habitPreview">${caption(x)}</span></summary>
      <label class="habitAuto"><input type="radio" name="icon" value="${auto}" ${(x.icon ?? 6) < 8 ? 'checked' : ''}> ${x.kind === 'task' ? 'По названию задачи' : 'По названию и режиму'}</label>
      ${select('Подборка', 'iconSet', titles, section)}${grids}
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
