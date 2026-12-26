'use client'
import { type ReactNode, useRef } from 'react'
import { type MarkName, MARKS } from '@/content/marks'
import { clamp, pace, smooth, useFrame, usePointer } from './draw'

/*
 * The end of the page as one move. Five bars, one for each department, swing in over the last service, tangle and
 * pull tight into one ring. The page then goes through the ring, into the light that falls around the contact.
 */
const TEAM: MarkName[] = ['design', 'frontend', 'backend', 'seo', 'marketing']
/** Screens scrolled from the moment the first bar comes in. The words section is this tall, the contact follows. */
const TALL = 4.4
const POINTS = 190
const EACH = POINTS + 4
const SIZE = 12
const LENS = 1.6
/** The ring: five bars wound this many times around each other. */
const WOUND = 4
const CORD = 0.108
const HALF = 0.061

const BAR_V = `#version 300 es
precision highp float; in vec4 shape; in float side; in vec4 p0,n0,b0,p1,n1,b1; uniform mat3 M; uniform float cam,aspect,lens;
out vec3 N,P; out vec2 in_; flat out int who;
void main(){ vec4 p=side<.5?p0:p1,n=side<.5?n0:n1,b=side<.5?b0:b1; vec3 T=cross(n.xyz,b.xyz);
  vec3 w=M*(p.xyz+(n.xyz*shape.x+b.xyz*shape.y)*p.w); N=M*(n.w!=0.?T*n.w:n.xyz*shape.z+b.xyz*shape.w); P=vec3(w.xy,w.z-cam); who=gl_InstanceID/${EACH}; in_=vec2(shape.z,b.w);
  float d=-P.z; gl_Position=vec4(P.x*lens/aspect,P.y*lens,(d*14.05-1.4)/13.95,d); }`
const BAR_F = `#version 300 es
precision highp float; in vec3 N,P; in vec2 in_; flat in int who; uniform vec3 C[10]; uniform vec4 T; uniform vec2 R; uniform float tw,deep,show; out vec4 o;
void main(){ vec3 n=normalize(N),v=normalize(-P),r=reflect(-v,n); if(dot(n,v)<0.) n=-n;
  vec3 light=C[who*2],dark=C[who*2+1]; float d=dot(n,normalize(vec3(-.45,.8,.5)));
  vec3 c=mix(dark*.2,mix(dark*.72,light*.94,smoothstep(.05,.8,d)),smoothstep(-.7,.2,d));
  // Three long lamps in a dark room. They slide along the bars as these turn.
  float lamp=smoothstep(.62,.7,r.y)*(1.-smoothstep(.86,.92,r.y))+.7*smoothstep(.5,.56,r.x)*(1.-smoothstep(.66,.72,r.x))+.45*smoothstep(-.8,-.74,r.x)*(1.-smoothstep(-.62,-.56,r.x));
  float edge=pow(1.-abs(dot(n,v)),4.); c+=lamp*(.2+.6*edge)*mix(vec3(1.),light,.4)+edge*.12*light;
  c*=1.-in_.y*.75*max(0.,-in_.x); c*=mix(.62,1.,smoothstep(-1.5,.9,P.y));
  c=mix(c,vec3(.0706),smoothstep(deep-.35,deep+2.1,-P.z)*.88*(1.-in_.y));
  vec2 w=abs(vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)-T.xy)-T.zw; float far=length(max(w,0.))+min(max(w.x,w.y),0.); c=mix(c,vec3(.0706),tw*.86*(1.-smoothstep(-.02*R.y,.2*R.y,far)));
  o=vec4(c*show,show); }`
