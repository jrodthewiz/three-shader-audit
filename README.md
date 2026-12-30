# Shader Audit

Six different paint colors can share a single shader. This inspector groups linked WebGL programs by their exact vertex and fragment source, then shows the ones worth reviewing.

[**Open the interactive playground ↗**](https://jrodthewiz.github.io/three-shader-audit/)

[![Six warm and cool material swatches with a live count of linked shader programs](preview.png)](https://jrodthewiz.github.io/three-shader-audit/)

## Try it

1. Turn off **Split cache keys**. Six colors can share one program.
2. Enable the normal map on swatch 5. Look for a genuine difference in shader source.
3. Turn the split back on and compare the program IDs that still match. Swatches are numbered left to right, top to bottom.

## Use it in a scene

Copy [index.js](index.js) beside the scene. Run the audit after drawing with a Three.js WebGLRenderer. Take material snapshots before and after an edit.

```js
import { audit, watch } from './index.js'

const inspect = watch()
inspect(material)
material.flatShading = true
material.needsUpdate = true
renderer.render(scene, camera)
console.log(inspect(material), audit(renderer))
```

This uses `renderer.info.programs` as exposed by Three.js 0.180.0. `unreadable` lists missing sources. `watch()` compares selected material attributes only. Equal sources are a lead for investigation. Check uniforms, bindings and render state before sharing programs. Use snapshots for debugging and keep them outside the animation loop.

## Run locally

From the repo root, use Node 22 or newer for the tests. The browser example uses WebGL 2 and imports Three.js 0.180.0 from jsDelivr. It needs an internet connection and no account.

```sh
npm install
npm test
python -m http.server 8000 --bind 127.0.0.1
```

Open `localhost:8000` in your browser. Drag to orbit, scroll to zoom and use **Reset** to start over. [demo.js](demo.js) connects the controls to the scene. [test.js](test.js) contains the checks.
