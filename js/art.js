'use strict'
const Art = (() => {
  function canvas(w, h, paint) {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    paint(c.getContext('2d'), w, h)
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
  function cover(info, accent = '#89d1e8') {
    let { time, date, done, total } = info
    return canvas(720, 566, (c, w, h) => {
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
  function badge(c, w, h) {
    c.scale(w / 800, h / 400)
    for (let k of [2, 0]) {
      c.save()
      c.translate(400, 86 + k)
      c.fillStyle = k ? '#f8f9fb' : '#292e35'
      for (let sign of [-1, 1]) {
        c.save()
        c.scale(sign, 1)
        c.beginPath()
        ;[
          [0, 4],
          [62, -47],
          [100, 44],
          [76, 44],
          [54, -10],
          [0, 35],
        ].forEach(([x, y]) => c.lineTo(x, y))
        c.closePath()
        c.fill()
        c.restore()
      }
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
  return { canvas, texture, words, environment, grain, cover, badge, printKey }
})()
