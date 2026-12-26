import { BLUR_FRAG, FIELD_FRAG, POINTS_FRAG, POINTS_VERT, QUAD_VERT } from './shaders'
import { type FormSpec, Kit } from './forms'

type Program = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }
type Target = { x: WebGLTexture; f: WebGLFramebuffer; w: number; h: number }
type Form = { kind: number; a: WebGLBuffer; b: WebGLBuffer }

export type Frame = {
  t: number
  from: string
  to: string
  m: number
  M0: Float32Array
  M1: Float32Array
  open0: number
  open1: number
  P: Float32Array
  size: number
  gain: number
  still: boolean
  sweep: number
  pointer: [number, number, number]
  pitch: number
  /** How much the loose dots of the ring take the colours of the pixel logo, 0 to 1. */
  hue: number
  eclipse: [number, number, number, number]
  light: [number, number, number, number]
  sun: [number, number, number, number]
}

/**
 * One material: dots of light. A halftone field (eclipse, sun, pointer) and one cloud of
 * points that changes form. Raw WebGL2, no library.
 */
export class Engine {
  readonly gl: WebGL2RenderingContext
  readonly N: number
  private specs = new Map<string, FormSpec>()
  private forms = new Map<string, Form>()
  private random: WebGLBuffer
  private points: Program
  private blur: Program
  private field: Program
  private va: WebGLVertexArrayObject
  private ve: WebGLVertexArrayObject
  private fmt: [number, number, number]
  private targets: Target[] = []
  private W = 0
  private H = 0
  private D = 1

