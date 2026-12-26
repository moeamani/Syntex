'use client'
import { useRef } from 'react'
import type { MarkName } from '@/content/marks'
import { pace, smooth, useFrame, usePointer } from './draw'
import { partsOf } from './trail'

const FRAG = `#version 300 es
precision highp float; uniform vec2 V[40]; uniform int N[4]; uniform vec3 C[4]; uniform vec4 G[4]; uniform vec2 R,at; uniform float D,cam,t,burst,sc,top; out vec4 o;
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*37.); }
float poly(vec2 p,int a,int m){ float d=1e9,s=1.; int j=a+m-1; for(int i=a;i<a+m;i++){ vec2 e=V[j]-V[i],w=p-V[i]; vec2 b=w-e*clamp(dot(w,e)/max(dot(e,e),1e-4),0.,1.); d=min(d,dot(b,b)); bvec3 c=bvec3(p.y>=V[i].y,p.y<V[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s=-s; j=i; } return s*sqrt(d); }
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D, q=(p-at)/sc; float m=max(abs(q.x)*.72+abs(q.y),1e-3), z=.62/m, Z=z+cam;
  float side=(q.x>0.?0.:1.)+(q.y>0.?0.:2.), s=abs(q.x)*.72/m;
  float cells=s*26., px=.72*(abs(q.x)+abs(q.y))/(m*m*sc*D), fw=max(26.*px,1e-4), off=abs(fract(cells)-.5); float open_=1.-smoothstep(.16,.4,fw/D);
  float hair=1.-smoothstep(.35*D,.35*D+1.,off/fw); float r1=h2(vec2(floor(cells),side*7.+1.)), r2=h2(vec2(side*5.+3.,floor(cells)));
  float u=fract(Z*(.16+.2*r1)+r2*9.+t*.045); float run=smoothstep(0.,.03,u)*pow(1.-u,3.5)*step(.35,r2);
  float near=smoothstep(0.,.35,z)*(1.-smoothstep(1.6,5.,z));
  vec3 lit=vec3(0.); for(int i=0;i<4;i++) lit+=C[i]*G[i].x*exp(-abs(Z-G[i].y)*1.7);
  vec3 col=vec3(.0706)*(.6+.4*smoothstep(.1,1.,m)); col+=(vec3(.085,.083,.077)+vec3(.5,.48,.42)*run+lit*(.34+.9*run))*hair*open_*near;
  float rz=1.0664/(m*m*sc*D), ring=1.-smoothstep(.3*D,.3*D+1.,abs(fract(Z)-.5)/max(rz,1e-4)); col+=(vec3(.06)+lit*.4)*ring*near*(1.-smoothstep(.02,.12,rz/D));
  col+=lit*.045*near+vec3(1.,.93,.75)*(.5*exp(-m*m*2600.)+.09*exp(-m*9.));
  for(int i=3;i>=0;i--){ if(G[i].x<.004) continue; float d=poly(p,i*10,N[i]); col+=C[i]*exp(-max(d,0.)/(G[i].z*22.))*.16*G[i].x; col=mix(col,C[i],(1.-smoothstep(-.6/D,.6/D,d))*G[i].x); }
  // The light at the end: the lines themselves widen, from the middle out, until they close.
  float edge=burst*burst*2.6, k=clamp((edge-m)/(.12+edge*.55),0.,1.); float wide=k*.56; float on=max(1.-smoothstep(wide-fw,wide+fw*.2,off),smoothstep(.9,1.,k))*step(.0001,k); on=mix(k,on,open_);
  col+=vec3(1.,.9,.62)*burst*.45*exp(-max(m-edge*.4,0.)*2.4); col=mix(col,vec3(.961,.957,.937),on);
  col+=(h2(gl_FragCoord.xy+fract(t)*61.)-.5)*.012; float a=top>1.?smoothstep(0.,top,p.y):1.; o=vec4(col*a,a);
}`

/** What the flight passes, and how deep it stands. */
const GATES: [MarkName, number][] = [['frontend', 2.28], ['marketing', 3.78], ['design', 5.28], ['hq', 6.35]]
const LINES = [0.95, 2.45, 3.95]
const END = 7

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
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) ?? 'depth')
    gl.useProgram(p)
    gl.bindVertexArray(gl.createVertexArray())
    for (const k of ['V', 'N', 'C', 'G', 'R', 'at', 'D', 'cam', 't', 'burst', 'sc', 'top']) u[k] = gl.getUniformLocation(p, k)
  }
  make()
  c.addEventListener('webglcontextlost', (e) => e.preventDefault())
  c.addEventListener('webglcontextrestored', make)
  return { gl, u }
}

