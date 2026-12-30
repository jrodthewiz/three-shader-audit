import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
const get = (id) => document.getElementById(id)
const canvas = document.querySelector('canvas')
export const scene = new T.Scene()
export const camera = new T.PerspectiveCamera(35, 1, 0.04, 100)
export const renderer = new T.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true,
})
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65))
const orbit = new OrbitControls(camera, canvas)
orbit.enablePan = false
orbit.minDistance = 3
orbit.maxDistance = 22
orbit.maxPolarAngle = Math.PI * 0.49
const start = new T.Vector3(),
  aim = new T.Vector3()
let pending = true
export function draw() {
  pending = true
}
orbit.addEventListener('change', draw)
export function view(eye, focus = [0, 0, 0]) {
  start.fromArray(eye)
  aim.fromArray(focus)
  get('view').onclick = () => {
    camera.position.copy(start)
    orbit.target.copy(aim)
    orbit.update()
    draw()
  }
  get('view').click()
}
new ResizeObserver(() => {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h) return
  renderer.setSize(w, h, false)
  camera.fov = T.MathUtils.radToDeg(
    2 * Math.atan(Math.tan((35 * Math.PI) / 360) * Math.max(1, (1.14 * h) / w)),
  )
  camera.setViewOffset(w, h, 0, -0.052 * h, w, h)
  camera.updateProjectionMatrix()
  draw()
}).observe(canvas.parentNode)
export function play(update = () => false, after = () => {}) {
  let last
  function tick(t) {
    const moving = update(
      last === undefined ? 0 : Math.min(0.1, (t - last) / 1000),
    )
    last = t
    if (moving || pending) {
      pending = false
      renderer.render(scene, camera)
      after()
      canvas.dataset.ready = 'yes'
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
export function keyLight() {
  scene.add(new T.HemisphereLight(0xfff9f2, 0xbbc9ee, 1.56))
  for (const [x, y, z, power, color] of [
    [-4, 6, 4, 2.2, 0xfff5e3],
    [3, 3, -4, 2.7, 0xeaf5ff],
  ]) {
    const light = new T.DirectionalLight(color, power)
    light.position.set(x, y, z)
    scene.add(light)
  }
}
export function mesh(geometry, material, at = [0, 0, 0], parent = scene) {
  const obj = new T.Mesh(geometry, material)
  obj.position.fromArray(at)
  parent.add(obj)
  return obj
}
export function shade(width, depth, at, strength = 0.48) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d'),
    fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  fade.addColorStop(0, '#151220')
  fade.addColorStop(0.42, '#15122093')
  fade.addColorStop(1, '#15122000')
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, 128, 128)
  const o = mesh(
    new T.PlaneGeometry(width, depth),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(c),
      transparent: true,
      opacity: strength,
      depthWrite: false,
    }),
    at,
  )
  o.rotation.x = -Math.PI / 2
  return o
}
export function label(text, cls = 'note') {
  const el = document.createElement(cls === 'handle' ? 'button' : 'span')
  el.className = cls
  el.textContent = text
  get('overlay').append(el)
  return (p) => {
    const q = p.clone().project(camera)
    el.style.left = 50 + 50 * q.x + '%'
    el.style.top = 50 - 50 * q.y + '%'
    return el
  }
}
export function stats(metric, rows) {
  get('metric').textContent = metric
  const list = get('data')
  list.replaceChildren(
    ...Object.entries(rows).map(([k, v]) => {
      const row = document.createElement('div'),
        b = document.createElement('b')
      row.className = 'row'
      b.textContent = v
      row.append(k, b)
      return row
    }),
  )
}
export function control(name, value, setting, change) {
  const label = document.createElement('label'),
    pick = Array.isArray(setting) && typeof setting[0] === 'string'
  const el = document.createElement(pick ? 'select' : 'input'),
    out = document.createElement('output')
  label.append(name)
  if (pick) {
    for (const item of setting) el.add(new Option(item, item))
    el.value = value
  } else if (typeof value === 'boolean') {
    el.type = 'checkbox'
    el.checked = value
  } else {
    el.type = 'range'
    ;[el.min, el.max, el.step] = setting
    el.value = value
    out.value = value
    label.append(out)
  }
  el.setAttribute('aria-label', name)
  el.oninput = () => {
    out.value = el.value
    change(
      pick ? el.value : el.type === 'checkbox' ? el.checked : el.valueAsNumber,
    )
    draw()
  }
  label.append(el)
  get('controls').append(label)
  return el
}
export function action(name, fn) {
  const el = document.createElement('button')
  el.textContent = name
  el.className = 'primary'
  el.onclick = () => {
    fn(el)
    draw()
  }
  get('controls').append(el)
  return el
}
get('reset').onclick = () => location.reload()