  constructor(
    private canvas: HTMLCanvasElement,
    small: boolean,
  ) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })
    if (!gl) throw new Error('WebGL2 is not available')
    this.gl = gl
    const float = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')
    gl.getExtension('OES_texture_float_linear')
    this.fmt = float ? [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT] : [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE]
    this.N = small ? 27000 : 64000

    const { R } = new Kit(this.N, 'random')
    const rnd = new Float32Array(this.N * 4)
    for (let i = 0; i < rnd.length; i++) rnd[i] = R()
    this.random = gl.createBuffer()!
    gl.bindBuffer(gl.ARRAY_BUFFER, this.random)
    gl.bufferData(gl.ARRAY_BUFFER, rnd, gl.STATIC_DRAW)

    this.points = this.program(POINTS_VERT, POINTS_FRAG)
    this.blur = this.program(QUAD_VERT, BLUR_FRAG)
    this.field = this.program(QUAD_VERT, FIELD_FRAG)
    this.va = gl.createVertexArray()!
    this.ve = gl.createVertexArray()!
  }

  get lost() {
    return this.gl.isContextLost()
  }

  /** Forms are described up front and only built when a scene is about to need them. */
  define(id: string, spec: FormSpec) {
    if (this.specs.get(id) === spec) return
    this.specs.set(id, spec)
    this.drop(id)
  }
  has = (id: string) => this.specs.has(id)
  built = (id: string) => this.forms.has(id)

  build(id: string): Form | undefined {
    const known = this.forms.get(id)
    const spec = this.specs.get(id)
    if (known || !spec) return known
    const { gl, N } = this
    const A = new Float32Array(N * 4)
    const B = new Int8Array(N * 4)
    const o = new Float64Array(8)
    const fill = spec.build(new Kit(N, id))
    for (let i = 0; i < N; i++) {
      o.fill(0)
      fill(i, o, i / N)
      A[i * 4] = o[0]
      A[i * 4 + 1] = o[1]
      A[i * 4 + 2] = o[2]
      A[i * 4 + 3] = o[3]
      for (let k = 0; k < 4; k++) B[i * 4 + k] = Math.max(-127, Math.min(127, Math.round(o[4 + k] * 127)))
    }
    const a = gl.createBuffer()!
    const b = gl.createBuffer()!
    gl.bindBuffer(gl.ARRAY_BUFFER, a)
    gl.bufferData(gl.ARRAY_BUFFER, A, gl.STATIC_DRAW)
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.bufferData(gl.ARRAY_BUFFER, B, gl.STATIC_DRAW)
    const form = { kind: spec.kind, a, b }
    this.forms.set(id, form)
    return form
  }

  private drop(id: string) {
    const f = this.forms.get(id)
    if (!f) return
    this.gl.deleteBuffer(f.a)
    this.gl.deleteBuffer(f.b)
    this.forms.delete(id)
  }

  size(w: number, h: number, d: number) {
    if (w === this.W && h === this.H && d === this.D) return
    this.W = w
    this.H = h
    this.D = d
    const { gl } = this
    const a = Math.max(2, Math.round(w * d))
    const b = Math.max(2, Math.round(h * d))
    this.canvas.width = a
    this.canvas.height = b
    for (const q of this.targets) {
      gl.deleteTexture(q.x)
      gl.deleteFramebuffer(q.f)
    }
    const at = (n: number) => this.target(Math.max(2, a >> n), Math.max(2, b >> n))
    this.targets = [at(0), at(1), at(2), at(3), at(3)]
  }

  draw(f: Frame) {
    const A = this.build(f.from)
    const B = this.build(f.to)
    if (!A || !B || !this.targets.length) return
    const { gl, targets: T } = this
    gl.bindVertexArray(this.va)
    ;[A, B].forEach((s, i) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, s.a)
      gl.enableVertexAttribArray(i * 2)
      gl.vertexAttribPointer(i * 2, 4, gl.FLOAT, false, 0, 0)
      gl.bindBuffer(gl.ARRAY_BUFFER, s.b)
      gl.enableVertexAttribArray(i * 2 + 1)
      gl.vertexAttribPointer(i * 2 + 1, 4, gl.BYTE, true, 0, 0)
    })
    gl.bindBuffer(gl.ARRAY_BUFFER, this.random)
    gl.enableVertexAttribArray(4)
    gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 0, 0)

    gl.bindFramebuffer(gl.FRAMEBUFFER, T[0].f)
    gl.viewport(0, 0, T[0].w, T[0].h)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    if (f.gain > 0.004) {
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE)
      gl.useProgram(this.points.p)
      const u = this.points.u
      gl.uniformMatrix4fv(u.M0, false, f.M0)
      gl.uniformMatrix4fv(u.M1, false, f.M1)
      gl.uniformMatrix4fv(u.P, false, f.P)
      gl.uniform1i(u.k0, A.kind)
      gl.uniform1i(u.k1, B.kind)
      gl.uniform1f(u.t, f.t)
      gl.uniform1f(u.m, f.m)
      gl.uniform1f(u.size, f.size)
      gl.uniform1f(u.dpr, this.D)
      gl.uniform1f(u.still, f.still ? 1 : 0)
      gl.uniform1f(u.gain, f.gain)
      gl.uniform1f(u.sw, f.sweep)
      gl.uniform2f(u.ex, f.open0, f.open1)
      gl.uniform4f(u.mo, (f.pointer[0] / this.W) * 2 - 1, 1 - (f.pointer[1] / this.H) * 2, f.pointer[2], this.W / this.H)
      gl.drawArrays(gl.POINTS, 0, this.N)
      gl.disable(gl.BLEND)
    }

    // glow
    gl.bindVertexArray(this.ve)
    gl.useProgram(this.blur.p)
    gl.activeTexture(gl.TEXTURE0)
    gl.uniform1i(this.blur.u.s, 0)
    const x = 1 / T[3].w
    const y = 1 / T[3].h
    this.pass(T[0], T[1], 0, 1 / T[1].w, 1 / T[1].h)
    this.pass(T[1], T[2], 0, 1 / T[2].w, 1 / T[2].h)
    this.pass(T[2], T[3], 0, x, y)
    this.pass(T[3], T[4], 1, x, 0)
    this.pass(T[4], T[3], 1, 0, y)
    this.pass(T[3], T[4], 1, 2.4 * x, 0)
    this.pass(T[4], T[3], 1, 0, 2.4 * y)

    // everything together
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    gl.useProgram(this.field.p)
    const c = this.field.u
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, T[0].x)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, T[3].x)
    gl.uniform1i(c.s, 0)
    gl.uniform1i(c.b, 1)
    gl.uniform2f(c.R, this.W, this.H)
    gl.uniform1f(c.D, this.D)
    gl.uniform1f(c.t, f.t)
    gl.uniform1f(c.pitch, f.pitch)
    gl.uniform1f(c.ht, 0.95)
    gl.uniform4f(c.E, ...f.eclipse)
    gl.uniform4f(c.L, ...f.light)
    gl.uniform4f(c.G, ...f.sun)
    gl.uniform1f(c.hu, f.hue)
    gl.uniform4f(c.mo, ...f.pointer, 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.activeTexture(gl.TEXTURE0)
  }

  private pass(src: Target, dst: Target, mode: number, dx: number, dy: number) {
    const { gl } = this
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f)
    gl.viewport(0, 0, dst.w, dst.h)
    gl.bindTexture(gl.TEXTURE_2D, src.x)
    gl.uniform2f(this.blur.u.px, 1 / dst.w, 1 / dst.h)
    gl.uniform2f(this.blur.u.dir, dx, dy)
    gl.uniform1f(this.blur.u.md, mode)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  private target(w: number, h: number): Target {
    const { gl, fmt } = this
    const x = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, x)
    gl.texImage2D(gl.TEXTURE_2D, 0, fmt[0], w, h, 0, fmt[1], fmt[2], null)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const f = gl.createFramebuffer()!
    gl.bindFramebuffer(gl.FRAMEBUFFER, f)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0)
    return { x, f, w, h }
  }

  private program(vert: string, frag: string): Program {
    const { gl } = this
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
      return s
    }
    const p = gl.createProgram()!
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vert))
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, frag))
    ;['a0', 'n0', 'a1', 'n1', 'rr'].forEach((n, i) => gl.bindAttribLocation(p, i, n))
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) ?? 'program')
    const u: Program['u'] = {}
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number
    for (let i = 0; i < n; i++) {
      const a = gl.getActiveUniform(p, i)!
      u[a.name] = gl.getUniformLocation(p, a.name)
    }
    return { p, u }
  }
}
