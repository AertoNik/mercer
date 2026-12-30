'use strict'

// The two small palettes share one local SVG sheet, created on first use.
const EntryArt = (() => {
  let ready = false
  function install() {
    const gradient = (name, colors, radial = false) => {
      const tag = radial ? 'radialGradient' : 'linearGradient'
      const axis = radial ? 'cx=".38" cy=".29" r=".74"' : 'x2=".24" y2="1"'
      return `<${tag} id="ea-${name}" ${axis}>${colors.split(' ').map((color, i, all) =>
        `<stop offset="${i / (all.length - 1)}" stop-color="#${color}"/>`).join('')}</${tag}>`
    }
    const paints = [
      gradient('gold', 'fffdd7 ffe965 ffc421 e5850b', true),
      gradient('hot', 'ffdb8c ff9e44 f35c30 b62211', true),
      gradient('water', 'edffff 61d2ff 1673bf', true),
      gradient('chrome', '486181 ffffff b4ccdb 4e6580 f6ffff 74899a'),
      gradient('white', 'ffffff fbf9e9 e1ddc3'),
      gradient('lemon', 'fffac2 ffee69 f4b52a'),
      gradient('blue', 'e4f7ff 88c5ed 3572ae'),
      gradient('ink', 'b5e9ff 3786bd 183468 081734'),
      gradient('red', 'ffe8de ff7660 e51d14 891621', true),
      gradient('brass', 'a45405 ffce50 fffac2 e69919 ffc750'),
      gradient('bulb', 'ffffff fffdad ffd23f ee8906', true),
    ].join('')
    const eyes = '<ellipse cx="13.5" cy="18" rx="2.1" ry="3.5"/><ellipse cx="26.5" cy="18" rx="2.1" ry="3.5"/>'
    const blush = '<g fill="#fa692c" opacity=".5"><ellipse cx="10" cy="23" rx="3.4" ry="1.9"/><ellipse cx="30" cy="23" rx="3.4" ry="1.9"/></g>'
    const tear = '<path fill="url(#ea-water)" stroke="#20629d" stroke-width="1.2" d="M0 0Q-8 10 0 10Q8 10 0 0Z"/><path stroke="white" stroke-width="1.5" d="M-1.6 6l.7-1.6"/>'
    const smile = '<path d="M11 24Q20 35 29 24" fill="none" stroke="#572404" stroke-width="2.1"/>'
    const sparkle = '<path d="M0-7L2-2 7 0 2 2 0 7-2 2-7 0-2-2Z" fill="#fffec1" stroke="#b86808" stroke-width="1.2"/>'
    const faces = [
      // Спокойное
      `${blush}<path d="M10 17q3.4 4.5 7 0m6 0q3.4 4.5 7 0M15 25q5 4.5 10 0" stroke="#582607" fill="none" stroke-width="2.3"/>`,
      // Отличное
      `<path d="M10 18q3-8 7 0m6 0q3-8 7 0" stroke="#542109" stroke-width="2.5" fill="none"/>
       <path d="M8 21Q20 24 32 21C29 36 11 36 8 21" stroke="#682905" stroke-width="1.2"/>
       <path d="M10 22.2Q20 24.5 30 22.2L28 25Q20 27 12 25Z" fill="white"/>
       <path d="M14 29Q20 25 26 29Q20 33.5 14 29" fill="#fe7768"/>`,
      // Хорошее
      `${blush}${eyes}${smile}<path d="M10 24l2-1m16 0 2 1" stroke="#682905" stroke-width="1.7"/>`,
      // Усталость
      `<path d="M9 18l7 1m6 0 7-1" stroke="#613217" stroke-width="2.4"/>
       <path d="M11 21q1 1 4 1m8 0q3 0 4-1" fill="none" stroke="#bb630d"/>
       <ellipse cx="19" cy="27" rx="3.3" ry="4.4"/>
       <path d="M24 11h4l-4 4h4m2-12h7l-7 7h7" stroke="#fffdda" stroke-width="4" fill="none"/>
       <path d="M24 11h4l-4 4h4m2-12h7l-7 7h7" stroke="#315183" stroke-width="2" fill="none"/>`,
      // Грусть
      `${eyes}<path d="M9 14l7-3m8 0 7 3M13 29q7-8 14 0" fill="none" stroke="#582607" stroke-width="2.1"/>
       <g transform="translate(31 21)">${tear}</g>`,
      // Тревога
      `<g fill="white" stroke="#a55b14"><circle cx="14" cy="18.3" r="5"/><circle cx="26" cy="18.3" r="5"/></g>
       <circle cx="15" cy="19" r="2.6"/><circle cx="25" cy="19" r="2.6"/>
       <path d="M9 13l7-3m8 0 6 3M13 28l3-2 4 2 4-2 3 2" stroke="#582607" stroke-width="2" fill="none"/>
       <g transform="translate(33 4) scale(1.1)">${tear}</g>`,
      // Вдохновение
      `${smile}<path fill="#7d3706" d="M13 11l2 4 4 .6-3 3 .8 4.3-3.8-2.1-4 2 .8-4.2-3-3 4.3-.6Z
        M27 11l2 4 4 .6-3 3 .8 4.3-3.8-2.1-4 2 .8-4.2-3-3 4.3-.6Z"/>
       <g transform="translate(33 7)">${sparkle}</g><g transform="translate(6 11) scale(.62)">${sparkle}</g>`,
      // Раздражение
      `<path d="M10 17l7 3q-3 6-7-3m20 0-7 3q3 6 7-3"/>
       <path d="M9 15l8 4m6 0 8-4M14 29q6-7 12 0" stroke="#4a170a" stroke-width="2.8" fill="none"/>`,
    ].map((expression, i) => `
      <circle cx="20" cy="20" r="17.6" fill="url(#ea-${i === 7 ? 'hot' : 'gold'})" stroke="${i === 7 ? '#851819' : '#95520b'}" stroke-width="1.5"/>
      <path d="M5 19a15 15 0 0 1 30 0" stroke="#fff9aa" stroke-width="1.4" fill="none" opacity=".75"/>
      <ellipse cx="17" cy="10" rx="10" ry="4.6" transform="rotate(-12 17 10)" fill="white" opacity=".48"/>
      <path d="M9 30q10 11 22 0" stroke="#ffffae" stroke-width="1.2" opacity=".55" fill="none"/>
      <g fill="#421d0e">${expression}</g>`)

    const clip = 'M24 12v13a4 4 0 0 1-8 0V10a6 6 0 0 1 12 0v16a8 8 0 0 1-16 0V13'
    const notes = [
      // Стикер
      `<g transform="rotate(-8 20 20)">
         <path d="M5 5h30v27L7 36Z" fill="#a4761b" opacity=".55"/>
         <path d="M5 4h30v21L24 35H5Z" fill="url(#ea-lemon)" stroke="#a76f0c" stroke-width="1.4"/>
         <path d="M6 5h28v6H6Z" fill="#ffe057"/><path d="M6 6h28" stroke="#fffbd2"/>
         <path d="M10 16h19m-19 5h15m-15 5h9" fill="none" stroke="#986523" stroke-width="1.6"/>
         <path d="M22 34l2-10 10 1Z" fill="#fffac8" stroke="#ad7915"/>
       </g>`,
      // Скрепка
      `<g transform="rotate(12 20 20)"><rect x="6" y="7" width="26" height="28" rx="2" fill="url(#ea-blue)" stroke="#27507a" stroke-width="1.4"/>
        <path d="M8 9h22M8 13h22M8 18h22M8 23h22M8 28h22" stroke="white" opacity=".65"/></g>
        <g transform="rotate(31 20 20)" fill="none">
          <path d="${clip}" stroke="#113253" stroke-width="4.2"/>
          <path d="${clip}" stroke="url(#ea-chrome)" stroke-width="2.8"/>
          <path d="${clip}" stroke="white" stroke-width=".9"/>
        </g>`,
      // Кнопка
      `<path d="M6 35l10-17 5 4Z" fill="url(#ea-chrome)" stroke="#3a5063" stroke-width="1.4"/>
        <g transform="rotate(38 23 16)">
          <path d="M12 26q0-6 7-8V9h10v9q6 1 7 8Z" fill="url(#ea-red)" stroke="#78171a" stroke-width="1.4"/>
          <ellipse cx="24" cy="9" rx="10" ry="6" fill="url(#ea-red)" stroke="#741b18" stroke-width="1.3"/>
          <path d="M16 8q2-4 9-3M16 23l4-3" stroke="#fff4d9" stroke-width="2" fill="none"/>
          <path d="M13 25h22" stroke="#ffa57e"/>
        </g>`,
      // Конверт
      `<g transform="rotate(-7 20 20)">
        <rect x="2.5" y="8" width="35" height="25" rx="2" stroke="#6a5536" stroke-width="1.5" fill="url(#ea-white)"/>
        <path d="M4 31l15-13 17 13" fill="#fffced" stroke="#ad9565"/>
        <path d="M3 10l17 15 17-15" fill="#c4ad82"/>
        <path d="M3 9l17 13L37 9Z" stroke="#937849" fill="#fffef6"/>
        <path d="M4 31h32" stroke="#b7332c" stroke-width="2" stroke-dasharray="4 5"/>
        <path d="M8 31h28" stroke="#315c9b" stroke-width="2" stroke-dasharray="4 5"/>
        <rect x="27" y="10" width="8" height="9" fill="url(#ea-blue)" stroke="#294f67" stroke-dasharray="1.5 1"/>
        <path d="M29 16l2-2 2 2" stroke="#fffeec" fill="none"/>
       </g>`,
      // Перьевая ручка
      `<path d="M4 35c13-7 20-5 13-2s3 6 18-1" stroke="#225197" stroke-width="2" fill="none"/>
        <g transform="rotate(43 20 20)">
         <rect x="15" y="-2" width="10" height="23" ry="4.5" fill="url(#ea-ink)" stroke="#071935" stroke-width="1.5"/>
         <path d="M17 3v12" stroke="#afedff" stroke-width="1.5"/>
         <path d="M16 20l-2 5 6 15 6-15-2-5Z" fill="url(#ea-brass)" stroke="#623b07" stroke-width="1.5"/>
         <rect x="14" y="16" width="12" height="5" rx="1" fill="url(#ea-brass)" stroke="#775216"/>
         <path d="M20 28v11" stroke="#472a07" stroke-width="1.4"/><circle cx="20" cy="27" r="2" fill="#663f08"/>
        </g>`,
      // Список
      `<g transform="rotate(6 20 20)">
        <rect x="6" y="5" width="28" height="32" rx="2" fill="url(#ea-ink)" stroke="#133a61"/>
        <path d="M8 7h24v27H8Z" fill="url(#ea-white)" stroke="#ae8a58"/>
        <path d="M11 4h18v6H11Z" fill="url(#ea-chrome)" stroke="#4e5f6c"/>
        <path d="M15 3v4m5-4v4m5-4v4" stroke="#223246" stroke-width="2.2"/>
        <path d="M21 15h8m-8 7h8m-8 7h6" stroke="#506883" stroke-width="1.8"/>
        <path d="M11 15l2 2 5-5m-7 10 2 2 5-5" fill="none" stroke="#16804b" stroke-width="2.3"/>
        <rect x="12" y="27" width="4" height="4" fill="none" stroke="#57718e"/>
       </g>`,
      // Папка
      `<path d="M3 33V7h12l4 4h16v22Z" fill="#e8951c" stroke="#905314" stroke-width="1.5"/>
        <path d="M7 30V10l23-4 3 23Z" fill="url(#ea-white)" stroke="#6f7378"/>
        <path d="M8 30V12h26v18Z" fill="url(#ea-blue)" stroke="#27517c"/>
        <path d="M3 33l4-16h31l-4 16Z" fill="url(#ea-lemon)" stroke="#925511" stroke-width="1.5"/>
        <path d="M8 19h28" stroke="#fffedd" stroke-width="2"/>
        <path d="M22 23h10v4H21Z" fill="#fffdf3" stroke="#b98624"/>`,
      // Идея
      `<path d="M4 8l4 3M2 18h4m-1 9 4-3M36 8l-4 3m6 7h-4m1 9-4-3" stroke="#d47a0b" stroke-width="2.6"/>
        <path d="M14 28C14 23 8 22 8 14a12 12 0 0 1 24 0c0 8-6 9-6 14Z" fill="url(#ea-bulb)" stroke="#a85f13" stroke-width="1.5"/>
        <path d="M13 13q0-5 6-6" fill="none" stroke="white" stroke-width="3"/>
        <path d="M18 27l-3-12 5 4 5-4-3 12" fill="none" stroke="#b4750b" stroke-width="1.5"/>
        <rect x="17" y="31" width="6" height="7" rx="2" fill="#29435a"/>
        <rect x="14" y="27" width="12" height="8" rx="2" fill="url(#ea-chrome)" stroke="#354759" stroke-width="1.4"/>
        <path d="M15 31l10-2m-10 5 10-2" stroke="#4b5b6c"/>`,
    ]
    const group = (list, kind) => list.map((body, i) => `<g id="ea-${kind}${i}" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="20" cy="36" rx="14" ry="3" fill="#293d55" opacity=".17"/>${body}</g>`).join('')
    document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" aria-hidden="true" style="position:absolute;pointer-events:none">
      <defs>${paints}${group(faces, 'm')}${group(notes, 'n')}</defs></svg>`)
    ready = true
  }
  function icon(diary, index) {
    if (!ready) install()
    return `<svg class="entryArt" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><use href="#ea-${diary ? 'm' : 'n'}${Number(index)}"/></svg>`
  }
  return { icon }
})()
