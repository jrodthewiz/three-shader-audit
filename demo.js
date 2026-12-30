import * as T from 'three'
import * as ui from './studio.js'
import { audit, watch } from './index.js'
ui.view([1.1, 2.5, 10.45], [0, 0, 0])
ui.keyLight()
const inspect = watch(),
  rows = [],
  panel = new T.Group()
ui.scene.add(panel)
const finish = new T.DataTexture(
  new Uint8Array([
    195, 128, 236, 255, 128, 195, 236, 255, 65, 128, 236, 255, 128, 65, 236,
    255,
  ]),
  2,
  2,
)
finish.wrapS = finish.wrapT = T.RepeatWrapping
finish.repeat.set(9, 7)
finish.needsUpdate = true
const colors = [0xda622b, 0xacbfcb, 0x35516a, 0x9ba896, 0xffd995, 0xa95543]
const forms = [
  new T.SphereGeometry(0.8, 64, 48),
  new T.TorusKnotGeometry(0.53, 0.19, 132, 24),
  new T.IcosahedronGeometry(0.84, 1),
]
let split = true,
  detail = false,
  facets = false,
  change = 'Initial draw'
for (let i = 0; i < 6; i++) {
  const m = new T.MeshStandardMaterial({
    color: colors[i],
    roughness: 0.21 + 0.23 * (i % 3),
    metalness: 0.2,
  })
  const ball = ui.mesh(
    forms[0],
    m,
    [((i % 3) - 1) * 2, i < 3 ? 1.06 : -1.06, 0],
    panel,
  )
  m.customProgramCacheKey = () => (split ? 'sample-' + i : 'shared')
  inspect(m)
  rows.push(ball)
}
function apply() {
  const changes = new Set()
  for (const [i, ball] of rows.entries()) {
    const m = ball.material
    // Release earlier variants so the readout describes this draw only.
    m.dispose()
    m.normalMap = i === 4 && detail ? finish : null
    m.flatShading = facets && i === 2
    m.needsUpdate = true
    for (const v of inspect(m)) if (v !== 'version') changes.add(v)
  }
  change = [...changes].join(', ') || 'Geometry'
}
ui.control('Split cache keys', split, null, (v) => {
  split = v
  apply()
})
ui.control('Normal map on 5', detail, null, (v) => {
  detail = v
  apply()
})
ui.control('Flat shading on 3', facets, null, (v) => {
  facets = v
  apply()
})
ui.control('Geometry', 'Sphere', ['Sphere', 'Knot', 'Polyhedron'], (v) => {
  for (const b of rows)
    b.geometry = forms[['Sphere', 'Knot', 'Polyhedron'].indexOf(v)]
  change = 'Geometry'
})
const result = document.createElement('p')
result.style.fontSize = '14px'
document.getElementById('controls').append(result)
ui.play(undefined, () => {
  const report = audit(ui.renderer)
  const count = report.duplicates.reduce((n, g) => n + g.length - 1, 0)
  result.textContent = count
    ? 'Same source on programs ' +
      report.duplicates
        .map((ids) => ids.map((id) => '#' + id).join(', '))
        .join(' / ')
    : report.unreadable.length
      ? 'Some shader sources are unavailable.'
      : 'Each linked program has distinct source.'
  ui.stats('WebGL 2   /   6 materials', {
    'Linked programs': report.programs,
    'Unique sources': report.unique,
    'Extra matches': count,
    'Last change': change,
  })
})
