'use strict'
// Draw screens at their physical proportions. The swivel's display switches orientation electronically.
function frontLCD(code, s, info, cover) {
  const [deep, mid, accent] = Catalog.palette(code, s)
  const [hour, minute] = info.time.split(':').map(Number)
  const analog = code === 'revolve' || code === 'prestige',
    formal = code === 'prestige'
  return Art.canvas(480, 716, (c, w, h) => {
    if (code === 'revolve') {
      c.translate(w, h)
      c.rotate(Math.PI)
    }
    let bg = c.createLinearGradient(0, 0, w * 0.4, h)
    bg.addColorStop(0, mid)
    bg.addColorStop(0.62, deep)
    bg.addColorStop(1, '#070b10')
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    if (analog) {
      const cx = 240,
        cy = 279
      const radial = c.createRadialGradient(cx, cy, 20, cx, cy, 204)
      radial.addColorStop(0, mid)
      radial.addColorStop(1, deep)
      const dial = (r, border, ink, width = 1) => {
        c.beginPath()
        c.arc(cx, cy, r, 0, 2 * Math.PI)
        c.fillStyle = ink
        c.fill()
        c.lineWidth = width
        c.strokeStyle = border
        c.stroke()
      }
      dial(207, accent, '#090b0d', 3)
      dial(193, accent, radial, 2)
      for (let i = 0; i < 60; i++) {
        let a = (i * Math.PI) / 30
        c.save()
        c.translate(cx, cy)
        c.rotate(a)
        c.fillStyle = i % 5 === 0 ? '#fff7da' : accent
        c.fillRect(-1.5, -184, i % 5 === 0 ? 5 : 2, i % 5 === 0 ? 19 : 8)
        c.restore()
        if (i % 15 === 0)
          Art.words(
            c,
            (formal ? ['XII', 'III', 'VI', 'IX'] : ['12', '3', '6', '9'])[i / 15],
            cx + 139 * Math.sin(a),
            cy - 139 * Math.cos(a),
            34,
            accent,
            formal ? 'Georgia' : 'Arial',
          )
      }
      Art.words(c, formal ? 'PRESTIGE' : 'REVOLVE', cx, cy - 68, 18, accent, 'Georgia', 4)
      function hand(angle, length, width, color) {
        c.save()
        c.translate(cx, cy)
        c.rotate(angle * 2 * Math.PI)
        c.shadowColor = '#000'
        c.shadowBlur = 6
        c.fillStyle = color
        c.beginPath()
        c.moveTo(0, -length)
        c.lineTo(width, -length * 0.76)
        c.lineTo(width * 0.7, 19)
        c.lineTo(-width * 0.7, 19)
        c.lineTo(-width, -length * 0.76)
        c.fill()
        c.restore()
      }
      hand((hour + minute / 60) / 12, 104, 9, '#fff6e0')
      hand(minute / 60, 156, 5, accent)
      dial(10, accent, '#1c1917', 4)
      Art.words(c, info.time, cx, 545, 68, '#fff7ea', formal ? 'Georgia' : 'Arial', 6)
      Art.words(c, info.date.toUpperCase(), cx, 615, 29, accent, 'Arial', 3)
    } else {
      const tech = code === 'titanium'
      c.strokeStyle = accent + '30'
      c.lineWidth = 1
      if (tech)
        for (let x = 0; x < w; x += 24) {
          c.beginPath()
          c.moveTo(x, 0)
          c.lineTo(x, h)
          c.stroke()
        }
      for (let j = 0; j < 25; j++) {
        c.beginPath()
        c.moveTo(0, 120 + j * 8)
        c.bezierCurveTo(228, 340 - j * 5, 277, 25 + j * 4, 480, 185 + j * 8)
        c.stroke()
      }
      Art.words(c, phoneNames[code].toUpperCase(), 240, 74, 31, accent, 'Arial', 6)
      c.fillStyle = '#080c13b0'
      c.fillRect(0, 284, 480, 286)
      c.drawImage(cover, 0, 120, 720, 258, 0, 315, 480, 172)
      Art.words(c, info.date.toUpperCase(), 240, 522, 33, 'white', 'Arial', 3)
      for (let i = 0; i < 24; i++) {
        c.fillStyle = i < Math.round((24 * info.done) / (info.total || 1)) ? accent : '#ffffff30'
        c.fillRect(51 + i * 16, 609, 11, 15)
      }
    }
    Art.words(c, 'ОСТАЛОСЬ НА СЕГОДНЯ  ' + (info.total - info.done), 240, 671, 22, accent, 'Arial', 3)
    c.fillStyle = '#00000012'
    for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1)
  })
}