const SEA_V = `#version 300 es
in vec4 shape; void main(){ int i=gl_VertexID; gl_Position=vec4(i==1?3.:-1.,i==2?3.:-1.,0.,1.); }`
const SEA_F = `#version 300 es
precision highp float; uniform vec2 R,lean; uniform mat3 M; uniform float cam,lens,open,all,t,near; out vec4 o;
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float no(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float swell(vec2 p){ return no(p*1.3+vec2(t*.16,t*.1))*.62+no(p*2.9-vec2(t*.2,-t*.13))*.28+no(p*6.3+vec2(-t*.24,t*.3))*.1; }
// Below the surface, looking up at the ring of the first screen.
vec3 sea(vec2 p,float wide){
  vec3 d=normalize(vec3(p.x+lean.x*.02,p.y+.012-lean.y*.015,1.1)); float r=min(1.25,1.2*wide); vec2 c=vec2(0.,3.4); vec3 gold=vec3(.867,.694,.165),col=vec3(.047,.047,.046);
  if(d.y>.02){ float s=1./d.y; vec2 q=d.xz*s; float e=.05; float a=swell(q),bx=swell(q+vec2(e,0.))-a,by=swell(q+vec2(0.,e))-a; vec2 g=vec2(bx,by)/e;
    float x=length((q+g*.34*min(1.,r*.72+.1)-c)*vec2(1.,.92))-r; float hot=exp(-x*x*26.),halo=exp(-abs(x)*2.1); float far=exp(-max(s-2.,0.)*.2)*smoothstep(.02,.14,d.y);
    col+=gold*min(hot*.95+halo*.13,1.)*far+gold*.05*smoothstep(.35,1.1,length(g))*far; col=mix(col,vec3(1.,.93,.74),pow(hot,6.)*.5*far); }
  float sum=0.,j=h2(gl_FragCoord.xy); for(int i=0;i<20;i++){ float s=1.1+(float(i)+j*.4)*.24; vec3 P=d*s; float down=1.-P.y; if(down<0.) break;
    vec2 q=P.xz+vec2(.06,-.05)*down-c; float x=length(q)-r*(1.+.07*down); float an=atan(q.y,q.x); float ray=no(vec2(an*5.+t*.05,t*.11))*no(vec2(an*13.-t*.07,4.+t*.15)); float w=.1+.11*down;
    sum+=exp(-x*x/(w*w))*(.1+1.7*ray*ray+.5*ray)*exp(-down*1.25); }
  return col+gold*min(sum*.22,.3)*(1.-.35*smoothstep(.1,-.5,p.y)); }
void main(){ vec2 p=(gl_FragCoord.xy-.5*R)/R.y; float inside=1.;
  if(all<1.&&cam>0.){ vec3 ro=vec3(0.,0.,cam),rd=normalize(vec3(p*2./lens,-1.)),n=M*vec3(0.,0.,1.); vec3 hit=ro-rd*dot(ro,n)/dot(rd,n); float d=length(hit),soft=.02+.5*(1.-open); inside=max(all,(1.-smoothstep(open*1.02-soft,open*1.02+.004,d))*smoothstep(0.,.25,open)); }
  if(inside<=.001){ o=vec4(0.); return; }
  vec3 c=sea(p*mix(1.22,1.,near),R.x/R.y); c+=(h2(gl_FragCoord.xy+7.)-.5)*.012; o=vec4(c*inside,inside); }`

const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255)
const light = (c: string) => rgb(c).reduce((sum, v, i) => sum + v * [0.3, 0.59, 0.11][i], 0)
/** The two tones of every logo, the lighter one first. */
const COLORS = new Float32Array(TEAM.flatMap((m) => MARKS[m].map((s) => s.c).sort((a, b) => light(b) - light(a)).flatMap(rgb)))

