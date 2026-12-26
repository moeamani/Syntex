'use client'
import { type ReactNode, useRef } from 'react'
import type { MarkName } from '@/content/marks'
import { getDirector } from '@/stage/director'
import { coreOf, middle, ringAt } from '@/stage/ring'
import { cues } from '@/stage/scenes'
import { clamp, pace, smooth, useFrame, usePointer } from './draw'
import { partsOf } from './trail'

/*
 * One shape and its outlines, repeated outwards. The outlines are the distance to the shape, so they stay true to it
 * while one logo folds into the next, and while the ring of the first screen folds into the first logo.
 */
const FRAG = `#version 300 es
precision highp float; uniform vec2 V[16],U[12]; uniform vec3 C[2]; uniform vec2 R,at,lean; uniform float D,core,gap,ring,fold,lines,solid,flow,wave,fill,back,tw; uniform vec4 T; out vec4 o;
float poly(vec2 p,int a){ float d=1e9,s=1.; int j=a+7; for(int i=a;i<a+8;i++){ vec2 e=V[j]-V[i],w=p-V[i]; vec2 b=w-e*clamp(dot(w,e)/max(dot(e,e),1e-4),0.,1.); d=min(d,dot(b,b)); bvec3 c=bvec3(p.y>=V[i].y,p.y<V[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s=-s; j=i; } return s*sqrt(d); }
float hull(vec2 p){ float d=1e9,h=-1e9; int j=11; for(int i=0;i<12;i++){ vec2 e=U[i]-U[j],w=p-U[j]; float l=length(e); if(l>1e-3){ h=max(h,(w.x*e.y-w.y*e.x)/l); vec2 b=w-e*clamp(dot(w,e)/(l*l),0.,1.); d=min(d,dot(b,b)); } j=i; } return h>0.?sqrt(d):-sqrt(d); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float n2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*37.); }
void main(){
  // The outlines are half the logo itself and half its silhouette: true to the shape, and quiet between its halves.
  vec2 p=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D-at; float far=length(p); vec2 q=p-lean*smoothstep(core,core*5.,far)*far*.05;
  float a=poly(q,0),b=poly(q,8); float shape=mix(smin(a,b,core*.9),hull(q),.5)+core; float F=mix(length(q),shape,fold), edge=mix(ring,core,fold), x=F-edge-(1.-back)*R.y*.045;
  float L=gap*16., g=max(1.+(F-core)/L,.05), u=L/gap*log(g), du=1./(gap*g);
  float off=abs(fract(u-flow)-.5), px=off/du; float hair=1.-smoothstep(.45,.45+1.1/D,px);
  float reach=length(R)*.27; float al=hair*smoothstep(0.,gap*.9,x)*(.07+.7*exp(-max(x,0.)/reach));
  float top=L/gap*log(1.+length(R)*.62/L); float rip=u-wave*(top+4.)+2.; al+=hair*smoothstep(0.,gap*.9,x)*.34*exp(-rip*rip*.35)*exp(-max(x,0.)/(reach*1.7));
  float first=1.-smoothstep(.6,.6+1.1/D,abs(x)); al=max(al,first*(1.-fold)*.9*back);
  vec2 w=abs(p+at-T.xy)-T.zw; float bd=length(max(w,0.))+min(max(w.x,w.y),0.); al*=mix(1.,smoothstep(-6.,86.,bd),tw)*lines;
  vec3 two=mix(C[0],C[1],clamp(max(a,0.)/max(max(a,0.)+max(b,0.),1e-3),0.,1.)); vec3 ink=mix(two,vec3(.62,.61,.57),.75*smoothstep(0.,reach*1.5,x));
  vec3 bg=vec3(.0706); float A=al+(1.-al)*back; vec3 col=ink*al+bg*back*(1.-al);
  col+=two*.05*exp(-max(x,0.)/(core*.9))*fold*solid*back;
  float s0=(1.-smoothstep(-.55/D,.55/D,a))*solid, s1=(1.-smoothstep(-.55/D,.55/D,b))*solid;
  // The light at the end: every outline thickens, from the logo outwards, until they meet.
  float k=clamp((fill*(top+6.)-1.-max(u,-1.))/5.,0.,1.); float wide=k*k*(3.-2.*k)*.56; float on=k>0.?1.-smoothstep(wide-du/D,wide+.001,off):0.; on=max(on,smoothstep(.96,1.,k));
  col=mix(col,vec3(.961,.957,.937),on); A=max(A,on);
  float keep=1.-smoothstep(.42,.72,fill); col=mix(col,C[0],s0*keep); col=mix(col,C[1],s1*keep); A=max(A,max(s0,s1)*keep);
  col+=(n2(gl_FragCoord.xy)-.5)*.008*A; o=vec4(col,A);
}`

