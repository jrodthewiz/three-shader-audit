// Compare the exact linked vertex + fragment source, without printing shader code.
export function audit(renderer) {
  const gl = renderer.getContext(),
    programs = renderer.info.programs
  if (!Array.isArray(programs))
    throw new Error('Expected a Three.js WebGLRenderer')
  const groups = new Map(),
    unreadable = []
  for (const { program, id } of programs) {
    if (!program || !gl.isProgram(program)) {
      unreadable.push(id)
      continue
    }
    const shaders = gl.getAttachedShaders(program) || []
    const stages = shaders
      .map((s) => [
        gl.getShaderParameter(s, gl.SHADER_TYPE),
        gl.getShaderSource(s),
      ])
      .sort(([a], [b]) => a - b)
    if (stages.length !== 2 || stages.some(([, src]) => !src)) {
      unreadable.push(id)
      continue
    }
    const source = JSON.stringify(stages)
    if (!groups.has(source)) groups.set(source, [])
    groups.get(source).push(id)
  }
  return {
    programs: programs.length,
    unique: groups.size,
    duplicates: [...groups.values()].filter((ids) => ids.length > 1),
    unreadable,
  }
}

// Expose a short explanation for common changes between snapshots of one material.
export function watch() {
  const previous = new WeakMap()
  return function inspect(m) {
    const values = {
      type: m.type,
      key: m.customProgramCacheKey(),
      version: m.version,
      side: m.side,
      flat: m.flatShading,
      normalMap: !!m.normalMap,
      map: !!m.map,
      colors: m.vertexColors,
      defines: JSON.stringify(m.defines),
    }
    const prior = previous.get(m)
    previous.set(m, values)
    return prior
      ? Object.keys(values).filter((k) => values[k] !== prior[k])
      : ['new material']
  }
}
