'use strict'
const Phone = (() => {
  const stage = document.querySelector('#stage'),
    fallback = document.querySelector('#cover'),
    canvas = document.querySelector('#scene'),
    shadow = document.querySelector('#shadow'),
    work = document.querySelector('#work'),
    preview = document.querySelector('#preview')
  let renderer,
    scene,
    cam,
    rig,
    pivot,
    model,
    display,
    navCenter,
    slideStop = 0,
    cover,
    settings = {},
    api,
    info,
    ready = false,
    flat = false,
    view = 'closed',
    turn = 0,
    tip = 0,
    tilt = 0,
    current = 0,
    focus = 0,
    frame = 0,
    viewportWidth,
    viewportHeight,
    shadowPose,
    anim,
    drag,
    code,
    testing = false,
    // One power-on per page launch, independent of model reloads and saved data.
    firstOpen = true,
    serial = 0
  const ease = (t) => t * t * (3 - 2 * t),
    clamp = (t) => Math.max(0, Math.min(t, 1))
  const sound = (name) => api.sound?.(name, false, code)
  const frontFacing = () => ['onyx', 'prestige', 'titanium', 'revolve'].includes(code)
  const reduced = () => settings.reduce || matchMedia('(prefers-reduced-motion: reduce)').matches
  function state(v) {
    view = v
    stage.dataset.view = v
  }
  function queue() {
    if (!frame && view !== 'focus')
      frame = requestAnimationFrame((t) => {
        frame = 0
        draw(t)
      })
  }
  function setup() {
    if (renderer) return
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
    renderer.setClearColor(0, 0)
    scene = new THREE.Scene()
    scene.environment = Art.environment()
    cam = new THREE.PerspectiveCamera(24, 1, 0.3, 150)
    scene.add(new THREE.HemisphereLight(0xf1f7ff, 0xd2d5d8, 0.69))
    for (const [x, y, z, n] of [
      [-6, 9, 6, 1.57],
      [7, -2, 2, 0.71],
      [1, 4, -4, 1.3],
    ]) {
      let l = new THREE.DirectionalLight(0xffffff, n)
      l.position.set(x, y, z)
      scene.add(l)
    }
    rig = new THREE.Group()
    scene.add(rig)
  }
  function label(o, c, w, h, depth, flip = false) {
    const m = new THREE.MeshBasicMaterial({ map: c ? Art.texture(c) : null, transparent: true, depthWrite: false })
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m)
    plane.position.z = depth
    if (flip) plane.rotation.x = Math.PI
    o.add(plane)
    return plane
  }
  function replace(o, c) {
    if (!o) return
    let m = o.material
    // Dynamic LCDs keep the same sampler and dimensions between clock updates.
    if (m.map && m.map.image.width === c.width && m.map.image.height === c.height) {
      m.map.image = c
      m.map.needsUpdate = true
    } else {
      m.map?.dispose()
      m.map = Art.texture(c)
      m.needsUpdate = true
    }
  }
  function interior() {
    return Art.canvas(480, 716, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h)
      const style = Catalog.interfaceFor(code, settings)
      const [deep, mid, accent] = Catalog.palette(style, settings)
      g.addColorStop(0, mid)
      g.addColorStop(1, deep)
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      Art.words(c, 'MERCER     ·     ' + info.time, 240, 52, 30, accent, 'Arial', 3)
      const pale = style === 'compact' && Catalog.active('Обои', settings) === 'plain'
      if (pale) {
        c.fillStyle = '#c8dbb8'
        c.fillRect(0, 84, w, 536)
      }
      const titles = [
        'Задачи',
        'Привычки',
        'Календарь',
        'Заметки',
        'Статистика',
        'Дневник',
        'Банк',
        'Карьера',
        'Настройки',
      ]
      titles.forEach((v, i) => {
        let x = 82 + (i % 3) * 158,
          y = 155 + Math.floor(i / 3) * 176
        if (i === (api.selected?.() || 0)) {
          c.fillStyle = pale ? deep : accent + '48'
          c.fillRect(x - 73, y - 61, 146, 148)
        }
        if (api.icons?.[i]?.naturalWidth) c.drawImage(api.icons[i], x - 44, y - 43, 88, 88)
        else Art.words(c, String(i + 1), x, y, 65)
        Art.words(c, v, x, y + 64, 24, pale && i !== (api.selected?.() || 0) ? '#122f28' : 'white')
      })
      Art.words(c, testing ? 'ПРОСМОТР' : 'Нажмите для работы', 240, 662, 26)
    })
  }
  function paint() {
    info = api.status()
    let c = Art.cover(info, Catalog.palette(code, settings)[2], code === 'metro')
    fallback.querySelector('small').textContent = phoneNames[code].toUpperCase()
    document.querySelector('#standby').replaceChildren(c)
    replace(cover, c)
    if (cover) cover.material.map.flipY = false
    // A fold uses the live menu inside. Only a Boutique preview needs a painted menu.
    if (display && anim?.type !== 'open') {
      if (frontFacing() && view === 'closed') replace(display, frontLCD(code, settings, info, c))
      else if (testing && view === 'open') replace(display, interior())
    }
    if (view !== 'focus') queue()
  }
  let backlight = [], brushedMetal
  // Only request frames while the key legends are actually changing.
  let keyTimer, keyFade, keyLevel = 1
  function stopKeys() {
    clearTimeout(keyTimer)
    keyFade = null
  }
  function wakeKeys() {
    if (view !== 'open' || flat || !ready) return
    stopKeys()
    if (keyLevel < 1) {
      keyFade = { start: performance.now(), from: keyLevel, to: 1, duration: 170 }
      queue()
    }
    keyTimer = setTimeout(() => {
      if (view !== 'open' || flat || !ready) return
      keyFade = { start: performance.now(), from: keyLevel, to: 0.62, duration: 950 }
      queue()
    }, 4500)
  }
  function lightKeys(t) {
    if (keyFade) {
      const f = reduced() ? 1 : clamp((t - keyFade.start) / keyFade.duration)
      keyLevel = keyFade.from + (keyFade.to - keyFade.from) * ease(f)
      if (f < 1) queue()
      else keyFade = null
    }
    const intensity = 0.42 + (keyLevel - 0.42) * ease(clamp((current - 0.48) / 0.48))
    if (backlight[0]?.material.opacity !== intensity)
      for (const key of backlight) key.material.opacity = intensity
  }
  // Bake rigid trim once, in its own parent's space. Keep controls, rails and LCDs separate.
  function batchTrim() {
    const trim = /^(Anchor|Barrel|Bezel|Mesh|Notch|Perforation|Mic|Catchlight|CoverSeal|Flash|Grille|Port|Lug|Switch|Aerial|Axle|Buzzer|Ridge|Cam|Groove|Rail|RailStop|Cap|Flute|Fly|Grill|Lens|Ribbon|Sleeve|Link|GoldFillet|Receiver|Inlay|Dial|Fin|Outlet|Slot|Rib)(?:[._]?\d+)?$/
    const batches = new Map()
    model.traverse(o => {
      if (!o.isMesh || !o.visible || o.children.length || !trim.test(o.name) || o.material.transparent) return
      const g = o.geometry
      if (!g.index || !g.attributes.uv || !g.attributes.normal) return
      const key = o.parent.id + '/' + o.material.id
      if (!batches.has(key)) batches.set(key, [])
      batches.get(key).push(o)
    })
    for (const parts of batches.values()) {
      if (parts.length < 2) continue
      const vertices = parts.reduce((n, o) => n + o.geometry.attributes.position.count, 0)
      const count = parts.reduce((n, o) => n + o.geometry.index.count, 0)
      const merged = new THREE.BufferGeometry()
      const index = vertices < 65536 ? new Uint16Array(count) : new Uint32Array(count)
      for (const [name, n] of [['position', 3], ['normal', 3], ['uv', 2]])
        merged.setAttribute(name, new THREE.BufferAttribute(new Float32Array(vertices * n), n))
      const { parent, material } = parts[0]
      let v = 0, offset = 0
      for (const o of parts) {
        o.updateMatrix()
        const g = o.geometry.clone().applyMatrix4(o.matrix)
        for (const [name, a] of Object.entries(merged.attributes))
          a.array.set(g.attributes[name].array, v * a.itemSize)
        for (const i of g.index.array) index[offset++] = v + i
        v += g.attributes.position.count
        parent.remove(o)
      }
      merged.setIndex(new THREE.BufferAttribute(index, 1))
      parent.add(new THREE.Mesh(merged, material))
    }
    // GLB parts are rigid. Only the hinge, chassis root, key caps and overlays move.
    model.traverse(o => {
      if (!o.isMesh || o.name.startsWith('Key_')) return
      o.updateMatrix()
      o.matrixAutoUpdate = false
    })
  }
  function prepare() {
    backlight = []
    pivot = model.getObjectByName('HingePivot')
    navCenter = model.getObjectByName('Nav5')
    // Each GLB carries its open stop. Older cached chassis use the original zero stop.
    slideStop = code === 'onyx' || code === 'titanium' ? pivot.position.y : 0
    // All models share this 768 × 1536 texture for the lifetime of the renderer.
    brushedMetal ??= Art.grain()
    const hide =
      code === 'prestige'
        ? Art.texture(
            Art.canvas(384, 768, (c, w, h) => {
              c.fillStyle = '#aaaaaa'
              c.fillRect(0, 0, w, h)
              for (let i = 0; i < 54000; i++) {
                c.fillStyle = Math.random() < 0.5 ? '#eeeeee' : '#444444'
                c.fillRect(Math.random() * w, Math.random() * h, 2, 2)
              }
            }),
          )
        : null
    const glow = settings.light
      ? '#a3ffef'
      : settings.amber
        ? '#ffbf55'
        : settings.polar
          ? '#76c7ff'
          : Catalog.palette(code, settings)[2]
    const finish = settings.gold ? '#ffd58a' : settings.blueSteel ? '#678cb6' : settings.copper ? '#ffbf9e' : ''
    model.traverse((o) => {
      if (!o.isMesh) return
      const m = o.material
      if (m.name === 'Leather') {
        m.map = hide
        m.bumpMap = hide
        m.bumpScale = 0.013
      }
      if (m.name === 'Satin') {
        m.map = brushedMetal
        m.color.set(
          finish ||
            {
              onyx: '#45464b',
              prestige: '#514e49',
              titanium: '#abbfc1',
              revolve: '#605e5b',
              compact: '#f6ebd5',
            }[code] ||
            '#ffffff',
        )
        m.metalness = 0.68
        m.roughness = code === 'platinum' ? 0.195 : 0.325
      }
      if (m.name === 'Chrome' && (finish || code === 'prestige')) m.color.set(finish || '#ebcc8e')
      if (finish && ['Gunmetal', 'Pearl', 'Amber', 'Leather', 'Ocean', 'Emerald', 'Sapphire', 'Denim'].includes(m.name))
        m.color.set(finish).multiplyScalar(m.name === 'Leather' ? 0.24 : 0.44)
    })
    const find = (name) => model.getObjectByName(name)
    if (find('Signature')) {
      find('Signature').visible = false
      const badge = label(pivot, Art.canvas(800, 400, Art.badge), 3.81, 1.855, 1.089)
      badge.position.y = -7.673
    }
    cover = find('CoverLCD')
    if (cover) {
      cover.material = new THREE.MeshBasicMaterial()
      cover.renderOrder = -1
    }
    if (code === 'metro') {
      label(
        find('ModelBadge'),
        Art.canvas(680, 240, (c) => {
          Art.words(c, 'MERCER', 340, 68, 96, '#122f50', 'Arial', 7)
          Art.words(c, 'METRO  F1', 340, 182, 42, '#224067', 'Arial', 7)
        }),
        3.32, 1.17, 0.022,
      )
    }
    if (code === 'compact') {
      label(
        find('ModelBadge'),
        Art.canvas(680, 230, (c) => {
          Art.words(c, 'MERCER', 340, 76, 79, '#142a23', 'Georgia', 14)
          Art.words(c, 'COMPACT  C1', 340, 174, 31, '#203634', 'Arial', 6)
        }),
        3.32,
        1.125,
        0.022,
      )
    }
    if (code === 'platinum') {
      const p = label(
        pivot,
        Art.canvas(790, 270, (c) => {
          Art.words(c, 'MERCER', 395, 85, 101, '#f6fcff', 'Georgia', 22)
          Art.words(c, 'PLATINUM  X', 395, 208, 39, '#dfefff', 'Arial', 10)
        }),
        3.32,
        1.2,
        0.78,
      )
      p.position.y = -6.998
    }
    const screen = find('Screen')
    // Write the opaque LCD depth first, before shading the shell behind it.
    screen.renderOrder = -1
    display = label(screen, null, 4.31, 6.46, -0.032, true)
    label(
      find('InteriorMark'),
      Art.canvas(600, 135, (c) => {
        if (code !== 'revolve') return Art.words(c, 'MERCER', 300, 70, 77, '#e1e4ea', 'Georgia', 18)
        for (let i = -4; i <= 4; i++) {
          c.beginPath()
          c.arc(300 + i * 45, 67.5, 10 - i * i * 0.27, 0, Math.PI * 2)
          c.fillStyle = i === 0 ? '#ffb877' : '#aaa29a'
          c.fill()
        }
      }),
      2.4,
      0.51,
      -0.019,
      true,
    )
    const sn = find('Serial')
    if (sn)
      label(
        sn,
        Art.canvas(640, 210, (c) => {
          Art.words(c, 'MERCER', 320, 78, 60, '#c7cacd', 'Georgia', 12)
          Art.words(c, code.toUpperCase() + ' / 2005', 320, 159, 28, '#c7cacd', 'Arial', 6)
        }),
        3,
        1.04,
        -0.013,
        true,
      )
    for (const k of [...'1234567890*#', 'menu', 'call', 'back', 'end']) {
      const o = find('Key_' + k)
      if (o)
        backlight.push(
          label(
            o,
            Art.canvas(300, 180, (c) => Art.printKey(c, k, glow)),
            k.length > 1 ? 0.91 : 1.14,
            0.86,
            0.112,
          ),
        )
    }
    const ok = find('Nav5')
    backlight.push(label(
      ok,
      Art.canvas(270, 180, (c) => Art.words(c, 'OK', 135, 96, 97, glow, 'Arial', 4)),
      0.74,
      0.48,
      0.054,
    ))
    batchTrim()
    if (frontFacing()) pivot.rotation.set(-Math.PI, 0, 0, 'ZXY')

    paint()
  }
  function clear() {
    if (!model) return
    rig.remove(model)
    const materials = new Set()
    model.traverse((o) => {
      o.geometry?.dispose()
      if (o.material) materials.add(o.material)
    })
    for (const m of materials) {
      if (m.map !== brushedMetal) m.map?.dispose()
      m.dispose()
    }
    model = display = cover = null
  }
  // Keep only the current chassis and the last preview in memory.
  const recent = new Map(), pendingReads = new Map()
  let localQueue = Promise.resolve()
  async function read(id) {
    if (recent.has(id)) {
      const src = recent.get(id)
      recent.delete(id)
      recent.set(id, src)
      return src
    }
    // Local script payloads use one callback. Serialize those loads even during rapid previews.
    if (!pendingReads.has(id)) {
      const request = location.protocol === 'file:' ? localQueue.then(() => readBuffer(id)) : readBuffer(id)
      if (location.protocol === 'file:') localQueue = request.then(() => {}, () => {})
      pendingReads.set(id, request.finally(() => pendingReads.delete(id)))
    }
    const src = await pendingReads.get(id)
    if (new DataView(src).getUint32(0, true) !== 0x46546c67) throw Error('GLB')
    recent.set(id, src)
    if (recent.size > 2) recent.delete(recent.keys().next().value)
    return src
  }
  async function readBuffer(id) {
    const path = './models/' + id
    if (location.protocol !== 'file:') {
      const response = await fetch(path + '.glb')
      if (!response.ok) throw Error('GLB ' + response.status)
      return response.arrayBuffer()
    }
    let raw = await new Promise((resolve, reject) => {
      Phone.local = resolve
      let script = document.createElement('script')
      script.src = path + '.local.js'
      script.onerror = reject
      script.onload = () => script.remove()
      document.head.append(script)
    })
    return new Response(
      new Blob([Uint8Array.from(atob(raw), (v) => v.charCodeAt(0))])
        .stream()
        .pipeThrough(new DecompressionStream('gzip')),
    ).arrayBuffer()
  }
  function resize() {
    if (!renderer || flat) return
    finishWarmup()
    if (panel) releasePanel()
    viewportWidth = innerWidth
    viewportHeight = innerHeight
    shadowPose = null
    cam.aspect = viewportWidth / viewportHeight
    cam.updateProjectionMatrix()
    const cap =
      { high: 2.5, medium: 1.6, low: 1, min: 0.8 }[settings.quality] ||
      Math.min(2, Math.sqrt(2400000 / (innerWidth * innerHeight)))
    const ratio = Math.min(Math.max(1, devicePixelRatio), cap)
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio)
    if (canvas.width !== Math.floor(innerWidth * ratio) || canvas.height !== Math.floor(innerHeight * ratio))
      renderer.setSize(innerWidth, innerHeight, false)
    queue()
  }
  function fallbackMode(err) {
    finishWarmup()
    stopKeys()
    console.warn('MERCER 2D', err)
    if (testing) {
      testing = false
      preview.hidden = true
      api.exit()
      toast('Не удалось загрузить модель. Проверьте доступность WebGL и файла модели.')
      return
    }
    if (panel) {
      releasePanel()
      work.hidden = true
    }
    flat = true
    ready = true
    canvas.hidden = shadow.hidden = true
    fallback.hidden = false
    paint()
  }
  async function load(id, opts, show = true) {
    releasePanel()
    stopKeys()
    keyLevel = 1
    let token = ++serial
    anim = null
    current = focus = turn = tip = tilt = 0
    // A different handset needs its own menu painted before the first zoom.
    if (!testing && id !== code) warmed = false
    settings = opts
    code = id
    Catalog.environment(settings)
    ready = false
    flat = false
    if (show) {
      state('closed')
      work.hidden = true
      stage.hidden = false
    }
    try {
      if (opts.quality === 'flat') throw Error('2D')
      setup()
      const src = await read(id)
      if (serial !== token) return
      const file = await new THREE.GLTFLoader().parseAsync(src, '')
      if (serial !== token) {
        file.scene.traverse((o) => {
          o.geometry?.dispose()
          o.material?.dispose()
        })
        return
      }
      clear()
      model = file.scene
      rig.add(model)
      prepare()
      resize()
      canvas.hidden = shadow.hidden = false
      fallback.hidden = true
      ready = true
      queue()
    } catch (err) {
      if (token === serial) fallbackMode(err)
    }
  }
  // The same camera frames the hardware and the live OS, including safe insets.
  const projection = new THREE.Matrix4(), framing = new THREE.Matrix4()
  let panel, warmed = false, warming = false
  // Paint the menu once behind the opaque closed chassis without blocking input.
  function finishWarmup() {
    if (!warming) return
    warming = false
    work.hidden = true
    work.inert = false
    work.classList.remove('warming')
    work.style.removeProperty('transform')
  }
  function warmMenu() {
    if (warmed || flat || !ready || testing || view !== 'closed' || here().id !== 'home') return
    warmed = warming = true
    work.inert = true
    work.classList.add('warming')
    const scale = 0.28 * Math.min(1, viewportHeight / 640, viewportWidth / 390)
    work.style.transform = 'translate(-50%,-50%) scale(' + scale + ')'
    api.show()
    work.hidden = false
    // Let the compositor finish rasterizing filtered icons before releasing the layers.
    requestAnimationFrame(() => requestAnimationFrame(finishWarmup))
  }
  function releasePanel() {
    finishWarmup()
    if (panel) cam.updateProjectionMatrix()
    panel = null
    work.inert = false
    work.classList.remove('tracking')
    work.style.removeProperty('--rim')
    work.style.removeProperty('transform')
    for (const icon of api.icons) icon.style.removeProperty('scale')
    stage.style.removeProperty('opacity')
  }
  function preparePanel() {
    if (!panel) {
      // Reuse the warmed keypad on first wake too. Boutique samples use spans, never buttons.
      const reuse = here().id === 'home' && document.body.dataset.device === code &&
        work.querySelector('#page.menu .grid button.selected')
      work.hidden = false
      work.inert = true
      work.classList.add('tracking')
      if (!reuse) api.show()
      panel = work.getBoundingClientRect()
    }
  }
  function frameScreen() {
    // Keep the optical move first. Ease the camera frame to the final panel aspect
    // as the keypad leaves the viewport, rather than moving the OS off the glass.
    cam.updateProjectionMatrix()
    if (!focus) return
    cam.updateMatrixWorld()
    display.updateWorldMatrix(true, false)
    const m = projection.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
      .multiply(display.matrixWorld).elements
    const { width, height } = display.geometry.parameters
    const w = viewportWidth / 2, h = viewportHeight / 2
    const sx = panel.width * m[15] / (w * m[0] * width)
    const sy = panel.height * m[15] / (h * m[5] * height)
    const dx = (panel.left + panel.width / 2) / w - 1 - sx * m[12] / m[15]
    const dy = 1 - (panel.top + panel.height / 2) / h - sy * m[13] / m[15]
    const fit = focus ** 3
    framing.makeScale(1 + (sx - 1) * fit, 1 + (sy - 1) * fit, 1)
    framing.setPosition(dx * fit, dy * fit, 0)
    cam.projectionMatrix.premultiply(framing)
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  }
  function trackPanel(rim) {
    // Map local LCD coordinates to CSS pixels around the panel's transform origin.
    // Retaining clip W maps all four corners, including the tilt of a flip phone.
    const m = projection.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
      .multiply(display.matrixWorld).elements
    const lcd = display.geometry.parameters
    const w = viewportWidth / 2, h = viewportHeight / 2
    const dx = w - panel.left - panel.width / 2
    const dy = h - panel.top - panel.height / 2
    const factor = 1 / m[15]
    const u = lcd.width / panel.width * factor, v = -lcd.height / panel.height * factor
    const sx = (w * m[0] + dx * m[3]) * u
    const sy = (dy * m[7] - h * m[5]) * v
    const x = (w * m[12] + dx * m[15]) * factor
    const y = (dy * m[15] - h * m[13]) * factor
    const matrix = [
      sx, (dy * m[3] - h * m[1]) * u, 0, m[3] * u,
      (w * m[4] + dx * m[7]) * v, sy, 0, m[7] * v,
      0, 0, 1, 0, x, y, 0, 1,
    ]
    work.style.transform = 'translate(-50%,-50%) matrix3d(' + matrix.join(',') + ')'
    work.style.setProperty('--rim', String(rim))
    const scale = '1 ' + sx / (sy - y * m[7] * v)
    if (panel.iconScale !== scale) {
      for (const icon of api.icons) icon.style.scale = scale
      panel.iconScale = scale
    }
  }
  function pose(t) {
    const slider = code === 'onyx' || code === 'titanium',
      swivel = code === 'revolve',
      bar = code === 'prestige',
      fold = !slider && !bar && !swivel
    let a = current
    // Start the optical zoom before easing the remaining space into the full display.
    const b = focus * (1 + 0.6 * (1 - focus))
    if (fold) pivot.rotation.x = -(Math.PI - 0.265) * a
    const parked = code === 'titanium' ? -9.14 : -9.653
    const travel = slideStop - parked
    if (slider) {
      // Ease into the catches without oscillating past the physical end stops.
      a += 0.46 * (ease(a) - a)
      pivot.position.y = parked + travel * a
    }
    const swing = swivel ? Math.PI * (1 - a) : 0
    if (swivel) {
      pivot.rotation.z = swing
    }
    const zoom = Math.min((viewportWidth * 0.948) / 4.38, (viewportHeight - 28) / 6.55, 466 / 4.38)
    const tall = bar ? 19.4 : 10.65 + (slider ? travel : 9.1) * a
    const lift = fold ? Math.sin(a * Math.PI) : 0
    const narrow = bar ? 7.21 : 6.22 + 0.8 * a + Math.sin(swing) * 7.8 + 1.85 * lift
    const scale = Math.min(((viewportHeight - (testing ? 85 : 0)) * 0.936) / tall, viewportWidth / narrow)
    const unit = (1 - b) * scale + b * zoom
    const weight = (1 - b) * scale / unit
    let center = bar ? 0 : swivel ? 2.29 * (Math.cos(swing) - 1) : -4.51 * (1 - a)
    if (slider) center = (code === 'onyx' ? -4.8 : -4.568) + travel * a / 2
    model.position.set(
      3.54 * Math.sin(swing) + 0.38 * lift,
      (-center - 0.34 * lift) * weight - (4.93 + slideStop) * (1 - weight),
      0,
    )
    rig.rotation.order = 'YXZ'
    rig.rotation.set(
      (0.117 * (1 - a) - (fold ? 0.135 : 0) * a + tip) * (1 - b) - (fold ? 0.265 : 0) * b,
      (-0.263 * (fold ? (1 - a) ** 2 : 1 - a) + turn + tilt * (1 - a)) * (1 - b),
      (bar ? -0.044 : -0.078) * (1 - a) * (1 - b),
      'YXZ',
    )
    // Account for the camera magnification when centring the LCD. Anchor its top
    // on tall viewports, leaving space for the menu to expand downwards.
    const extra = panel ? Math.max(0, panel.height - display.geometry.parameters.height * zoom) : 0
    rig.position.y = testing ? 34 / unit : b * extra / (2 * unit)
    cam.position.z = viewportHeight / (2 * Math.tan((cam.fov * Math.PI) / 360) * unit) + 0.85 + 0.68 * a
    cam.position.x = cam.position.y = 0
    // The shadow silhouette stays fixed while the camera moves.
    if (a !== shadowPose) {
      shadowPose = a
      shadow.style.width = scale * 5.19 + 'px'
      shadow.style.height = scale * (tall - 0.55 - 4.5 * lift ** 2) + 'px'
      const offset = scale * lift ** 2 * 2.12 - (testing ? 34 : 0)
      shadow.style.transform = 'translate(-45%,calc(-47% + ' + offset + 'px)) rotate(' + 4.3 * (1 - a) + 'deg)'
    }
    shadow.style.opacity = (1 - b) * (0.94 - 0.4 * a) * (1 - 0.92 * Math.sin(swing))
    if (panel) frameScreen()
    // Only crossfade the last sliver of the case into the working bezel.
    const rim = clamp((focus - 0.79) / 0.21) ** 2
    stage.style.opacity = 1 - rim
    if (rim < 1) renderer.render(scene, cam)
    return rim
  }
  function draw(t) {
    if (!ready || view === 'focus') return
    if (anim) {
      // A cold WebGL scene can delay the first frame beyond the entire stroke.
      anim.start ??= t
      const u = anim.length === 1 ? 1 : clamp((t - anim.start) / anim.length)
      const seg = (v, x, y) => ease(clamp((v - x) / (y - x)))
      if (anim.type === 'open') {
        // A bar phone wakes on a key press, without waiting for a hinge stroke.
        const stroke = anim.quickWake ? 0.36 : 0.6
        current = seg(u, 0, anim.auto ? stroke : 1)
        focus = anim.auto ? seg(u, stroke + 0.03, 1) : 0
        const menuAt = anim.auto ? stroke + (anim.intro ? 0.03 : 0) : 0.99
        if (anim.intro && !flat && anim.length > 1 && u < menuAt) {
          const start = code === 'prestige' ? 0.24 : code === 'onyx' || code === 'titanium' ? 0.35 : 0.5
          const progress = u / (anim.auto ? 0.6 : 1)
          if (progress >= start) {
            if (!anim.splash) {
              replace(display, Art.startup(code))
              anim.splash = true
            }
            display.material.color.setScalar(0.2 + 0.8 * seg(progress, start, start + 0.12))
          }
        }
        if (current > 0.94 && !anim.lit) {
          anim.lit = true
          if (code !== 'prestige') sound('lock')
          if (anim.intro && code !== 'prestige') sound('light')
        }
        if (u >= menuAt && !anim.menu) {
          anim.menu = true
          if (anim.splash) {
            display.material.color.setScalar(1)
            if (!frontFacing()) {
              display.material.map.dispose()
              display.material.map = null
              display.material.needsUpdate = true
            }
          }
          if (!flat && testing) replace(display, interior())
          if (anim.splash && anim.length > 1) sound('boot')
        }
      } else if (anim.type === 'close') {
        focus = anim.from * (1 - seg(u, 0, 0.36))
        current = 1 - seg(u, anim.from ? 0.42 : 0, 1)
      } else focus = anim.type === 'zoom' ? ease(u) : 1 - ease(u)
      if (u >= 1) {
        let type = anim.type
        anim = null
        state(focus === 1 ? 'focus' : current === 1 ? 'open' : 'closed')
        if (view === 'focus') {
          stage.hidden = true
          work.hidden = false
          if (!panel) api.show()
          releasePanel()
          return
        }
        if (view === 'closed') {
          releasePanel()
          work.hidden = true
          if (code !== 'prestige') sound(frontFacing() ? 'lock' : 'close')
          paint()
        }
        if (testing) preview.querySelector('[data-act=flip]').textContent = current ? 'Закрыть' : 'Открыть'
        if (view === 'open') wakeKeys()
        if (view === 'open' && !testing && type === 'open' && flat) transition('zoom')
      }
      queue()
    }
    if (!flat && display) {
      const live = !testing && current === 1 && (anim?.type !== 'open' || anim.menu)
      if (!live && panel) {
        releasePanel()
        work.hidden = true
      }
      const standby = frontFacing() && (code !== 'revolve' || current < 0.08)
      if (cover) cover.material.color.setScalar(1 - ease(clamp(current / 0.22)))
      if (frontFacing() && !anim?.splash)
        display.material.color.setScalar(0.7 + 0.3 * ease(clamp(current / 0.8)))
      display.visible = !live && (standby || !!anim?.splash || (testing && current > 0.94))
      lightKeys(t)
      if (live && !panel) preparePanel()
      const rim = pose(t)
      if (live) trackPanel(rim)
      else if (!warmed && view === 'closed' && !testing) requestAnimationFrame(warmMenu)
    }
  }
  function transition(type, skip = false) {
    if (!ready || anim) return
    finishWarmup()
    stopKeys()
    if (view !== 'open') keyLevel = 1
    if (view === 'focus' && !flat) stage.style.opacity = 0
    stage.hidden = false
    if (view !== 'focus' && !panel) work.hidden = true
    if (flat) work.hidden = true
    if (type === 'zoom' && panel && here().id !== 'home') api.show()
    const auto = !testing && (settings.auto || flat)
    if (type === 'close' || type === 'out') {
      focus = view === 'focus' ? 1 : 0
      current = 1
      turn = tip = tilt = 0
      if (!flat && !testing && frontFacing() && type === 'close') {
        info = api.status()
        replace(display, frontLCD(code, settings, info, Art.cover(info, Catalog.palette(code, settings)[2])))
      }
    }
    state(type === 'open' || type === 'zoom' ? 'opening' : 'closing')
    const opening = type === 'open' && !testing
    // Old profiles had intro=true by default. Only an explicit choice enables startup.
    const intro = opening && firstOpen && settings.wakeMode === 'startup'
    const quickWake = opening && code === 'prestige' && !intro
    if (opening) firstOpen = false
    anim = {
      type,
      intro,
      quickWake,
      from: focus,
      auto,
      start: null,
      length: skip || reduced() || flat ? 1
        : quickWake ? (auto ? 1050 : 380)
        : type === 'open' ? (auto ? 1720 : 890)
        : type === 'close' ? 1160 : 580,
    }
    if (type === 'open' || type === 'close')
      sound(
        code === 'onyx' || code === 'titanium'
          ? 'slide'
          : code === 'revolve'
            ? 'spin'
            : code === 'prestige'
              ? 'wake'
              : type === 'close'
                ? 'release'
                : type,
      )
    queue()
  }
  function hardware(key) {
    wakeKeys()
    if (key === 'end' || key === '#') transition('close')
    else if (key === 'volumeUp' || key === 'volumeDown') api.volume(key === 'volumeUp' ? 10 : -10)
    else if (key === 'back' || key === 'wake' || key === 'Lock') transition('close')
    else if (key === 'left' || key === 'right' || key === 'up' || key === 'down') {
      api.select({ left: -1, right: 1, up: -3, down: 3 }[key])
      queue()
    } else {
      api.choose(key)
      transition('zoom')
    }
  }
  function activate(e) {
    if (!ready || anim || view === 'focus') return
    if (testing) {
      transition(current ? 'close' : 'open')
      return
    }
    if (view === 'closed') {
      if (e && !flat && model) {
        const ray = new THREE.Raycaster()
        ray.setFromCamera({ x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2 }, cam)
        let name = ray.intersectObject(model)[0]?.object.name
        if (name === 'volumeUp' || name === 'volumeDown') {
          hardware(name)
          return
        }
      }
      transition('open')
      return
    }
    if (flat || !e || !model) {
      transition('zoom')
      return
    }
    const ray = new THREE.Raycaster()
    ray.setFromCamera({ x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2 }, cam)
    let hit = ray.intersectObject(model)[0]
    if (!hit) return
    let o = hit.object.name ? hit.object : hit.object.parent,
      s = o.name
    if (s.startsWith('Key_')) {
      const z = o.position.z
      o.position.z -= 0.055
      queue()
      // On a bar phone the closing action itself already plays the full key stroke.
      const locks = code === 'prestige' && ['Key_end', 'Key_#', 'Key_back', 'Key_wake', 'Key_Lock'].includes(s)
      if (!locks) sound('press')
      setTimeout(() => {
        o.position.z = z
        queue()
        if (!locks) sound('release')
        hardware(s.slice(4))
      }, 76)
    } else if (s.startsWith('Nav') || s.startsWith('Pip') || s.startsWith('Arrow')) {
      const { x, y } = navCenter.parent.worldToLocal(hit.point).sub(navCenter.position)
      hardware(
        Math.hypot(x, y) < 0.65
          ? 'ok'
          : Math.abs(x) > Math.abs(y)
            ? x > 0
              ? 'right'
              : 'left'
            : y > 0
              ? 'up'
              : 'down',
      )
    } else if (['volumeUp', 'volumeDown', 'wake', 'Lock'].includes(s)) hardware(s)
    else transition('zoom')
  }
  stage.onpointerdown = (e) => {
    wakeKeys()
    drag = { x: e.clientX, y: e.clientY, r: turn, t: tip }
    stage.setPointerCapture(e.pointerId)
    api.unlock?.()
  }
  stage.onpointermove = (e) => {
    if (anim || flat || view === 'focus') return
    if (testing && drag) {
      turn = drag.r + (e.clientX - drag.x) * 0.015
      tip = drag.t + (e.clientY - drag.y) * 0.009
      queue()
    } else if (!testing && !reduced() && view === 'closed' && e.pointerType === 'mouse') {
      tilt = 0.085 * (e.clientX / innerWidth - 0.5)
      tip = 0.067 * (e.clientY / innerHeight - 0.5)
      queue()
    }
  }
  stage.onpointerup = (e) => {
    if (anim?.type === 'open' && anim.start !== null && performance.now() - anim.start > 330) {
      anim.length = 1
      drag = null
      return
    }
    if (drag && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 10) activate(e)
    drag = null
  }
  stage.onpointercancel = () => (drag = null)
  stage.onclick = (e) => {
    if (!e.detail) activate()
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    fallbackMode('context lost')
  })
  canvas.addEventListener('webglcontextrestored', () => load(code, settings, view !== 'focus'))
  window.addEventListener('resize', resize)
  preview.onclick = (e) => {
    let a = e.target.dataset.act
    if (a === 'turn') {
      wakeKeys()
      turn += Math.PI / 2
      queue()
    }
    if (a === 'flip') activate()
    if (a === 'exit') {
      testing = false
      preview.hidden = true
      api.exit()
    }
  }
  function test(id, opts) {
    if (flat && settings.quality === 'flat') return toast('Для осмотра включите 3D в настройках телефона.')
    document.querySelector('#toast').textContent = ''
    testing = true
    preview.hidden = false
    preview.querySelector('[data-act=exit]').textContent = here().id === 'collection' ? 'К вещам' : 'Назад'
    preview.querySelector('[data-act=flip]').textContent = 'Открыть'
    load(id, opts)
  }
  function key(k) {
    if (anim) {
      if (k === 'Enter' || k === 'Escape' || k === ' ') anim.length = 1
      return
    }
    if (testing && k === 'Escape') preview.querySelector('[data-act=exit]').click()
    else if (k === 'Escape' && view === 'open') transition('close')
    else if (view === 'open' && !testing && /^([1-9]|Arrow.+)$/.test(k))
      hardware(k.replace('Arrow', '').toLowerCase())
    else if (k === 'Enter' || k === ' ') activate()
  }
  return {
    init(o) {
      api = o
      return load(o.settings.phone, o.settings)
    },
    test,
    load,
    transition,
    paint,
    key,
    get view() {
      return view
    },
    get ready() {
      return ready
    },
    get testing() {
      return testing
    },
    get flat() {
      return flat
    },
    resume() {
      stopKeys()
      releasePanel()
      state('focus')
      work.hidden = false
      stage.hidden = true
      api.show()
    },
  }
})()
