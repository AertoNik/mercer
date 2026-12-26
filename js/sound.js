'use strict'
// A local hinge recording plus short, independently enveloped Web Audio cues.
const Sound = (() => {
  let ctx, sample, noise
  const src = './assets/sounds/music-1.2s-8e1c667e2558.wav'
  let audio
  const mechanical = ['open', 'close', 'slide', 'lock', 'press', 'release']
  const cues = {
    nav: [510],
    confirm: [670, 846],
    back: [580, 412],
    light: [1110],
    boot: [610, 820, 1230],
    task: [650, 980],
    habit: [510, 810, 1080],
    credit: [1300, 1740],
    debit: [700, 480],
    purchase: [490, 735, 980, 1470],
    promotion: [532, 796, 1074, 1340],
    notice: [878, 880],
    error: [235, 190],
    save: [790, 930],
  }
  function unlock() {
    if (db.settings.mute) return
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)()
        noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.45), ctx.sampleRate)
        let buf = noise.getChannelData(0)
        for (let i = 0; i < buf.length; i++) buf[i] = Math.random() * 2 - 1
        if (location.protocol === 'file:') audio = new Audio(src)
        else
          fetch(src)
            .then((r) => r.arrayBuffer())
            .then((b) => ctx.decodeAudioData(b))
            .then((s) => (sample = s))
            .catch(() => {})
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    } catch {}
  }
  function play(name, crystal = false) {
    const s = db.settings
    if (s.mute || !s.volume) return
    unlock()
    if (!ctx) return
    let mech = mechanical.includes(name),
      vol = (s.volume * (mech ? s.mechanics : s.signals)) / 10000
    if (!vol) return
    const factor =
      { executive: 1, onyx: 0.84, prestige: 0.73, platinum: 1.16 }[
        s.profile === 'auto' ? s.phone : s.profile
      ] || 1
    const t = ctx.currentTime
    const env = (node, start, length, gain) => {
      const a = ctx.createGain()
      a.gain.setValueAtTime(0.00001, start)
      a.gain.exponentialRampToValueAtTime(Math.max(0.00002, vol * gain), start + 0.003)
      a.gain.exponentialRampToValueAtTime(0.00001, start + length)
      node.connect(a)
      a.connect(ctx.destination)
    }
    if (s.vibration && ['press', 'open', 'task', 'habit', 'close'].includes(name)) navigator.vibrate?.(14)
    if (mech) {
      if (name === 'open' || name === 'close') {
        if (sample) {
          let n = ctx.createBufferSource()
          n.buffer = sample
          n.playbackRate.value = factor * (name === 'close' ? 1.21 : 1)
          let g = ctx.createGain()
          g.gain.value = vol * 1.65
          n.connect(g)
          g.connect(ctx.destination)
          n.start(t, 0.064)
        } else if (audio) {
          audio.volume = vol
          audio.currentTime = 0
          audio.play().catch(() => {})
        }
      }
      const length = name === 'slide' ? 0.37 : name === 'release' ? 0.028 : 0.075
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.Q.value = name === 'slide' ? 1 : 3
      filter.frequency.setValueAtTime(factor * (name === 'press' ? 1850 : name === 'release' ? 3720 : 1300), t)
      filter.frequency.exponentialRampToValueAtTime(name === 'slide' ? 4400 : 600, t + length)
      let n = ctx.createBufferSource()
      n.buffer = noise
      n.connect(filter)
      env(filter, t, length, 1.7)
      n.start()
      n.stop(t + length)
      let spring = ctx.createOscillator()
      spring.type = 'triangle'
      spring.frequency.setValueAtTime(420 * factor, t)
      spring.frequency.exponentialRampToValueAtTime(125, t + 0.05)
      env(spring, t, 0.067, 0.49)
      spring.start()
      spring.stop(t + 0.09)
    } else {
      const extra = s.tone || crystal
      ;(cues[name] || cues.notice).forEach((f, i) => {
        const start = t + i * (name === 'promotion' ? 0.108 : 0.055)
        for (let j = 1; j <= 2; j++) {
          let o = ctx.createOscillator()
          o.type = j === 1 ? 'sine' : 'triangle'
          o.frequency.value = f * factor * (j === 1 ? 1 : extra ? 3.013 : 2.01) * (extra ? 1.18 : 1)
          const len = (name === 'nav' ? 0.085 : name === 'promotion' ? 0.46 : 0.23) * (extra ? 1.35 : 1)
          env(o, start, len, j === 1 ? 0.28 : 0.069)
          o.start(start)
          o.stop(start + len)
        }
      })
    }
  }
  return { play, unlock }
})()
