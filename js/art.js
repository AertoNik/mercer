'use strict'
const Art = (() => {
  function canvas(w, h, paint) {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    // LCD textures are uploaded to WebGL once. Avoid a GPU readback on first use.
    const lcd = w === 480 && h === 716
    paint(c.getContext('2d', { willReadFrequently: lcd }), w, h)
    return c
  }
  function texture(c) {
    const map = new THREE.CanvasTexture(c)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 4
    return map
  }
  function words(c, text, x, y, size, color = '#d9f8ff', font = 'Arial', space = 0) {
    c.fillStyle = color
    c.font = size + 'px ' + font
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    if (!space) return c.fillText(text, x, y)
    let widths = Array.from(text, (t) => c.measureText(t).width + space)
    x -= (widths.reduce((a, b) => a + b, 0) - space) / 2
    Array.from(text).forEach((t, i) => {
      c.fillText(t, x + (widths[i] - space) / 2, y)
      x += widths[i]
    })
  }
  function environment() {
    let c = canvas(1024, 512, (ctx, w, h) => {
      const a = ctx.createLinearGradient(0, 0, 0, h)
      for (const [t, v] of [
        [0, '#fff'],
        [0.28, '#b6bdc6'],
        [0.43, '#3c4147'],
        [0.48, '#121315'],
        [0.51, '#8a8e94'],
        [0.58, '#26272a'],
        [0.79, '#777b80'],
        [1, '#222324'],
      ])
        a.addColorStop(t, v)
      ctx.fillStyle = a
      ctx.fillRect(0, 0, w, h)
      for (const [x, width, y, height, t] of [
        [28, 125, 42, 300, '#fff'],
        [199, 8, 40, 420, '#fff'],
        [280, 91, 80, 270, '#060608'],
        [361, 13, 50, 370, '#fff'],
        [480, 180, 85, 209, '#fff'],
        [612, 51, 12, 398, '#111'],
        [704, 32, 135, 224, '#f5faff'],
        [782, 70, 170, 244, '#18191c'],
        [854, 80, 5, 293, '#fff'],
        [953, 14, 110, 346, 'white'],
      ]) {
        ctx.fillStyle = t
        ctx.fillRect(x, y, width, height)
      }
    })
    let t = texture(c)
    t.mapping = THREE.EquirectangularReflectionMapping
    return t
  }
  function grain() {
    return texture(
      canvas(768, 1536, (c, w, h) => {
        let g = c.createLinearGradient(0, 0, w, h * 0.2)
        ;['#8a8e94', '#d5d7d9', '#f6f7f8', '#acb0b4', '#888c91', '#cfd1d4', '#fcfdfe'].forEach((v, i) =>
          g.addColorStop(i / 6, v),
        )
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
        for (let i = 0; i < 47000; i++) {
          c.fillStyle = Math.random() < 0.5 ? '#00000009' : '#ffffff18'
          c.fillRect(Math.random() * w - 105, Math.random() * h, Math.random() * 208, 1)
        }
      }),
    )
  }
  function cover(info, accent = '#89d1e8', mono = false) {
    let { time, date, done, total } = info
    return canvas(720, 566, (c, w, h) => {
      if (mono) {
        const ink = '#292917'
        const back = c.createLinearGradient(0, 0, 0, h)
        back.addColorStop(0, '#ab975a')
        back.addColorStop(0.25, '#ffdc89')
        back.addColorStop(1, '#ecc571')
        c.fillStyle = back
        c.fillRect(0, 0, w, h)
        c.fillStyle = ink
        for (let i = 0; i < 4; i++) c.fillRect(52 + i * 21, 97 - 16 * (i + 1), 14, 16 * (i + 1))
        words(c, 'MERCER', 360, 72, 43, ink, 'monospace', 4)
        c.strokeStyle = ink
        c.lineWidth = 7
        c.strokeRect(552, 45, 105, 49)
        c.fillRect(660, 57, 12, 25)
        for (let i = 0; i < 4; i++) c.fillRect(562 + 23 * i, 54, 17, 31)
        words(c, time, 360, 236, 193, ink, 'monospace')
        words(c, date.toUpperCase(), 360, 389, 56, ink, 'monospace')
        c.fillRect(47, 438, 626, 5)
        words(c, 'ОСТАЛОСЬ ' + (total - done), 360, 493, 48, ink, 'monospace')
        c.fillStyle = '#57451c26'
        for (let y = 0; y < h; y += 5) c.fillRect(0, y, w, 1)
        return
      }
      let g = c.createLinearGradient(0, 0, w * 0.3, h)
      g.addColorStop(0, '#132734')
      g.addColorStop(0.5, '#040d14')
      g.addColorStop(1, '#091d27')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      const white = accent === '#bde6ff' ? '#defaff' : accent,
        blue = accent
      c.shadowColor = accent
      c.shadowBlur = 10
      for (let i = 0; i < 5; i++) {
        c.fillStyle = blue
        c.fillRect(44 + 15 * i, 80 - 9 * (i + 1), 10, 9 * (i + 1))
      }
      words(c, 'MERCER', 360, 63, 32, blue, 'Arial', 10)
      c.strokeStyle = blue
      c.lineWidth = 5
      c.strokeRect(589, 46, 78, 34)
      c.fillRect(672, 56, 6, 14)
      for (let i = 0; i < 4; i++) c.fillRect(597 + i * 17, 53, 12, 20)
      c.fillStyle = '#6ec3dc70'
      c.fillRect(42, 108, 636, 2)
      c.shadowBlur = 10
      let x = 71
      for (const ch of time.slice(0, 5)) {
        if (ch === ':') {
          c.fillStyle = white
          for (const y of [199, 274]) c.fillRect(x + 17, y, 18, 18)
          x += 52
          continue
        }
        const lines = [
          [13, 0, 93, 0],
          [106, 12, 106, 87],
          [106, 110, 106, 185],
          [13, 198, 93, 198],
          [0, 110, 0, 185],
          [0, 12, 0, 87],
          [13, 99, 93, 99],
        ]
        let val = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111][+ch]
        lines.forEach(([a, b, d, e], i) => {
          c.strokeStyle = (val >> i) & 1 ? white : '#82caff10'
          c.lineWidth = 17
          c.beginPath()
          c.moveTo(x + a, 143 + b)
          c.lineTo(x + d, 143 + e)
          c.stroke()
        })
        x += 141
      }
      c.shadowBlur = 4
      words(c, date.toUpperCase(), 360, 408, 43, white, 'Arial', 4)
      words(c, 'ОСТАЛОСЬ ' + (total - done), 181, 486, 31, blue, 'Arial', 2)
      for (let i = 0; i < 14; i++) {
        c.fillStyle = i < Math.round((14 * done) / (total || 1)) ? white : '#385764'
        c.fillRect(340 + 24 * i, 471, 19, 29)
      }
      for (let y = 0; y < h; y += 4) {
        c.fillStyle = '#00000014'
        c.fillRect(0, y, w, 1)
      }
    })
  }
  // The same stamped M as the Executive cover, drawn once on the physical LCD.
  function emblem(c) {
    for (const sign of [-1, 1]) {
      c.save()
      c.scale(sign, 1)
      c.beginPath()
      c.moveTo(0, 4)
      c.lineTo(62, -47)
      c.lineTo(100, 44)
      c.lineTo(76, 44)
      c.lineTo(54, -10)
      c.lineTo(0, 35)
      c.closePath()
      c.fill()
      c.restore()
    }
  }
  function startup(code) {
    return canvas(480, 716, (c, w, h) => {
      // Factory colours belong to the handset even with a different menu theme.
      const compact = code === 'compact',
        formal = code === 'prestige',
        ice = code === 'platinum'
      const [edge, centre, accent, light] = {
        metro: ['#0b2145', '#285d97', '#ffda87', '#fffbeb'],
        executive: ['#021125', '#16487e', '#aedcff', '#ffffff'],
        onyx: ['#030304', '#2a040b', '#ff5147', '#ffa792'],
        titanium: ['#021319', '#0b505e', '#76f9ed', '#f7ffff'],
        compact: ['#a0bc94', '#d5edb5', '#385d42', '#173c32'],
        prestige: ['#0f0906', '#422619', '#dbac61', '#fff1bf'],
        revolve: ['#120e12', '#632710', '#ff902e', '#fff4d4'],
        platinum: ['#051849', '#225db7', '#afdfff', '#ffffff'],
      }[code]
      const bg = c.createRadialGradient(240, 290, 8, 240, 320, 390)
      bg.addColorStop(0, centre)
      bg.addColorStop(1, edge)
      c.fillStyle = bg
      c.fillRect(0, 0, w, h)
      const foil = c.createLinearGradient(0, 213, 0, 325)
      for (const [t, color] of [
        [0, accent],
        [0.42, light],
        [0.48, accent],
        [1, light],
      ])
        foil.addColorStop(t, color)
      c.save()
      c.translate(240, 258)
      c.strokeStyle = accent
      c.lineWidth = 4
      c.fillStyle = foil
      if (code === 'metro') {
        for (let i = 0; i < 5; i++) c.fillRect(-84 + i * 36, 40 - i * 27, 25, 31 + i * 27)
      } else if (compact) {
        // A five-row matrix on a green, transflective-looking display.
        const rows = ['0100010', '0110110', '1011101', '1001001', '1000001']
        c.fillStyle = light
        rows.forEach((row, j) =>
          [...row].forEach((bit, i) => {
            if (bit === '1') c.fillRect(i * 24 - 82, j * 24 - 58, 21, 21)
          }),
        )
      } else if (formal) {
        for (const r of [82, 92]) {
          c.beginPath()
          c.arc(0, 0, r, 0, 2 * Math.PI)
          c.stroke()
        }
        words(c, 'M', 0, 7, 114, foil, 'Georgia')
      } else if (ice) {
        // Cut sapphire with a silver X at its centre.
        const points = [
          [0, -98],
          [100, -28],
          [68, 55],
          [0, 94],
          [-68, 55],
          [-100, -28],
        ]
        points.forEach(([x, y], i) => {
          c.beginPath()
          c.moveTo(0, 0)
          c.lineTo(x, y)
          c.lineTo(...points[(i + 1) % points.length])
          c.fillStyle = ['#e0faff', '#478aeb', '#8fdaff', '#3a7bd8', '#99d1ff', '#fff'][i]
          c.fill()
        })
        words(c, 'X', 0, 4, 106, '#163e8c', 'Georgia')
      } else {
        if (code === 'titanium') {
          c.beginPath()
          for (const [x, y] of [
            [-98, -78],
            [98, -78],
            [139, 0],
            [98, 78],
            [-98, 78],
            [-139, 0],
          ])
            c.lineTo(x, y)
          c.closePath()
          c.stroke()
        } else if (code === 'revolve') {
          c.beginPath()
          c.ellipse(0, 0, 142, 58, -0.48, 0, Math.PI * 2)
          c.stroke()
          c.beginPath()
          c.arc(126, -66, 13, 0, Math.PI * 2)
          c.fill()
        } else if (code === 'onyx') {
          c.transform(1.1, 0, -0.28, 1, 0, 0)
          c.shadowBlur = 16
          c.shadowColor = '#f02019'
        } else {
          // Sweeping blue ribbons, like the wallpaper of an early colour LCD.
          c.strokeStyle = '#9fdcff32'
          c.lineWidth = 2
          for (let i = 0; i < 8; i++) {
            c.beginPath()
            c.moveTo(-260, -86 + i * 15)
            c.bezierCurveTo(-72, 166 + i * 7, 103, -184 + i * 9, 260, -112 + i * 4)
            c.stroke()
          }
        }
        emblem(c)
      }
      c.restore()
      const serif = formal || ice || code === 'executive'
      const name = phoneNames[code].toUpperCase()
      words(c, 'MERCER', 240, 414, 70, code === 'onyx' ? accent : light, serif ? 'Georgia' : 'Arial', 8)
      c.fillStyle = accent
      c.fillRect(85, 467, 310, compact ? 5 : 3)
      words(c, name, 240, 515, compact ? 37 : 34, compact ? light : accent, 'Arial', 5)
      c.fillStyle = '#00000010'
      for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1)
    })
  }
  function badge(c, w, h) {
    c.scale(w / 800, h / 400)
    for (let k of [2, 0]) {
      c.save()
      c.translate(400, 86 + k)
      c.fillStyle = k ? '#f8f9fb' : '#292e35'
      emblem(c)
      c.restore()
      words(c, 'MERCER', 400, 218 + k, 101, k ? '#ffffffb8' : '#23262b', 'Georgia', 21)
      words(c, 'EXECUTIVE   /   V1', 400, 319 + k, 34, k ? '#ffffff99' : '#303438', 'Arial', 8)
    }
  }
  function printKey(c, key, color) {
    const letters = ['+', '', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ']
    if (['call', 'end'].includes(key)) {
      c.translate(150, 90)
      if (key === 'call') c.rotate(-0.72)
      c.fillStyle = key === 'call' ? '#62ee91' : '#ff706c'
      c.beginPath()
      c.moveTo(-71, 24)
      c.bezierCurveTo(-87, -42, 87, -42, 71, 24)
      c.lineTo(36, 25)
      c.lineTo(29, 1)
      c.lineTo(-29, 1)
      c.lineTo(-36, 25)
      c.fill()
    } else if (key === 'menu' || key === 'back') {
      words(c, key === 'menu' ? '☰' : '↰', 150, 87, 92, color)
    } else {
      words(c, key, 150, letters[key] ? 66 : 90, 105, color)
      words(c, letters[key] || '', 150, 144, 34, color, 'Arial', 7)
    }
  }
  return { canvas, texture, words, environment, grain, cover, startup, badge, printKey }
})()