/** The logos in the order they form, and the sentence each one carries. The last one opens into the next section. */
const ORDER: MarkName[] = ['design', 'frontend', 'marketing', 'hq']
/** Screens scrolled when the first logo is whole, how long each one holds, and how long the change takes. */
const START = 1.2
const HOLD = 0.82
const TURN = 0.42
const LIGHT = START + ORDER.length * (HOLD + TURN) - TURN - 0.35
const LENGTH = LIGHT + 0.9

type Pt = [number, number]
type Piece = { pts: Pt[]; color: [number, number, number] }

/** Every piece gets eight corners in the same order, so that one can fold into the next without crossing itself. */
function eight(pts: Pt[]) {
  const out = [...pts]
  while (out.length < 8) {
    let best = 0
    let long = 0
    out.forEach((p, i) => {
      const q = out[(i + 1) % out.length]
      const l = Math.hypot(q[0] - p[0], q[1] - p[1])
      if (l > long) [best, long] = [i, l]
    })
    const q = out[(best + 1) % out.length]
    out.splice(best + 1, 0, [(out[best][0] + q[0]) / 2, (out[best][1] + q[1]) / 2])
  }
  const area = out.reduce((s, p, i) => s + p[0] * out[(i + 1) % 8][1] - out[(i + 1) % 8][0] * p[1], 0)
  return area < 0 ? out.reverse() : out
}
const center = (p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / 8, p.reduce((s, q) => s + q[1], 0) / 8]
/** How far one outline has to turn to lie on another, and how much is left over after that. */
function fit(a: Pt[], b: Pt[]) {
  const [p, q] = [center(a), center(b)]
  let [dot, cross, all] = [0, 0, 0]
  a.forEach(([x, y], i) => {
    const [u, v, s, t] = [x - p[0], y - p[1], b[i][0] - q[0], b[i][1] - q[1]]
    dot += u * s + v * t
    cross += u * t - v * s
    all += u * u + v * v + s * s + t * t
  })
  const angle = Math.atan2(cross, dot)
  return { angle, cost: all - 2 * Math.hypot(dot, cross) + all * 0.04 * angle * angle + 2 * Math.hypot(p[0] - q[0], p[1] - q[1]) ** 2 }
}
const align = (a: Pt[], b: Pt[]) =>
  [...Array(8).keys()].map((t) => a.map((_, i) => b[(i + t) % 8])).map((pts) => ({ pts, cost: fit(a, pts).cost })).reduce((best, x) => (x.cost < best.cost ? x : best))
/** One outline on its way to another: it turns and travels around the middle, and only then changes its shape. */
function between(a: Pt[], b: Pt[], k: number): Pt[] {
  if (k <= 0) return a
  if (k >= 1) return b
  const { angle } = fit(a, b)
  const [p, q] = [center(a), center(b)]
  const way = Math.atan2(p[0] * q[1] - p[1] * q[0], p[0] * q[0] + p[1] * q[1])
  const at = Math.atan2(p[1], p[0]) + way * k
  const far = Math.hypot(...p) * (1 - k) + Math.hypot(...q) * k
  const turn = (x: number, y: number, r: number): Pt => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)]
  return a.map(([x, y], i) => {
    const home = turn(b[i][0] - q[0], b[i][1] - q[1], -angle)
    const [u, v] = turn((x - p[0]) * (1 - k) + home[0] * k, (y - p[1]) * (1 - k) + home[1] * k, angle * k)
    return [Math.cos(at) * far + u, Math.sin(at) * far + v]
  })
}
let known: Piece[][] | null = null
function pieces() {
  if (known) return known
  known = []
  for (const name of ORDER) {
    const raw = partsOf(name).map((p) => ({ pts: eight(p.solid), color: p.color }))
    const last = known.at(-1)
    if (!last) known.push(raw)
    else {
      const fits = (order: number[]) => order.map((j, i) => ({ ...align(last[i].pts, raw[j].pts), color: raw[j].color }))
      const [one, two] = [fits([0, 1]), fits([1, 0])]
      const sum = (f: { cost: number }[]) => f[0].cost + f[1].cost
      known.push(sum(one) <= sum(two) ? one : two)
    }
  }
  return known
}