function start(c: HTMLCanvasElement) {
  const gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance' })
  if (!gl) return null
  const build = (vs: string, fs: string) => {
    const p = gl.createProgram()!
    for (const [kind, text] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(kind)!
      gl.shaderSource(s, text)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'ending')
      gl.attachShader(p, s)
    }
    ;['shape', 'side', 'p0', 'n0', 'b0', 'p1', 'n1', 'b1'].forEach((n, i) => gl.bindAttribLocation(p, i, n))
    gl.linkProgram(p)
    const known = new Map<string, WebGLUniformLocation | null>()
    return { p, at: (n: string) => (known.has(n) ? known.get(n)! : (known.set(n, gl.getUniformLocation(p, n)), known.get(n)!)) }
  }
  const art = { gl, bar: null! as ReturnType<typeof build>, sea: null! as ReturnType<typeof build>, points: null as WebGLBuffer | null, count: 0 }
  const make = () => {
    art.bar = build(BAR_V, BAR_F)
    art.sea = build(SEA_V, SEA_F)
    gl.bindVertexArray(gl.createVertexArray())
    // A square bar with its corners just taken off.
    const verts: number[] = []
    const index: number[] = []
    const round = 0.17
    for (const side of [0, 1])
      for (let k = 0; k < 4; k++)
        for (let j = 0; j < 4; j++) {
          const mid = Math.PI / 4 + (k * Math.PI) / 2
          const a = (k * Math.PI) / 2 + (j / 3) * (Math.PI / 2)
          const at = (f: (v: number) => number) => Math.sign(f(mid)) * (1 - round) + f(a) * round
          verts.push(at(Math.cos), at(Math.sin), Math.cos(a), Math.sin(a), side)
        }
    for (let i = 0; i < 16; i++) {
      const j = (i + 1) % 16
      index.push(i, j, i + 16, j, j + 16, i + 16)
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0)
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW)
    art.count = index.length
    art.points = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, art.points)
    gl.bufferData(gl.ARRAY_BUFFER, EACH * TEAM.length * SIZE * 4, gl.DYNAMIC_DRAW)
    for (let i = 0; i < 6; i++) {
      gl.enableVertexAttribArray(2 + i)
      gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, SIZE * 4, i * 16)
      gl.vertexAttribDivisor(2 + i, 1)
    }
  }
  make()
  c.addEventListener('webglcontextlost', (e) => e.preventDefault())
  c.addEventListener('webglcontextrestored', make)
  return art
}

type V3 = [number, number, number]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
/** What is left of a direction once the part along the bar is taken away. */
const off = (a: V3, t: V3) => {
  const k = dot(a, t)
  return unit([a[0] - t[0] * k, a[1] - t[1] * k, a[2] - t[2] * k])
}
/** Where every bar comes from, and the phases of its loops. The first one is how far its big loop leans from its place in the ring. */
const FROM: V3[] = [[-5.2, 1.2, 1], [5.4, -0.8, 0.6], [0.6, 5, 0.4], [-3.4, -4.4, 0.8], [4, 3.8, 1.1]]
const LOOP = [
  [0.5, 1.9, 4.1, 5.2, 0.7, 2.6, 1.1, 3.4],
  [-0.6, 5.3, 0.6, 1.4, 3.9, 0.3, 4.6, 0.9],
  [0.35, 0.8, 2.7, 3.1, 5.6, 4.9, 2.2, 5.8],
  [-0.4, 3.6, 5.5, 0.4, 2.1, 1.7, 5.7, 2.4],
  [0.7, 2.5, 1.2, 4.3, 0.1, 3.8, 0.4, 4.4],
]

