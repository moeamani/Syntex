import { type MarkName, MARKS, STROKE } from '@/content/marks'
import { pace } from './draw'

type Pt = [number, number]
/** One piece of a logo as an outline, the side of it that faces its trail, and the way it came. */
export type Part = { solid: Pt[]; chain: Pt[]; dir: Pt; color: [number, number, number] }
export type Slab = { part: Part; x: number; y: number; s: number; head: number; tail: number }

const D = Math.SQRT1_2
const UP: Pt = [0, -1]
const DOWN: Pt = [0, 1]
const LEFT: Pt = [-1, 0]
const RIGHT: Pt = [1, 0]
/** Where every piece slides in from, in the order the pieces have in MARKS. */
const FROM: Partial<Record<MarkName, Pt[]>> = {
  hq: [DOWN, UP],
  design: [[D, -D], [-D, D]],
  frontend: [RIGHT, LEFT],
  backend: [RIGHT, LEFT],
  seo: [LEFT, RIGHT],
  marketing: [UP, DOWN],
  data: [RIGHT, LEFT, LEFT, RIGHT],
  security: [DOWN, UP],
  ideas: [UP, DOWN],
  pm: [LEFT, RIGHT, LEFT],
}

/** Reads the few path commands the exported logos use. */
function points(d: string) {
  const out: Pt[] = []
  let x = 0
  let y = 0
  for (const [, c, rest] of d.matchAll(/([MLHVhvz])([^MLHVhvz]*)/gi)) {
    const n = (rest.match(/-?[\d.]+/g) ?? []).map(Number)
    if (c === 'z' || c === 'Z') continue
    if (c === 'M' || c === 'L') [x, y] = n
    else if (c === 'H') x = n[0]
    else if (c === 'V') y = n[0]
    else if (c === 'h') x += n[0]
    else if (c === 'v') y += n[0]
    out.push([x, y])
  }
  return out
}

/** The outline of a stroke with square corners. */
function outline(p: Pt[], half: number) {
  const side = (k: number) =>
    p.map((q, i): Pt => {
      const n = (a: Pt, b: Pt): Pt => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1])
        return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
      }
      const a = i ? n(p[i - 1], q) : n(q, p[1])
      const b = i < p.length - 1 ? n(q, p[i + 1]) : a
      const m: Pt = [a[0] + b[0], a[1] + b[1]]
      const f = (2 * half * k) / (m[0] * m[0] + m[1] * m[1])
      return [q[0] + m[0] * f, q[1] + m[1] * f]
    })
  return [...side(1), ...side(-1).reverse()]
}

const known = new Map<MarkName, Part[]>()
export function partsOf(name: MarkName): Part[] {
  const old = known.get(name)
  if (old) return old
  const made = MARKS[name].map((shape, i): Part => {
    const raw = points(shape.d)
    const solid = (shape.fill ? raw : outline(raw, STROKE / 2)).map(([x, y]): Pt => [x - 500, y - 500])
    const dir = FROM[name]?.[i] ?? UP
    const along = (p: Pt) => p[0] * dir[0] + p[1] * dir[1]
    const across = (p: Pt) => p[1] * dir[0] - p[0] * dir[1]
    // The two corners the trail leaves from: the widest points, and of equals the one nearest the trail.
    const widest = (sign: number) => solid.reduce((b, p, j) => (sign * across(p) + along(p) * 1e-3 > sign * across(solid[b]) + along(solid[b]) * 1e-3 ? j : b), 0)
    const a = widest(-1)
    const b = widest(1)
    const walk = (step: number) => {
      const out: Pt[] = []
      for (let j = a; ; j = (j + step + solid.length) % solid.length) {
        out.push(solid[j])
        if (j === b) return out
      }
    }
    const far = (c: Pt[]) => c.reduce((s, p) => s + along(p), 0) / c.length
    const [one, two] = [walk(1), walk(-1)]
    const n = parseInt(shape.c.slice(1), 16)
    return { solid, dir, chain: far(one) > far(two) ? one : two, color: [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] }
  })
  known.set(name, made)
  return made
}