const NAMES = ['V', 'U', 'C', 'R', 'at', 'lean', 'D', 'core', 'gap', 'ring', 'fold', 'lines', 'solid', 'flow', 'wave', 'fill', 'back', 'tw', 'T']
function start(c: HTMLCanvasElement) {
  const gl = c.getContext('webgl2', { antialias: false, alpha: true, powerPreference: 'high-performance' })
  if (!gl) return null
  const u: Record<string, WebGLUniformLocation | null> = {}
  const make = () => {
    const p = gl.createProgram()!
    for (const [type, src] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }'], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      gl.attachShader(p, s)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) ?? 'opening')
    gl.useProgram(p)
    gl.bindVertexArray(gl.createVertexArray())
    for (const k of NAMES) u[k] = gl.getUniformLocation(p, k)
  }
  make()
  c.addEventListener('webglcontextlost', (e) => e.preventDefault())
  c.addEventListener('webglcontextrestored', make)
  return { gl, u }
}

/** The corners of the smallest shape around both pieces, always twelve of them. */
function around(v: Float32Array, out: Float32Array) {
  const p = Array.from({ length: 16 }, (_, i): Pt => [v[i * 2], v[i * 2 + 1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const half = (list: Pt[]) => {
    const h: Pt[] = []
    for (const q of list) {
      while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (q[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (q[0] - h[h.length - 2][0]) <= 0) h.pop()
      h.push(q)
    }
    return h.slice(0, -1)
  }
  const ring = [...half(p), ...half([...p].reverse())]
  for (let i = 0; i < 12; i++) out.set(ring[Math.min(i, ring.length - 1)], i * 2)
}

const GOLD = [0.867, 0.694, 0.165]

/** The first screen and what follows it, as one move: the ring closes, leaves its outlines behind and folds into the logos. */
export function Opening({ lines, children }: { lines: string[]; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const art = useRef<ReturnType<typeof start> | undefined>(undefined)
  const pointer = usePointer()
  const data = useRef({ v: new Float32Array(32), c: new Float32Array(6), hull: new Float32Array(24) })
  useFrame(ref, (el, t, calm) => {
    const cv = canvas.current
    if (!cv) return
    if (art.current === undefined) {
      try {
        art.current = start(cv)
      } catch (error) {
        console.warn('The outlines are off:', error)
        art.current = null
      }
    }
    const mem = data.current
    const w = cv.clientWidth
    const h = cv.clientHeight
    const y = getDirector()?.at ?? scrollY
    const v = y / h
    const m = pointer(cv, calm)
    const ring = ringAt(y, w, h, calm)
    const core = coreOf(w, h)

    // Which logo stands, and how far it has turned into the next.
    const s = clamp((v - START) / (HOLD + TURN), 0, ORDER.length - 1)
    const i = Math.min(ORDER.length - 1, Math.floor(s))
    let k = smooth(HOLD / (HOLD + TURN), 1, s - i)
    if (calm) k = Math.round(k)
    const fill = clamp((v - LIGHT) / (LENGTH - 0.04 - LIGHT))
    const formed = smooth(0.8, 1.2, v)
    el.dataset.mark = v < 0.95 ? 'hq' : ORDER[k > 0.5 ? i + 1 : i]
    el.dataset.lit = fill > 0.62 ? '1' : '0'
    el.dataset.past = v > 0.6 ? '1' : '0'

    // The sentences come into focus below the logo.
    let shown = 0
    const box = [0, 0, 0, 0]
    el.querySelectorAll<HTMLElement>('.says1').forEach((line, j) => {
      const from = START + j * (HOLD + TURN)
      const a = smooth(from - 0.26, from + 0.06, v)
      const b = smooth(from + HOLD - 0.06, from + HOLD + 0.2, v)
      const see = a * (1 - b)
      line.style.opacity = see.toFixed(3)
      line.style.visibility = see < 0.01 ? 'hidden' : 'visible'
      if (!calm) {
        line.style.transform = `translateY(${((1 - a) * 34 - b * 26).toFixed(1)}px) scale(${(0.95 + 0.05 * a + 0.03 * b).toFixed(4)})`
        const blur = (1 - a) * 12 + b * 10
        line.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none'
      }
      if (see > shown) {
        const span = line.firstElementChild as HTMLElement
        shown = see
        box.splice(0, 4, w / 2, line.offsetTop + line.offsetHeight / 2, span.offsetWidth / 2, span.offsetHeight / 2)
      }
    })

    if (!art.current) {
      cv.style.background = fill > 0.5 ? '#f5f4ef' : v > 0.7 ? '#121212' : 'none'
      return
    }
    const { gl, u } = art.current
    if (gl.isContextLost()) return
    const q = Math.min(1.75, devicePixelRatio || 1) * pace.k
    const W = Math.max(1, Math.round(w * q))
    const H = Math.max(1, Math.round(h * q))
    if (cv.width !== W || cv.height !== H) {
      cv.width = W
      cv.height = H
    }
    const all = pieces()
    const next = all[Math.min(all.length - 1, i + 1)]
    const size = (core / 262) * (calm ? 1 : 0.86 + 0.14 * formed + 0.05 * (s - i))
    all[i].forEach((piece, n) => {
      between(piece.pts, next[n].pts, k).forEach((p, j) => mem.v.set([p[0] * size, p[1] * size], (n * 8 + j) * 2))
      // Through paper white on the way, so two colours never mix into mud.
      const pale = Math.sin(Math.PI * k) ** 1.5 * 0.85
      for (let j = 0; j < 3; j++) {
        const own = piece.color[j] + (next[n].color[j] - piece.color[j]) * k
        const c = own + (0.92 - own) * pale
        mem.c[n * 3 + j] = GOLD[j] + (c - GOLD[j]) * formed
      }
    })
    const appear = calm ? smooth(0.6, 0.95, v) : smooth(0.02, 0.4, v)
    gl.viewport(0, 0, W, H)
    gl.uniform2fv(u.V, mem.v)
    around(mem.v, mem.hull)
    gl.uniform2fv(u.U, mem.hull)
    gl.uniform3fv(u.C, mem.c)
    gl.uniform2f(u.R, W / q, H / q)
    gl.uniform2f(u.at, w / 2, calm ? h * middle(w, h) : ring.y)
    gl.uniform2f(u.lean, m[3], m[4])
    gl.uniform1f(u.D, q)
    gl.uniform1f(u.core, core)
    gl.uniform1f(u.gap, clamp(Math.min(w, h) * 0.021, 11, 24))
    gl.uniform1f(u.ring, ring.r)
    gl.uniform1f(u.fold, calm ? 1 : smooth(0.72, 1.18, v))
    gl.uniform1f(u.lines, appear)
    gl.uniform1f(u.solid, calm ? smooth(0.7, 1, v) : smooth(0.92, 1.2, v))
    gl.uniform1f(u.flow, calm ? 0 : Math.max(0, v - 0.9) * 0.9 + t * 0.05)
    gl.uniform1f(u.wave, calm ? 2 : (t * 0.13) % 1)
    gl.uniform1f(u.fill, fill)
    gl.uniform1f(u.back, 1 - ring.dots)
    gl.uniform1f(u.tw, shown)
    gl.uniform4f(u.T, box[0], box[1], box[2], box[3])
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  })
  return (
    <section id="top" className="opening" ref={ref} data-hero data-disc="top" data-mark="hq" data-past="0" style={{ height: `${(LENGTH + 1) * 100}svh` }} {...cues([{ form: 'rim', pose: 'rim', hold: [0, 0.58] }], 'cross')}>
      <div className="hold">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="hero">{children}</div>
        {lines.map((l) => (
          <p key={l} className="says1">
            <span>{l}</span>
          </p>
        ))}
      </div>
    </section>
  )
}