type Shape = { come: number; wide: number; tight: number; sx: number; sy: number; t: number }
/** All the points of all the bars: where they are, and which way their faces look. */
function lay(out: Float32Array, { come, wide, tight, sx, sy, t }: Shape) {
  const pos: V3[] = []
  const way: V3[] = []
  const hold: number[] = []
  const slack = 1 - smooth(0, 0.62, tight)
  TEAM.forEach((_, i) => {
    const f = LOOP[i]
    const own = clamp(come * 1.5 - i * 0.12)
    const away = (1 - own) ** 2.2 * 1.5
    const begin = (i / TEAM.length) * 6.2832 + t * 0.06
    const drift = t * 0.11
    for (let j = 0; j < POINTS; j++) {
      const u = j / (POINTS - 1)
      const a = begin + u * 6.2832
      const end = Math.abs(u * 2 - 1)
      const s = smooth(0, 1, clamp(tight * 1.45 - end * 0.45))
      const c = (i / TEAM.length) * 6.2832 + u * 6.2832 * WOUND + t * 0.35
      const r = 1 + CORD * Math.cos(c)
      const ring: V3 = [Math.cos(a) * r, Math.sin(a) * r, CORD * Math.sin(c)]
      way[j] = [Math.cos(a) * Math.cos(c), Math.sin(a) * Math.cos(c), Math.sin(c)]
      hold[j] = s
      if (s >= 1) {
        pos[j] = ring
        continue
      }
      const b = u * 6.2832
      const open = end ** 5 * 3.2 * (u < 0.5 ? 1 : -1)
      // The small loops straighten first, so the bars pull tight without a knot.
      const big = begin + b + f[0]
      const x = (1.25 * Math.cos(big) + (0.78 * Math.cos(2 * b + f[1] + drift) + 0.42 * Math.cos(3 * b + f[2] - drift)) * slack) * wide * sx + FROM[i][0] * away + Math.cos(f[6]) * open
      const y = (1.02 * Math.sin(big) + (0.7 * Math.sin(2 * b + f[3] - drift) + 0.42 * Math.sin(3 * b + f[4] + drift)) * slack) * wide * sy + FROM[i][1] * away + Math.sin(f[6]) * open
      const z = (0.62 * Math.cos(b + f[5]) + 0.42 * Math.sin(2 * b + f[7] + drift)) * (0.35 + 0.65 * slack) * (0.7 + 0.3 * wide) + FROM[i][2] * away
      pos[j] = [x + (ring[0] - x) * s, y + (ring[1] - y) * s, z + (ring[2] - z) * s]
    }
    let n: V3 = [0, 0, 0]
    let past = 0
    const put = (row: number, j: number, size: number, cap: number, N: V3, B: V3) => out.set([...pos[j], size, ...N, cap, ...B, hold[j]], (i * EACH + row) * SIZE)
    for (let j = 0; j < POINTS; j++) {
      const [p, q] = [pos[Math.max(0, j - 1)], pos[Math.min(POINTS - 1, j + 1)]]
      const T = unit([q[0] - p[0], q[1] - p[1], q[2] - p[2]])
      const want = off(way[j], T)
      // The faces are carried along the bar without a twist, then turned towards their place in the ring.
      n = j ? off(n, T) : want
      const side = cross(T, n)
      let angle = Math.atan2(dot(want, side), dot(want, n))
      angle += Math.round((past - angle) / 6.2832) * 6.2832
      past = angle
      const k = angle * hold[j]
      const N: V3 = [0, 1, 2].map((d) => n[d] * Math.cos(k) + side[d] * Math.sin(k)) as V3
      const B = cross(T, N)
      const size = HALF * (1 + 0.42 * (1 - hold[j]))
      if (!j) {
        put(0, 0, 0, -1, N, B)
        put(1, 0, size, -1, N, B)
      }
      put(j + 2, j, size, 0, N, B)
      if (j === POINTS - 1) {
        put(j + 3, j, size, 1, N, B)
        put(j + 4, j, 0, 1, N, B)
      }
    }
  })
}

