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
      ['Глобус', path('M25 5Q43 21 21 32V35H29V38H10V35H17V31', gold) +
        disc(17,17,14,aqua) + path('M5 11L12 6 20 7 19 11 12 12 14 16 9 20ZM18 18L25 16 29 20 20 29Z',green, 'none') + shine('M7 13Q10 5 19 6')],
      ['Диплом', box(3,6,34,25,paper,1) + line('M9 12H31M10 17H29M9 22H19',ink) +
        path('M23 26L21 38 27 34 33 38 31 25Z',ruby) + disc(27,25,6,gold)],
      ['Карандаш', path('M3 37L6 25 28 3 37 12 14 34Z',gold) + path('M6 25L15 34 3 37Z',paper) +
        path('M3 37L5 31 9 35Z',ink) + line('M11 27L29 9') + path('M25 6L30 1 39 10 34 15Z',ruby)],
      ['Открытая книга', gloss('M2 9H38V35H2Z') + path('M4 6Q13 4 20 9Q29 4 36 6V30Q27 28 20 33Q13 28 4 30Z',paper) +
        line('M20 9V32M8 13L16 15M8 18L16 20M24 15L32 13M24 20L32 18',ink,1.2)],
      ['Иностранный язык', gloss('M2 3H26V23H14L7 29V23H2Z') +
        line('M7 18L13 8 18 18M10 15H16','#fff',2.4) +
        path('M18 14H38V33H34V38L27 33H18Z',paper) +
        line('M32 29V18H28C22 18 22 24 28 24H32M28 24L24 29',ink,2.3)],
      ['Шахматы', box(4,32,32,5) + gloss('M9 31Q17 21 13 17L6 21 3 16 14 7V2L20 6Q32 7 31 31Z') +
        disc(15,11,1.6,gold) + shine('M22 9Q28 12 27 24')],
      ['Идея', path('M14 28Q14 25 10 21A13 13 0 1 1 30 21Q26 25 26 28Z',gold) +
        line('M18 28L15 16 20 19 25 16 22 28',ink) + box(14,28,12,9) + shine('M11 14Q12 7 18 7')],
      ['Экзамен', box(6,4,27,33,paper) + box(12,2,15,7) + line('M11 15H27M11 20H23',ink) + line('M13 28L18 33 32 18',green,4)],
    ]],
    ['Спорт и здоровье', [
      ['Велосипед',disc(10,26,8,paper,ink,2)+disc(30,26,8,paper,ink,2)+line('M10 26L16 15 21 26H10M21 26L27 14H16M30 26L25 8H31M16 15L14 10','currentColor',2.6)+line('M10 10H18',ink,3)],
      ['Секундомер',box(16,1,8,7)+box(29,6,6,7)+rim(20,22,16)+line('M20 22L26 15',ruby,2.5)+line('M20 12V15M10 22H13M27 22H30M20 29V32',ink)],
      ['Плавание',disc(29,17,5,gold)+line('M4 22L17 9 24 14M16 10L22 22','currentColor',5)+line('M3 26Q8 21 14 26T25 26T37 26M3 33Q8 28 14 33T25 33T37 33','#137da4',3)],
      ['Теннис',line('M5 36L19 22',ink,6)+line('M5 36L19 22',gold,3)+disc(25,14,12,paper,'currentColor',3)+line('M19 7V22M25 5V23M31 7V21M16 10H34M16 16H34M20 21H30',ink,1)+disc(30,32,5,'#d5ee49')],
      ['Пульс', box(2,5,36,30,silver,5) + box(5,8,30,23,ink,3) +
        line('M7 15H33M7 24H33M13 10V29M21 10V29M29 10V29','#597085',0.8) +
        line('M7 21H12L15 16 19 27 23 12 26 21H33','#8bffad',2.5) +
        disc(31,12,2,ruby,'none') + line('M15 33H25','currentColor',2)],
      ['Весы', box(3,3,34,34,silver,6) + path('M8 11Q20 2 32 11L27 20H13Z',paper) +
        line('M13 11L15 13M20 9V12M27 11L25 13',ink,1.5) + line('M20 18L25 12',ruby,2.3) +
        box(8,22,9,11,'currentColor',3) + box(23,22,9,11,'currentColor',3) + shine('M10 25H14M25 25H29')],
      ['Таблетки',path('M4 25L24 5C31 -2 42 9 35 16L15 36C8 43 -3 32 4 25Z',paper)+gloss('M14 15L24 5C31 -2 42 9 35 16L25 26Z')+shine('M20 14L27 7')+disc(31,31,7,gold)+line('M27 27L35 35',ink)],
      ['Растяжка', disc(18,7,4.8,gold) + line('M4 14H34M18 15L21 24 10 35M21 24H31L35 35',ink,6) +
        line('M4 14H34M18 15L21 24 10 35M21 24H31L35 35','currentColor',3.5) +
        line('M5 35H11M34 35H38',ink,3) + shine('M7 13H25')],
    ]],
    ['Работа и связь', [
      ['Письмо',box(2,8,36,25,paper)+line('M3 32L16 19M37 32L24 19',ink)+gloss('M2 9L20 24 38 9Z')+shine('M8 11H32')],
      ['Звонок',gloss('M5 4L12 2 17 12 12 16Q14 23 24 28L28 23 38 28 36 35Q30 42 14 27Q0 14 5 4Z')+shine('M6 9L8 6M29 26L35 29')],
      ['Ноутбук',box(5,5,30,23)+box(8,8,24,16,'currentColor',1)+shine('M10 18L19 10M17 18L26 10')+path('M5 28H35L39 35H1Z',silver)+line('M16 33H24',ink)],
      ['График',box(3,5,34,30,paper)+path('M8 31V24H13V31ZM18 31V19H23V31ZM28 31V14H33V31Z','currentColor')+line('M7 20L15 13 20 15 30 8',green,2.5)],
      ['Калькулятор',box(7,2,26,36)+box(10,6,20,8,'#c8deb1',1)+Array.from({length:9},(_,i)=>box(10+i%3*7,17+Math.floor(i/3)*6,5,4,i===8?gold:'currentColor',1)).join('')],
      ['Календарь',box(4,6,32,30,paper)+box(4,6,32,9,'currentColor')+line('M11 3V10M29 3V10',ink,3)+line('M10 22L14 19V31M20 20H29L23 31',ink,2.6)],
      ['Документы',box(8,2,26,28,paper)+line('M12 7H28M12 11H25',ink)+gloss('M2 13H16L20 17H38L34 36H6Z')+box(11,22,16,5,paper,1)],
      ['Банковская карта',gloss('M2 7H38V33H2Z')+line('M3 13H37',ink,5)+box(6,19,10,7,gold,1)+line('M6 29H12M15 29H21M24 29H30')],
    ]],
    ['Дом и питание', [
      ['Стакан воды',path('M7 3H33L30 37H10Z',silver)+gloss('M10 12Q14 9 20 12T30 12L28 34H12Z')+shine('M13 10L15 29')],
      ['Бутылка',gloss('M15 7H25V11L29 16V35Q20 39 11 35V16L15 11Z')+box(14,2,12,6)+box(11,18,18,11,paper,1)+line('M14 23H26','currentColor',3)],
      ['Яблоко',path('M20 13Q7 6 4 18Q2 26 12 36L20 34 27 36Q40 22 33 14Q28 9 20 13Z',ruby)+path('M19 11Q18 2 31 3Q28 12 19 11Z',green)+shine('M9 22Q8 16 14 16')],
      ['Готовка',box(2,19,36,5)+gloss('M6 15H34L31 35H9Z')+box(4,11,32,5)+box(15,6,10,5,gold)+shine('M11 19L13 31')],
      ['Уборка',line('M16 25L31 3',ink,5)+line('M16 25L31 3',silver,3)+path('M2 28L13 17 25 25 19 38Z',gold)+line('M9 30L14 24M15 34L19 27',ink)+gloss('M13 17L17 13 28 21 25 26Z')],
      ['Душ',path('M7 36V12Q7 1 20 5L25 9 21 13Q12 5 12 14V36Z',silver)+gloss('M17 17L30 6 34 16 25 23Z')+line('M26 27L29 32M32 23L36 28M22 31L25 36','#328bc1',2.4)],
      ['Покупки',line('M12 14Q12 -4 20 5Q28 -4 28 14',ink,2.5)+gloss('M6 13H34L36 37H4Z')+path('M14 18H26V29H14Z',gold)+line('M17 23H23',ink)],
      ['Будильник',line('M9 36L14 30M31 36L26 30',ink,4)+disc(9,9,6,gold)+disc(31,9,6,gold)+rim(20,22,15)+line('M20 14V22L27 25',ink,2.5)],
    ]],
    ['Увлечения и поездки', [
      ['Фотоаппарат', box(5,7,8,6) + box(2,10,36,25,silver,4) + box(3,18,34,13,'currentColor',2) +
        box(14,6,14,6,ink) + box(29,12,6,4,gold,1) + disc(21,23,11,silver) +
        disc(21,23,8.4,ink) + disc(21,23,6.2,'currentColor','#73cad9',1) + disc(19,21,3,aqua,'none') +
        disc(18,20,1.6,'#fff','none') + disc(7,14,1.8,ruby)],
      ['Компакт-диск', disc(20,20,17,silver) + path('M20 20L6 12Q10 5 16 5L20 20 34 28Q30 35 24 35Z',aqua,'none') +
        path('M20 20L26 5 32 10 20 20 14 35 8 30Z','currentColor','none') +
        path('M20 20L10 8 14 6 20 20 30 32 26 34Z',gold,'none') +
        disc(20,20,7,paper) + disc(20,20,3,ink) + shine('M6 18Q7 8 19 6')],
      ['Наушники', line('M5 25V17C5 -1 35 -1 35 17V25',ink,6) + line('M5 25V17C5 -1 35 -1 35 17V25',silver,3) +
        box(2,20,9,13,silver,4) + box(29,20,9,13,silver,4) + box(7,17,8,19,'currentColor',4) +
        box(25,17,8,19,'currentColor',4) + shine('M10 21V28M28 21V28')],
      ['Кино',gloss('M4 15H36V35H4Z')+path('M3 10L34 2 36 9 5 17Z',ink)+line('M9 10L14 13M19 8L24 11M27 5L32 8','#fff',3)+path('M16 19L27 25 16 31Z',gold)],
      ['Самолёт',path('M18 5Q20 -1 22 5L24 15 38 24V28L23 23 22 31 27 35V38L20 36 13 38V35L18 31 17 23 2 28V24L16 15Z',silver)+line('M20 8V26','currentColor',2.4)],
      ['Автомобиль',gloss('M3 20L9 9H31L37 20V33H3Z')+path('M8 19L12 12H28L32 19Z',aqua)+disc(9,26,3,gold)+disc(31,26,3,gold)+line('M15 26H25M7 35H11M29 35H33',ink,3)],
      ['Компас',disc(20,20,17,gold)+disc(20,20,14,paper)+path('M30 9L23 23 16 17Z',ruby)+gloss('M10 31L16 17 23 23Z')+disc(20,20,2,silver)],
      ['Кубок', path('M11 8H3Q3 22 15 21M29 8H37Q37 22 25 21', 'none',ink,5) +
        line('M11 8H3Q3 22 15 21M29 8H37Q37 22 25 21',gold,2.6) +
        path('M10 4H30Q30 22 22 24V29H27V33H13V29H18V24Q10 22 10 4Z',gold) +
        box(9,2,22,4,gold) + shine('M14 8Q14 16 17 19') + box(8,33,24,5,'currentColor',1) + box(16,34,8,3,gold,0)],
    ]],
    ['На каждый день', [
      // Enamel, polished metal and paper at the same 40-unit scale as the original set.
      ['Уход за зубами', path('M20 6C9 -1 1 6 5 17C9 25 8 37 14 37C18 37 16 23 20 23C24 23 22 37 26 37C32 37 31 25 35 17C39 6 31 -1 20 6Z',paper) +
        path('M6 13Q10 21 17 18T33 17Q29 24 27 33Q26 20 20 20Q14 20 13 32Z','#92c9dc','none') +
        line('M15 5L22 8','#6d8a98') + gloss('M30 1L32 8 39 10 32 12 30 19 28 12 21 10 28 8Z')],
      ['Стирка', box(5,2,30,36,silver,3) + box(7,4,26,7,paper,1) + line('M10 7H17',ink,2) +
        disc(28,7,2,gold) + disc(20,24,11,ink) + disc(20,24,8.8,aqua) +
        gloss('M12 23Q16 20 20 24T28 23A8 8 0 0 1 12 23Z') + shine('M14 21Q16 17 20 17')],
      ['Растения', path('M20 19Q4 21 3 6Q17 5 20 19Z',green) +
        path('M20 15Q21 1 37 2Q34 18 20 15Z','#9bca49') +
        line('M20 25V15L29 8M19 18L10 12','#365725',2) + shine('M24 9L28 6') +
        gloss('M8 23H32L29 37H11Z') + box(6,21,28,6,gold) + shine('M13 29L14 34')],
      ['Домашние животные', gloss('M20 17C14 17 12 23 7 28C3 36 10 39 16 36Q20 34 24 36C30 39 37 36 33 28C28 23 26 17 20 17Z') +
        [ [6,17],[15,9],[25,9],[34,17] ].map(([x,y]) =>
          disc(x,y,4.4,'currentColor') + disc(x-1,y-1,1.5,'#fff9','none')).join('') + shine('M12 29L17 23')],
      ['Ключи', path('M20 16L37 33 32 38 27 33 25 35 21 31 23 29 15 21Z',silver) +
        line('M20 20L34 34','#fff',1.5) + disc(13,13,11,gold) + disc(11,11,4,'currentColor') +
        shine('M6 8Q10 2 17 6') + line('M10 20L16 20','#a56119')],
      ['Ремонт', gloss('M18 28L8 38 2 32 13 21Z') + path('M8 4L36 31 31 36 4 8Z',silver) +
        path('M4 5L10 2 18 10 11 17 3 10Z',gold) +
        path('M3 31L21 13Q19 1 31 2L26 8 31 13 38 7Q40 20 27 19L9 37Q1 39 3 31Z',silver) +
        line('M12 29L25 16','currentColor',2.5) + disc(8,32,2,ink)],
      ['Посылка', path('M3 10L20 3 37 10V30L20 38 3 30Z',gold) +
        gloss('M20 17L37 10V30L20 38Z') + line('M3 10L20 17V37',ink) +
        path('M10 7L16 5 32 12V20L27 22V14Z',paper) + path('M6 17L16 21V28L6 24Z',paper) +
        line('M8 20L13 22',ink,1)],
      ['Поезд и метро', line('M12 30L6 38M28 30L34 38M9 35H31',ink,2.5) +
        gloss('M6 29V9Q6 2 14 2H26Q34 2 34 9V29Q34 32 29 32H11Q6 32 6 29Z') +
        box(9,10,22,11,aqua,2) + line('M20 10V21',ink) + shine('M11 17L15 12M23 17L27 12') +
        box(14,5,12,3,gold,1) + disc(12,26,2.6,gold) + disc(28,26,2.6,gold) + line('M17 29H23',silver,2)],
      ['Резервная копия', gloss('M4 3H31L37 9V37H4Z') + box(10,3,18,12,silver,1) +
        box(21,5,4,8,ink,0) + box(9,20,23,17,paper,1) + line('M13 25H28M13 30H25','#7192ac',1.5) +
        line('M6 5V26','#fff9') + disc(34,33,1,'#fff','none')],
      ['Запись голоса', box(17,26,6,10) + box(10,35,20,3,silver,1) +
        line('M7 17C7 35 33 35 33 17',ink,5) + line('M7 17C7 35 33 35 33 17',silver,2.5) +
        box(12,2,16,23,'currentColor',8) + line('M15 9H25M15 14H25M16 19H24','#edf8fc',2) +
        disc(32,7,4,ruby) + disc(31,6,1.2,'white','none')],
      ['Рисование', path('M25 4C7 -2 -4 18 6 31Q15 41 24 35Q28 33 23 28Q21 24 28 24C42 26 40 9 25 4Z',paper) +
        disc(11,14,3.3,ruby) + disc(20,9,3.3,gold) + disc(10,24,3.3,green) + disc(17,31,3,'currentColor') +
        gloss('M19 22Q14 18 29 9L38 3 32 13Z') + path('M20 19Q12 18 14 26Q22 26 22 21Z',ink) + line('M21 16L24 19',silver,3)],
      ['Баскетбол', disc(20,20,17,'#e98a33') + disc(20,20,17,'url(#hiGloss)') +
        line('M7 9L33 31M31 7L9 33M17 4Q14 15 3 17M37 23Q26 25 23 37',ink,2) +
        shine('M9 12Q14 5 21 6')],
    ]],
  ]
  const sets = [{ title: 'Основные', start: 0, count: 16 }]
  for (const [group, entries] of groups) {
    sets.push({ title: group, start: pictures.length + classic.length, count: entries.length })
    for (const [title, art] of entries) {
      labels.push(title)
      pictures.push(art)
    }
  }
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
    const section = Math.max(0, sets.findIndex(({ start, count }) =>
      x.icon >= start + 8 && x.icon < start + 8 + count))
    const titles = sets.map(({ title }) => title)
    const grids = sets.map(({ start, count }, n) => {
      return `<div class="habitChoices" data-set="${n}" ${n === section ? '' : 'hidden'}>${Array.from({length: count}, (_, j) => option(start + j)).join('')}</div>`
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