const MAX = 4
const VERT = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`
/* Every trail is the inside of an outline: dark in the middle, lit along its edges, printed in dots where the light runs out. */
const FRAG = `#version 300 es
precision highp float; uniform vec2 V[${MAX * 20}]; uniform ivec2 N[${MAX}]; uniform vec3 C[${MAX}]; uniform int n; uniform vec2 R; uniform float D,r,t; uniform vec3 mo; out vec4 o;
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*37.); }
float poly(vec2 p,int a,int m){ float d=1e9,s=1.; int j=a+m-1; for(int i=a;i<a+m;i++){ vec2 e=V[j]-V[i],w=p-V[i]; vec2 b=w-e*clamp(dot(w,e)/max(dot(e,e),1e-4),0.,1.); d=min(d,dot(b,b)); bvec3 c=bvec3(p.y>=V[i].y,p.y<V[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s=-s; j=i; } return s*sqrt(d); }
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D; float aa=.6/D; vec3 bg=vec3(.0706), col=bg;
  vec2 cell=(floor(p/9.)+.5)*9.; float g=length(p-cell); col+=.045*(1.-smoothstep(.7,1.4,g));
  float near=mo.z*exp(-dot(p-mo.xy,p-mo.xy)/(2.*190.*190.));
  for(int i=0;i<n;i++){ if(N[i].y<3) continue; float d=poly(p,i*20+10,N[i].y); float in_=1.-smoothstep(-aa,aa,d); if(in_<=0.) continue;
    float q=max(-d,0.)/r; float l=.74*exp(-pow(q,1.45)*1.9)+near*.22*exp(-q*.7);
    float dc=max(-poly(cell,i*20+10,N[i].y),0.)/r; float tw=.6+.4*sin(t*1.6+h2(cell)*40.); float rad=3.3*sqrt(clamp(exp(-dc*1.05)*.62*tw+near*.55,0.,1.)); float dt=1.-smoothstep(rad-.6,rad+.4,g);
    col=mix(col,bg+C[i]*l+C[i]*dt*(.20+near*.5)*(1.-l),in_); }
  for(int i=0;i<n;i++){ float d=poly(p,i*20,N[i].x); col=mix(col,C[i],1.-smoothstep(-aa,aa,d)); }
  col+=(h2(gl_FragCoord.xy+fract(t)*61.)-.5)*.012; o=vec4(col,1.);
}`

/** Draws logo pieces and the light they leave behind. Falls back to flat shapes without WebGL. */
export class Trails {
  private gl: WebGL2RenderingContext | null
  private flat: CanvasRenderingContext2D | null = null
  private u: Record<string, WebGLUniformLocation | null> = {}
  private v = new Float32Array(MAX * 40)
  private n = new Int32Array(MAX * 2)
  private c = new Float32Array(MAX * 3)

  constructor(private canvas: HTMLCanvasElement) {
    this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })
    if (this.gl) this.start()
    else this.flat = canvas.getContext('2d')
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault())
    canvas.addEventListener('webglcontextrestored', () => this.start())
  }

  private start() {
    const gl = this.gl!
    const p = gl.createProgram()!
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      gl.attachShader(p, s)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) ?? 'trails')
    gl.useProgram(p)
    gl.bindVertexArray(gl.createVertexArray())
    for (const k of ['V', 'N', 'C', 'n', 'R', 'D', 'r', 't', 'mo']) this.u[k] = gl.getUniformLocation(p, k)
  }

  draw(slabs: Slab[], glow: number, t: number, pointer: [number, number, number], quality = 1.5) {
    const { canvas, gl, v, n, c, u } = this
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const k = Math.min(quality, devicePixelRatio || 1) * pace.k
    const W = Math.max(1, Math.round(w * k))
    const H = Math.max(1, Math.round(h * k))
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W
      canvas.height = H
    }
    const list = slabs.slice(0, MAX)
    list.forEach(({ part, x, y, s, head, tail }, i) => {
      const [dx, dy] = part.dir
      const put = (at: number, p: Pt, off: number) => {
        v[at * 2] = x + p[0] * s + dx * off
        v[at * 2 + 1] = y + p[1] * s + dy * off
      }
      part.solid.forEach((p, j) => put(i * 20 + j, p, head))
      const m = part.chain.length
      part.chain.forEach((p, j) => put(i * 20 + 10 + j, p, head))
      put(i * 20 + 10 + m, part.chain[m - 1], tail)
      put(i * 20 + 11 + m, part.chain[0], tail)
      n[i * 2] = part.solid.length
      n[i * 2 + 1] = tail - head > 1 ? m + 2 : 0
      c.set(part.color, i * 3)
    })
    if (gl) {
      if (gl.isContextLost()) return
      gl.viewport(0, 0, W, H)
      gl.uniform2fv(u.V, v)
      gl.uniform2iv(u.N, n)
      gl.uniform3fv(u.C, c)
      gl.uniform1i(u.n, list.length)
      gl.uniform2f(u.R, h ? W / k : 1, H / k)
      gl.uniform1f(u.D, k)
      gl.uniform1f(u.r, glow)
      gl.uniform1f(u.t, t)
      gl.uniform3f(u.mo, ...pointer)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    } else if (this.flat) {
      const ctx = this.flat
      ctx.setTransform(k, 0, 0, k, 0, 0)
      ctx.fillStyle = '#121212'
      ctx.fillRect(0, 0, w, h)
      for (const pass of [1, 0])
        list.forEach((s, i) => {
          ctx.beginPath()
          for (let j = 0; j < n[i * 2 + pass]; j++) ctx.lineTo(v[(i * 20 + pass * 10 + j) * 2], v[(i * 20 + pass * 10 + j) * 2 + 1])
          ctx.fillStyle = `rgb(${s.part.color.map((q) => Math.round(q * 255)).join(' ')} / ${pass ? 0.16 : 1})`
          ctx.fill()
        })
    }
  }
}
