'use strict'
const Sound = (() => {
  let ctx, master, noise
  const samples = {}
  // Pitch of the mechanism, speaker bandwidth, keypad tone and body resonance.
  const profiles = {
    metro: [1.26, 3150, 1.075, 1280],
    executive: [1, 4700, 1, 760],
    compact: [1.19, 3300, 1.12, 1150],
    onyx: [0.88, 3870, 0.88, 570],
    titanium: [1.045, 4900, 0.94, 860],
    prestige: [0.78, 2800, 0.84, 440],
    revolve: [0.94, 4350, 1.055, 620],
    platinum: [1.105, 5300, 1.18, 980],
  }
  const tones = {
    nav: [625],
    confirm: [766],
    back: [518],
    light: [1280],
    boot: [602, 904, 1212],
    task: [698, 1047],
    habit: [590, 786, 990],
    credit: [1174, 1568],
    debit: [700, 495],
    purchase: [524, 786, 1048, 1310],
    sms: [1050, 1320, 1050],
    promotion: [532, 796, 1074, 1340],
    notice: [878],
    error: [235, 190],
    save: [790, 930],
  }
  function unlock() {
    if (db.settings.mute) return
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)()
        master = ctx.createGain()
        master.connect(ctx.destination)
        for (const [name, text] of Object.entries(mechanicalPCM)) {
          const bytes = Uint8Array.from(atob(text), (v) => v.charCodeAt(0))
          const raw = new DataView(bytes.buffer),
            n = bytes.length / 2
          const buffer = ctx.createBuffer(1, n, 24000),
            data = buffer.getChannelData(0)
          for (let i = 0; i < n; i++) data[i] = raw.getInt16(i * 2, true) / 32768
          samples[name] = buffer
        }
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
        const data = noise.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      }
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {})
    } catch {}
  }
  function levels(s = db.settings) {
    if (master) master.gain.setTargetAtTime(s.mute ? 0 : s.volume / 100, ctx.currentTime, 0.007)
  }
  function play(name, crystal = false, device) {
    const s = db.settings
    if (s.mute || !s.volume) {
      levels()
      return
    }
    unlock()
    if (!ctx || !master) return
    levels(s)
    const id = s.profile === 'auto' ? device || s.phone : s.profile
    const [speed, cutoff, pitch, resonance] = profiles[id] || profiles.executive
    const t = ctx.currentTime,
      body = s.mechanics / 100,
      signal = s.signals / 100
    function shot(key, gain, rate = 1, offset = 0) {
      if (!body || !samples[key]) return
      const src = ctx.createBufferSource(),
        a = ctx.createGain(),
        eq = ctx.createBiquadFilter()
      src.buffer = samples[key]
      src.playbackRate.value = rate * speed * (0.978 + Math.random() * 0.044)
      eq.type = 'peaking'
      eq.frequency.value = resonance
      eq.gain.value = 3
      eq.Q.value = 1.3
      a.gain.value = gain * body
      src.connect(eq).connect(a).connect(master)
      src.start(t + offset)
    }
    if (s.vibration && ['press', 'wake', 'open', 'slide', 'spin', 'task', 'habit', 'close'].includes(name))
      navigator.vibrate?.(12)
    if (name === 'wake') {
      shot('key', 0.64, 1.1)
      shot('return', 0.2, 1.12, 0.085)
      return
    }
    if (name === 'press' || name === 'release')
      return shot(name === 'press' ? 'key' : 'return', name === 'press' ? 0.77 : 0.26)
    if (name === 'lock')
      return shot(['titanium', 'onyx'].includes(device || id) ? 'stop' : 'hinge', 0.91, 1.04)
    if (name === 'close') {
      shot('snap', 1.08)
      shot('return', 0.21, 0.85, 0.025)
      return
    }
    if (name === 'open') {
      shot('rocker', 0.69, 0.85)
      shot('return', 0.4, 1.18, 0.053)
      return
    }
    if (name === 'paper') {
      if (!body) return
      const sheet = ctx.createBufferSource(),
        band = ctx.createBiquadFilter(),
        gain = ctx.createGain()
      sheet.buffer = noise
      band.type = 'bandpass'
      band.Q.value = 0.7
      band.frequency.setValueAtTime(1300, t)
      band.frequency.exponentialRampToValueAtTime(4600, t + 0.11)
      band.frequency.exponentialRampToValueAtTime(850, t + 0.34)
      gain.gain.setValueAtTime(0, t)
      for (const [dt, a] of [
        [0.07, 0.085],
        [0.17, 0.012],
        [0.25, 0.05],
        [0.36, 0],
      ])
        gain.gain.linearRampToValueAtTime(body * a, t + dt)
      sheet.connect(band).connect(gain).connect(master)
      sheet.start(t)
      sheet.stop(t + 0.37)
      return
    }
    if (name === 'slide' || name === 'spin') {
      if (!body) return
      shot('key', 0.47)
      shot('track', 0.21, name === 'slide' ? 0.78 : 0.61, 0.073)
      const moving = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        gain = ctx.createGain()
      moving.buffer = noise
      filter.type = 'bandpass'
      filter.Q.value = 1.47
      filter.frequency.setValueAtTime(resonance, t)
      filter.frequency.exponentialRampToValueAtTime(name === 'slide' ? 3800 : 1800, t + 0.32)
      filter.frequency.exponentialRampToValueAtTime(resonance, t + 0.63)
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(body * 0.112, t + 0.23)
      gain.gain.linearRampToValueAtTime(0, t + 0.645)
      moving.connect(filter).connect(gain).connect(master)
      moving.start(t)
      moving.stop(t + 0.65)
      if (name === 'spin') shot('return', 0.23, 0.76, 0.413)
      return
    }
    if (['nav', 'confirm', 'back'].includes(name)) shot(name === 'confirm' ? 'key' : 'rocker', 0.35)
    if (!signal) return
    const extra = s.tone || crystal,
      short = ['nav', 'confirm', 'back', 'light'].includes(name)
    const speaker = ctx.createBiquadFilter()
    speaker.type = 'lowpass'
    speaker.frequency.value = cutoff
    speaker.connect(master)
    const melody = tones[name] || tones.notice
    melody.forEach((f, i) => {
      const start = t + i * (name === 'sms' ? 0.108 : name === 'promotion' ? 0.124 : 0.068)
      const length = short ? 0.075 : extra ? 0.36 : 0.205
      for (const harmonic of [1, 2]) {
        const osc = ctx.createOscillator(),
          amp = ctx.createGain()
        osc.type = harmonic === 1 ? 'sine' : id === 'compact' ? 'square' : 'triangle'
        osc.frequency.value = f * pitch * (harmonic === 1 ? 1 : extra ? 3.012 : 2.003) * (extra ? 1.24 : 1)
        amp.gain.setValueAtTime(0, start)
        amp.gain.linearRampToValueAtTime(
          signal * (short ? 0.096 : 0.238) * (harmonic === 1 ? 1 : 0.188),
          start + 0.005,
        )
        amp.gain.exponentialRampToValueAtTime(0.00001, start + length)
        osc.connect(amp).connect(speaker)
        osc.start(start)
        osc.stop(start + length + 0.01)
      }
    })
  }
  return { play, unlock, levels }
})()
