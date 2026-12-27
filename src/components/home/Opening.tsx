'use client'
import { type ReactNode, useEffect, useRef } from 'react'
import type { MarkName } from '@/content/marks'
import { getDirector } from '@/stage/director'
import type { Hold } from '@/stage/guide'
import { Playhead, type Stop, stopAt } from '@/stage/play'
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
  float k=clamp((fill*(top+6.)-1.-max(u,-1.))/5.,0.,1.); float wide=k*k*(3.-2.*k)*.56; float on=k>0.?1.-smoothstep(wide-du/D,wide+.001,off):0.; on=u<0.?smoothstep(0.,.45,k):max(on,smoothstep(.96,1.,k));
  col=mix(col,vec3(.961,.957,.937),on); A=max(A,on);
  float keep=1.-smoothstep(.42,.72,fill); col=mix(col,C[0],s0*keep); col=mix(col,C[1],s1*keep); A=max(A,max(s0,s1)*keep);
  col+=(n2(gl_FragCoord.xy)-.5)*.008*A; o=vec4(col,A);
}`

/** The logos in the order they form: how far the whole logo turns on its way there (degrees), and how long that and its stay take in the story. */
const PLAN: { mark: MarkName; turn: number; take: number; stay: number }[] = [
  { mark: 'design', turn: 90, take: 0, stay: 0.7 },
  { mark: 'frontend', turn: 45, take: 0.42, stay: 0.4 },
  { mark: 'backend', turn: 180, take: 0.6, stay: 0.34 },
  { mark: 'seo', turn: 180, take: 0.6, stay: 0.4 },
  { mark: 'marketing', turn: 90, take: 0.48, stay: 0.7 },
]
/** The first and last logo each sentence stays for. */
const SAID = [[0, 0], [1, 3], [4, 4]]
/** The moment the first logo is whole, and when every next one is. */
const START = 1.2
const AT = PLAN.map((_, i) => PLAN.slice(0, i).reduce((sum, p, j) => sum + p.stay + PLAN[j + 1].take, START))
const until = (i: number) => AT[i] + PLAN[i].stay
/** After the last logo the outlines open into the next section. */
const LIGHT = until(PLAN.length - 1) + 0.06
const LENGTH = LIGHT + 0.9
const OPEN = LENGTH - 0.04

/**
 * What the scroll starts. A short scroll begins a sentence, and the logos of that sentence turn by themselves.
 * The middle one has three logos in a row, so its story runs for a few seconds while the page stands still.
 * However hard someone scrolls, the next sentence waits until this one has arrived.
 */
const STOPS: Stop[] = [
  { from: 0, a: 0, b: 0, rate: 0.8 },
  { from: 0.05, a: AT[0] + 0.12, b: AT[0] + 0.4, rate: 0.78 },
  { from: 0.5, a: AT[3] + 0.12, b: AT[3] + 0.28, rate: 0.66 },
  { from: 0.95, a: AT[4] + 0.18, b: AT[4] + 0.5, rate: 0.64 },
  { from: 1.4, a: OPEN, b: OPEN, rate: 0.78 },
]
/** Screens of scrolling for all of it. By then the light has to be all open. The next section waits below the light from its first moment on. */
const SCROLL = 1.8
const HOME = 0.3
const LAST = STOPS.length - 1
const HANDOVER = STOPS[LAST].from
/** Seconds a sentence stands before the scroll may start the next one. */
const STAND = 0.4

/** The scroll in screens. Phones measure a screen in more than one way, so the section itself is the ruler. */
const screensAt = (el: HTMLElement, y: number) => (y / Math.max(1, el.offsetHeight)) * (SCROLL + 1)

/** The opening's own clock. `tell` takes the scroll in screens and gives back the place in the story. */
function teller(calm: () => boolean) {
  const play = new Playhead()
  let last = 0
  let up = false
  let cuts = 0
  /** The last moment that has arrived, and since how many seconds it stands. */
  let here = 0
  let stood = 0
  const tell = (screens: number, dt: number, cut: number) => {
    if (Math.abs(screens - last) > 0.0005) up = screens < last
    // On the way up the first screen comes back a little before the very top.
    const { i, goal } = stopAt(STOPS, up && screens < HOME ? 0 : screens, SCROLL)
    last = screens
    if (calm() || screens >= SCROLL || play.at === null || cuts !== cut) play.jump(goal)
    else if (goal <= play.at) play.go(goal, STOPS[i].rate * 1.5, dt)
    else {
      // The page waits for the story, so it is never far behind. Only the scrollbar can get ahead, and then the story hurries a little.
      const at = play.at
      const to = Math.min(i, STOPS.findIndex((s) => s.a > at + 0.001) >>> 0)
      play.go(goal, STOPS[to].rate * (1 + (i - to) * 1.2), dt)
    }
    cuts = cut
    const now = STOPS.findLastIndex((s) => play.at! >= s.a - 0.03)
    stood = now === here ? stood + dt : 0
    here = now
    return play.at!
  }
  /** Between which places the page may move until the story is further, in screens. */
  const hold = (): [number, number] => {
    const at = play.at ?? 0
    const ready = stood > STAND ? here : here - 1
    const below = STOPS.findIndex((s) => at <= s.b + 0.03)
    return [
      below < 2 ? -Infinity : below === 2 ? HOME + 0.02 : STOPS[below - 1].from + 0.02,
      here === LAST ? Infinity : ready + 2 > LAST ? HANDOVER + 0.1 : STOPS[Math.max(0, ready) + 2].from - 0.03,
    ]
  }
  return { tell, hold }
}
const rad = (degrees: number) => (degrees * Math.PI) / 180

type Pt = [number, number]
type Piece = { pts: Pt[]; color: [number, number, number] }

/**
 * Every piece is a stroke, drawn as one side out and the other side back. Here each side gets four corners:
 * a bracket has them, a chevron uses its bend twice, a bar gets two along its length. So bends open and close, and the stroke stays a stroke.
 */
function eight(pts: Pt[]) {
  const n = pts.length / 2
  const side = (p: Pt[]): Pt[] => {
    if (n === 4) return p
    if (n === 3) return [p[0], p[1], p[1], p[2]]
    const at = (k: number): Pt => [p[0][0] + (p[1][0] - p[0][0]) * k, p[0][1] + (p[1][1] - p[0][1]) * k]
    return [p[0], at(1 / 3), at(2 / 3), p[1]]
  }
  return [...side(pts.slice(0, n)), ...side(pts.slice(n))]
}
const spin = ([x, y]: Pt, r: number): Pt => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)]
const cost = (a: Pt[], b: Pt[]) => a.reduce((sum, p, i) => sum + (p[0] - b[i][0]) ** 2 + (p[1] - b[i][1]) ** 2, 0)
/** The same stroke, drawn from the end that leaves the least to change. */
const align = (a: Pt[], b: Pt[]) => {
  const back = [...b.slice(4), ...b.slice(0, 4)]
  return cost(a, back) < cost(a, b) ? back : b
}

let known: { from: Piece[]; to: Piece[] }[] | null = null
/** For every change: the logo that stands, and the next one turned back by the angle of the change. In between, all of it turns as one. */
function changes() {
  if (known) return known
  known = []
  let last = partsOf(PLAN[0].mark).map((p): Piece => ({ pts: eight(p.solid), color: p.color }))
  for (const { mark, turn } of PLAN.slice(1)) {
    const next = partsOf(mark).map((p): Piece => ({ pts: eight(p.solid).map((q) => spin(q, -rad(turn))), color: p.color }))
    const fit = (order: number[]) => order.map((j, i): Piece => ({ pts: align(last[i].pts, next[j].pts), color: next[j].color }))
    const rest = (f: Piece[]) => cost(last[0].pts, f[0].pts) + cost(last[1].pts, f[1].pts)
    const [one, two] = [fit([0, 1]), fit([1, 0])]
    const to = rest(one) <= rest(two) ? one : two
    known.push({ from: last, to })
    last = to.map((p) => ({ ...p, pts: p.pts.map((q) => spin(q, rad(turn))) }))
  }
  known.push({ from: last, to: last })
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
  useEffect(() => {
    const director = getDirector()
    const el = ref.current
    if (!director || !el) return
    const { tell, hold } = teller(() => director.calm)
    const inPixels = (screens: number) => (screens * el.offsetHeight) / (SCROLL + 1)
    const pages: Hold = () => {
      const [a, b] = hold()
      return [inPixels(a), inPixels(b)]
    }
    director.story = (y, dt) => tell(screensAt(el, y), dt, director.cuts)
    director.guide.holds.add(pages)
    return () => {
      director.story = null
      director.guide.holds.delete(pages)
    }
  }, [])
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
    // Without motion there is no clock to wait for.
    const v = calm ? stopAt(STOPS, screensAt(el, scrollY), SCROLL).goal : (getDirector()?.scene ?? 0)
    const y = v * h
    const m = pointer(cv, calm)
    const ring = ringAt(y, w, h, calm)
    const core = coreOf(w, h)

    // Which logo stands, and how far it has turned into the next.
    const i = Math.max(0, AT.findLastIndex((at) => v >= at))
    const next = PLAN[i + 1]
    let k = next ? smooth(until(i), AT[i + 1], v) : 0
    if (calm) k = Math.round(k)
    const fill = clamp((v - LIGHT) / (LENGTH - 0.04 - LIGHT))
    const formed = smooth(0.8, 1.2, v)
    el.dataset.mark = v < 0.95 ? 'hq' : PLAN[k > 0.5 ? i + 1 : i].mark
    el.dataset.open = fill > 0.92 ? '1' : '0'
    el.dataset.past = v > 0.6 ? '1' : '0'

    // The sentences come into focus below the logo.
    let shown = 0
    const box = [0, 0, 0, 0]
    el.querySelectorAll<HTMLElement>('.says1').forEach((line, j) => {
      const from = AT[SAID[j][0]]
      const end = until(SAID[j][1])
      const a = smooth(from - 0.26, from + 0.06, v)
      const b = smooth(end - 0.06, end + 0.18, v)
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
    const { from, to } = changes()[i]
    // The first logo turns as the ring folds into it, every other one turns into the next.
    const angle = calm ? (k ? rad(next?.turn ?? 0) : 0) : rad((next?.turn ?? 0) * k - PLAN[0].turn * (1 - smooth(0.7, 1.32, v)))
    const size = (core / 262) * (calm ? 1 : 0.86 + 0.14 * formed + 0.05 * k * (1 - k) * 4)
    from.forEach((piece, n) => {
      piece.pts.forEach((p, j) => {
        const q = to[n].pts[j]
        const [x, y] = spin([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], angle)
        mem.v.set([x * size, y * size], (n * 8 + j) * 2)
      })
      // Through paper white on the way, so two colours never mix into mud.
      const pale = Math.sin(Math.PI * k) ** 1.5 * 0.85
      for (let j = 0; j < 3; j++) {
        const own = piece.color[j] + (to[n].color[j] - piece.color[j]) * k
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
    <section id="top" className="opening" ref={ref} data-hero data-disc="top" data-mark="hq" data-past="0" data-open="0" style={{ height: `${(SCROLL + 1) * 100}svh`, marginBottom: `${(HANDOVER - SCROLL - 1) * 100}svh` }} {...cues([{ form: 'rim', pose: 'rim', hold: [0, 0.58] }], 'cross')}>
      <div className="hold">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="hero">{children}</div>
        {lines.map((l, i) => (
          <p key={i} className="says1">
            <span>{l}</span>
          </p>
        ))}
      </div>
    </section>
  )
}
