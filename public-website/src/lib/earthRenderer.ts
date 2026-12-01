// Orthographic Earth projection rendered at device-pixel resolution on the GPU.
// A second texture holds a country-id mask (red channel = id * 16) so served countries
// can be tinted, hovered and selected directly on the surface.
export const MASK_STEP = 16

export function createEarthRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false })
  if (!gl) return null
  const shader = (type: number, source: string) => {
    const result = gl.createShader(type)!
    gl.shaderSource(result, source)
    gl.compileShader(result)
    if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) {
      gl.deleteShader(result)
      throw new Error('Earth shader could not compile')
    }
    return result
  }
  const vertex = shader(gl.VERTEX_SHADER, `
    attribute vec2 position;
    varying vec2 point;
    void main() { point = position; gl_Position = vec4(position, 0.0, 1.0); }
  `)
  const fragment = shader(gl.FRAGMENT_SHADER, `
    precision highp float;
    varying vec2 point;
    uniform sampler2D earth;
    uniform sampler2D mask;
    uniform vec2 rotation;
    uniform float ready;
    uniform float resolution;
    uniform float hoverId;
    uniform float activeId;
    uniform vec3 servedTint;
    uniform vec3 activeTint;
    float idAt(vec2 uv) { return floor(texture2D(mask, uv).r * 255.0 / ${MASK_STEP}.0 + 0.5); }
    void main() {
      vec2 p = point / 0.98056;
      float r2 = dot(p, p);
      if (r2 > 1.0) { gl_FragColor = vec4(0.0); return; }
      float z = sqrt(max(0.0, 1.0 - r2));
      float a = rotation.x, b = rotation.y;
      float worldY = cos(b) * p.y + sin(b) * z;
      float forward = -sin(b) * p.y + cos(b) * z;
      float worldX = cos(a) * p.x + sin(a) * forward;
      float worldZ = -sin(a) * p.x + cos(a) * forward;
      vec2 uv = vec2(atan(worldX, worldZ) / 6.28318530718 + 0.5,
                     asin(clamp(worldY, -1.0, 1.0)) / 3.14159265359 + 0.5);
      vec3 tex = texture2D(earth, uv).rgb;

      // Blue Marble oceans are very dark; lift them to a natural deep blue.
      float lum = dot(tex, vec3(0.299, 0.587, 0.114));
      float water = clamp((tex.b - tex.r) * 6.0, 0.0, 1.0) * (1.0 - smoothstep(0.16, 0.3, lum));
      vec3 ocean = vec3(0.17, 0.45, 0.72) + tex * 1.2;
      vec3 color = mix(pow(tex, vec3(0.82)) * 1.08, ocean, water);
      color = mix(vec3(0.2, 0.48, 0.74), color, ready);

      // Served countries: gentle tint, stronger on hover, clear highlight when selected.
      float id = idAt(uv);
      vec2 px = vec2(1.5 / 2048.0, 1.5 / 1024.0);
      float edge = id > 0.0 && (idAt(uv + vec2(px.x, 0.0)) != id || idAt(uv - vec2(px.x, 0.0)) != id ||
                                idAt(uv + vec2(0.0, px.y)) != id || idAt(uv - vec2(0.0, px.y)) != id) ? 1.0 : 0.0;
      if (id > 0.0) {
        float isActive = id == activeId ? 1.0 : 0.0;
        float isHover = id == hoverId ? 1.0 : 0.0;
        vec3 tint = mix(servedTint, activeTint, isActive);
        float amount = 0.3 + 0.22 * isHover + 0.32 * isActive;
        color = mix(color, tint, amount);
        color = mix(color, vec3(1.0, 0.97, 0.88), edge * (0.55 + 0.45 * max(isActive, isHover)));
      }

      vec3 normal = vec3(p, z);
      vec3 sun = normalize(vec3(-0.45, 0.35, 0.82));
      float diffuse = max(0.0, dot(normal, sun));
      float light = 0.62 + 0.5 * diffuse;
      vec3 halfway = normalize(sun + vec3(0.0, 0.0, 1.0));
      float glint = pow(max(0.0, dot(normal, halfway)), 60.0) * 0.32 * water;
      float rim = pow(1.0 - z, 2.6);
      color = color * light + vec3(glint) + vec3(0.32, 0.6, 0.95) * rim * 0.45;
      float alpha = smoothstep(0.0, 3.0 / resolution, 1.0 - sqrt(r2));
      gl_FragColor = vec4(color, alpha);
    }
  `)
  const program = gl.createProgram()!
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Earth shader could not link')
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'position')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  const makeTexture = (unit: number, filter: number, pixel: number[]) => {
    const texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(pixel))
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return texture
  }
  const earthTexture = makeTexture(0, gl.LINEAR, [50, 120, 185, 255])
  const maskTexture = makeTexture(1, gl.NEAREST, [0, 0, 0, 255])
  gl.uniform1i(gl.getUniformLocation(program, 'earth'), 0)
  gl.uniform1i(gl.getUniformLocation(program, 'mask'), 1)

  const rotation = gl.getUniformLocation(program, 'rotation')
  const ready = gl.getUniformLocation(program, 'ready')
  const resolution = gl.getUniformLocation(program, 'resolution')
  const hoverId = gl.getUniformLocation(program, 'hoverId')
  const activeId = gl.getUniformLocation(program, 'activeId')
  const servedTint = gl.getUniformLocation(program, 'servedTint')
  const activeTint = gl.getUniformLocation(program, 'activeTint')
  gl.uniform1f(hoverId, -1)
  gl.uniform1f(activeId, -1)
  gl.uniform3f(servedTint, 1.0, 0.8, 0.3)
  gl.uniform3f(activeTint, 1.0, 0.55, 0.12)

  let lastView = { lat: 12, lng: 42 }
  const draw = (view = lastView) => {
    lastView = view
    const size = Math.min(1536, Math.max(720, Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 3))))
    if (canvas.width !== size) canvas.width = canvas.height = size
    gl.viewport(0, 0, size, size)
    gl.uniform1f(resolution, size)
    gl.uniform2f(rotation, view.lng * Math.PI / 180, view.lat * Math.PI / 180)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
  const upload = (unit: number, texture: WebGLTexture | null, source: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
  }
  const observer = new ResizeObserver(() => draw())
  observer.observe(canvas)
  return {
    draw,
    setImage(image: HTMLImageElement) {
      upload(0, earthTexture, image)
      gl.uniform1f(ready, 1)
      draw()
    },
    setMask(mask: ImageData) {
      upload(1, maskTexture, mask)
      draw()
    },
    /** Admin map colours: served-country tint and selected-country tint, as #RRGGBB. */
    setTints(served: string, active: string) {
      const rgb = (hex: string) => {
        const n = parseInt(hex.replace('#', '').slice(0, 6), 16)
        return Number.isNaN(n) ? null : [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]
      }
      const a = rgb(served), b = rgb(active)
      if (a) gl.uniform3f(servedTint, a[0], a[1], a[2])
      if (b) gl.uniform3f(activeTint, b[0], b[1], b[2])
      draw()
    },
    setHighlight(hover: number, active: number) {
      gl.uniform1f(hoverId, hover)
      gl.uniform1f(activeId, active)
      draw()
    },
    destroy() {
      observer.disconnect()
      gl.deleteTexture(earthTexture)
      gl.deleteTexture(maskTexture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
    },
  }
}
