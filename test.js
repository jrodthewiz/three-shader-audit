import test from 'node:test'
import assert from 'node:assert/strict'
import { audit, watch } from './index.js'
import { MeshStandardMaterial, Texture } from 'three'
test('ignore attachment order, count genuine changes and missing sources', () => {
  const gl = {
    isProgram: () => true,
    getAttachedShaders: (p) => p,
    getShaderParameter: (s) => s[0],
    getShaderSource: (s) => s[1],
  }
  const a = [
      [1, 'v'],
      [2, 'f'],
    ],
    programs = [
      a,
      [...a].reverse(),
      [
        [1, 'v'],
        [2, 'b'],
      ],
      [],
    ].map((program, id) => ({ program, id }))
  assert.deepEqual(audit({ info: { programs }, getContext: () => gl }), {
    programs: 4,
    unique: 2,
    duplicates: [[0, 1]],
    unreadable: [3],
  })
})
test('track feature changes, ignore color uniforms', () => {
  const f = watch(),
    m = new MeshStandardMaterial()
  assert.deepEqual(f(m), ['new material'])
  m.color.set(0xff0000)
  assert.deepEqual(f(m), [])
  m.normalMap = new Texture()
  assert.deepEqual(f(m), ['normalMap'])
})