/** A flight through the shape of the logo. Lines of text come out of the depth, and the light at the end opens into the next section. */
export function Depth({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const art = useRef<ReturnType<typeof start> | undefined>(undefined)
  const soft = useRef<number | null>(null)
  const pointer = usePointer()
  const data = useRef({ v: new Float32Array(80), n: new Int32Array(4), c: new Float32Array(12), g: new Float32Array(16) })
  useFrame(ref, (el, t, calm) => {
    const cv = canvas.current
    if (!cv) return
    if (art.current === undefined) art.current = start(cv)
    const box = el.getBoundingClientRect()
    const want = -box.top / Math.max(1, box.height - innerHeight)
    soft.current = calm || soft.current === null || Math.abs(want - soft.current) > 0.4 ? want : soft.current + (want - soft.current) * 0.14
    const p = soft.current
    const cam = p * END
    const w = cv.clientWidth
    const h = cv.clientHeight
    const m = pointer(cv, calm)
    const burst = smooth(0.86, 1, p)
    el.dataset.lit = burst > 0.5 ? '1' : '0'
    el.dataset.mark = (GATES.find(([, z]) => z > cam) ?? GATES[GATES.length - 1])[0]
    el.querySelectorAll<HTMLElement>('p').forEach((line, i) => {
      const u = LINES[i] - cam
      // Slower while it can be read, faster on the way in and out.
      const d = 1 + u * (0.3 + 0.7 * Math.min(1, Math.abs(u) * 1.25))
      const a = u > 0 ? 1 - smooth(0.42, 1.15, u) : 1 - smooth(0.36, 0.66, -u)
      line.style.opacity = a.toFixed(3)
      line.style.visibility = a < 0.01 ? 'hidden' : 'visible'
      if (calm) {
        line.style.transform = `translateY(${(i % 2 ? 0.27 : -0.29) * h}px)`
        return
      }
      const k = 1 / Math.max(0.24, d)
      const blur = u > 0 ? Math.max(0, u - 0.36) * 9 : Math.max(0, -u - 0.28) * 34
      line.style.transform = `translate(${(-m[3] * 10 * k).toFixed(1)}px, ${((i % 2 ? 0.27 : -0.29) * h * k - m[4] * 8 * k).toFixed(1)}px) scale(${k.toFixed(4)})`
      line.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none'
    })
    if (!art.current) {
      cv.style.background = burst > 0.5 ? '#f5f4ef' : '#121212'
      return
    }
    const { gl, u } = art.current
    if (gl.isContextLost()) return
    const k = Math.min(1.5, devicePixelRatio || 1) * pace.k
    const W = Math.max(1, Math.round(w * k))
    const H = Math.max(1, Math.round(h * k))
    if (cv.width !== W || cv.height !== H) {
      cv.width = W
      cv.height = H
    }
    const { v, n, c, g } = data.current
    g.fill(0)
    const sc = Math.min(Math.max(w, h) * 0.5, Math.min(w, h) * 0.85)
    const ax = w / 2 + m[3] * w * 0.012
    const ay = h / 2 + m[4] * h * 0.014
    let at = 0
    for (const [name, z] of GATES) {
      const dz = z - cam
      if (dz < 0.12 || dz > 2.3 || at > 2) continue
      const s = (sc * 0.62) / 283 / dz * 0.62
      partsOf(name).forEach((part) => {
        part.solid.forEach(([x, y], j) => {
          v[(at * 10 + j) * 2] = ax + x * s
          v[(at * 10 + j) * 2 + 1] = ay + y * s
        })
        n[at] = part.solid.length
        c.set(part.color, at * 3)
        g.set([(1 - smooth(1.0, 2.3, dz)) * smooth(0.12, 0.34, dz) * (1 - burst), z, Math.min(5, 0.75 / dz + 0.5), 0], at * 4)
        at++
      })
    }
    gl.viewport(0, 0, W, H)
    gl.uniform2fv(u.V, v)
    gl.uniform1iv(u.N, n)
    gl.uniform3fv(u.C, c)
    gl.uniform4fv(u.G, g)
    gl.uniform2f(u.R, W / k, H / k)
    gl.uniform2f(u.at, ax, ay)
    gl.uniform1f(u.D, k)
    gl.uniform1f(u.cam, cam)
    gl.uniform1f(u.t, t)
    gl.uniform1f(u.burst, burst)
    gl.uniform1f(u.sc, sc)
    // Fades in over the first screen, so the two never meet in a line.
    gl.uniform1f(u.top, Math.max(0, Math.min(h * 0.55, box.top)))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  })
  return (
    <section className="depth" ref={ref} data-mark="frontend">
      <div className="hold">
        <canvas ref={canvas} aria-hidden="true" />
        {lines.map((l) => (
          <p key={l}>
            <span>{l}</span>
          </p>
        ))}
      </div>
    </section>
  )
}