/** The words of the last scene, and the contact it leads to. */
export function Ending({ a, b, children }: { a: string; b: [string, string]; children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const words = useRef<HTMLElement>(null)
  const art = useRef<ReturnType<typeof start> | undefined>(undefined)
  const data = useRef<Float32Array<ArrayBuffer> | null>(null)
  const soft = useRef<number | null>(null)
  const pointer = usePointer()
  useFrame(canvas, (cv, t, calm) => {
    const el = words.current
    if (!el) return
    if (art.current === undefined) {
      try {
        art.current = start(cv)
      } catch (error) {
        console.warn('The last scene is off:', error)
        art.current = null
      }
    }
    const w = cv.clientWidth
    const h = cv.clientHeight
    const want = 1 - el.getBoundingClientRect().top / h
    soft.current = calm || soft.current === null || Math.abs(want - soft.current) > 1.5 ? want : soft.current + (want - soft.current) * 0.2
    const v = soft.current
    const said = calm ? smooth(0.7, 1, v) * (1 - smooth(1.9, 2.2, v)) : smooth(0.95, 1.25, v) * (1 - smooth(1.8, 2.1, v))
    el.style.setProperty('--a', said.toFixed(3))
    el.style.setProperty('--b', (calm ? smooth(2.3, 2.6, v) * (1 - smooth(4.2, 4.4, v)) : smooth(3.25, 3.55, v) * (1 - smooth(4.02, 4.32, v))).toFixed(3))
    el.style.setProperty('--z', calm ? '0' : smooth(3.9, 4.6, v).toFixed(3))
    if (!art.current) return
    const { gl, bar, sea, points, count } = art.current
    if (gl.isContextLost()) return
    const q = Math.min(devicePixelRatio || 1, 1.6) * pace.k
    const W = Math.max(1, Math.round(w * q))
    const H = Math.max(1, Math.round(h * q))
    if (cv.width !== W || cv.height !== H) {
      cv.width = W
      cv.height = H
    }
    const m = pointer(cv, calm)
    // How big the ring stands on the screen decides how far away it is.
    const deep = (LENS * h) / 2 / Math.min(h * 0.335, w * 0.39)
    const tight = calm ? 1 : smooth(2.25, 3.35, v)
    const fly = calm ? 0 : clamp((v - 3.9) / 0.98)
    const cam = deep - (deep + 1.3) * fly * fly * (3 - 2 * fly)
    const all = calm ? smooth(4.45, 5.1, v) : 0
    const show = calm ? smooth(0.2, 0.9, v) * (1 - all) : 1
    const free = 1 - tight
    const [rx, ry, rz] = calm ? [0, 0, 0] : [free * 0.35 * Math.sin(v * 1.1) - m[4] * 0.12, free * (0.9 - v * 0.42) + m[3] * 0.14, free * (v * 0.3 - 0.5)]
    const [cx, sx, cy, sy, cz, sz] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)]
    const M = [cy * cz, sx * sy * cz + cx * sz, -cx * sy * cz + sx * sz, -cy * sz, -sx * sy * sz + cx * cz, cx * sy * sz + sx * cz, sy, -sx * cy, cx * cy]
    gl.viewport(0, 0, W, H)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    const open = calm ? smooth(0.2, 0.9, v) : smooth(2.95, 3.5, v)
    if (open > 0) {
      gl.disable(gl.DEPTH_TEST)
      gl.useProgram(sea.p)
      gl.uniform2f(sea.at('R'), W, H)
      gl.uniform2f(sea.at('lean'), m[3], m[4])
      gl.uniformMatrix3fv(sea.at('M'), false, M)
      gl.uniform1f(sea.at('cam'), cam)
      gl.uniform1f(sea.at('lens'), LENS)
      gl.uniform1f(sea.at('open'), open)
      gl.uniform1f(sea.at('all'), all)
      gl.uniform1f(sea.at('near'), calm ? all : smooth(0, 1, fly))
      gl.uniform1f(sea.at('t'), calm ? 20 : 20 + t)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    if (v < 0.02 || cam < -1.1 || show <= 0) return
    data.current ??= new Float32Array(EACH * TEAM.length * SIZE)
    const spread = w / h
    lay(data.current, { come: smooth(0, 1.35, v), wide: 1.5 - 0.5 * smooth(1.6, 2.4, v), tight, sx: clamp(spread * 0.8, 0.62, 1.5), sy: clamp(1.25 / spread, 0.86, 1.6), t: calm ? 0 : t })
    gl.enable(gl.DEPTH_TEST)
    gl.useProgram(bar.p)
    gl.bindBuffer(gl.ARRAY_BUFFER, points)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.current)
    gl.uniformMatrix3fv(bar.at('M'), false, M)
    gl.uniform1f(bar.at('cam'), cam)
    gl.uniform1f(bar.at('aspect'), w / h)
    gl.uniform1f(bar.at('lens'), LENS)
    gl.uniform3fv(bar.at('C'), COLORS)
    gl.uniform2f(bar.at('R'), W, H)
    gl.uniform1f(bar.at('deep'), deep)
    gl.uniform1f(bar.at('show'), show)
    gl.uniform1f(bar.at('tw'), calm ? 0 : said)
    const line = el.querySelector<HTMLElement>('.ga')!
    gl.uniform4f(bar.at('T'), W / 2, H / 2, (line.offsetWidth / 2) * q * 0.8, (line.offsetHeight / 2) * q * 0.7)
    gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0, EACH * TEAM.length - 1)
  })
  return (
    <>
      <canvas ref={canvas} className="lastart" aria-hidden="true" />
      <section className="gather" ref={words} data-mark="hq" style={{ height: `${TALL * 100}svh` }}>
        <div className="hold">
          <h2>
            <span className="ga">{a} </span>
            <span className="gb">
              {b[0]} <em>{b[1]}</em>
            </span>
          </h2>
        </div>
      </section>
      <section id="contact" className="finish" data-mark="hq">
        <div className="inner">{children}</div>
      </section>
    </>
  )
}
