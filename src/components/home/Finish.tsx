'use client'
import { type ReactNode, useRef } from 'react'
import { glow, type MarkName, MARKS } from '@/content/marks'
import { clamp, pace, useFrame, usePointer } from './draw'

const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255)
const COLORS = (Object.keys(MARKS) as MarkName[]).filter((m) => m !== 'backend').map(glow)
/** How far before the contact the circle starts to rise, in screens. The pixel logo is still standing then. */
const EARLY = 1.45

const VERT = `#version 300 es
void main(){ int i=gl_VertexID; gl_Position=vec4(i==1?3.:-1.,i==2?3.:-1.,0.,1.); }`
const FRAG = `#version 300 es
precision highp float; uniform vec2 R; uniform vec4 G; uniform vec3 P,C[${COLORS.length}]; uniform float D,s,t,wild; out vec4 o;
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
// How deep a dot sits in the circle: 0 at its edge, 1 where the dots have closed. The edge moves like the one after the white part.
float deep(vec2 p){ float W=R.x/D,x=p.x-W*.5,cy=G.x+G.y,d=p.y<cy?G.y-length(vec2(x,p.y-cy)):G.y-abs(x),u=p.x/max(W,900.),m=t*.16+G.x*.0016;
  d-=wild*G.w*(.13*sin(u*6.1+m*1.7)+.075*sin(u*13.7-m*2.3)+.035*sin(u*29.+m*3.)); return d/G.z+.18; }
vec3 pick(float n){ return C[int(n*${COLORS.length}.)%${COLORS.length}]; }
void main(){ vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D,b=floor(q/s-.5); float e=.5/D,A=0.; vec3 gold=vec3(.8667,.6941,.1647),c=gold;
  float all=0.,own=0.; vec3 tint=gold;
  for(int i=0;i<4;i++){ vec2 g=b+vec2(i&1,i>>1),m=(g+.5)*s; float v=deep(m),n=h1(g),f=length(q-m);
    if(v>=1.){ all=1.; continue; }
    float r=sqrt(max(v,0.))*s*.72; bool lit=v>0.&&v<.2&&n>.4;
    // Ahead of the edge a few loose dots already float up.
    if(v<=0.&&v>-.75){ float k=1.+v/.75; if(n<.3*k*k){ lit=true; r=s*.27*(.55+.45*sin(t*1.3+n*400.)); } }
    if(lit){ if(v>0.) r=max(r,s*.26); float a=1.-smoothstep(r-e,r+e,f); if(a>own){ own=a; tint=pick(h1(g+31.7)); } }
    else if(v>0.) all=max(all,1.-smoothstep(r-e,r+e,f)); }
  c=mix(gold,tint,own); A=max(all,own);
  // Inside, the fine dots of the white part. Rings of small dots travel outwards, and the pointer wakes the department colours.
  vec2 g=floor(q/s),m=(g+.5)*s; float v=deep(m); if(v>1.){ float f=length(q-m); c*=1.-.1*smoothstep(1.,1.5,v)*(1.-smoothstep(.9-e,.9+e,f)); float far=length(m-vec2(R.x/D*.5,G.x+G.w*.42)); float ring=smoothstep(.35,1.,cos(far*.0245-t*.55))*smoothstep(1.,2.2,v)*smoothstep(G.w*.1,G.w*.62,far);
    float r=s*.27*ring; c=mix(c,vec3(.0706),.2*step(.2,r)*(1.-smoothstep(r-e,r+e,f)));
    vec2 z=m-P.xy; float near=P.z*max(0.,1.-length(z)/(s*15.)),n=h1(g+7.3); r=s*.4*near*(.45+.55*n); c=mix(c,n>.8?vec3(1):pick(n*1.25),step(.3,r)*(1.-smoothstep(r-e,r+e,f))); }
  o=vec4(c*A,A); }`
const NAMES = ['R', 'G', 'P', 'C', 'D', 's', 't', 'wild'] as const

function start(c: HTMLCanvasElement) {
  const gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false })
  if (!gl) return null
  const u = {} as Record<(typeof NAMES)[number], WebGLUniformLocation | null>
  const make = () => {
    const p = gl.createProgram()!
    for (const [kind, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(kind)!
      gl.shaderSource(s, text)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'circle')
      gl.attachShader(p, s)
    }
    gl.linkProgram(p)
    gl.useProgram(p)
    gl.bindVertexArray(gl.createVertexArray())
    for (const n of NAMES) u[n] = gl.getUniformLocation(p, n)
    gl.uniform3fv(u.C, COLORS.flatMap(rgb))
  }
  make()
  c.addEventListener('webglcontextlost', (e) => e.preventDefault())
  c.addEventListener('webglcontextrestored', make)
  return { gl, u }
}

/** The contact, the end of the page. The gold circle of the first screen comes back, printed in dots, and this time it is full. */
export function Finish({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const section = useRef<HTMLElement>(null)
  const art = useRef<ReturnType<typeof start> | undefined>(undefined)
  const pointer = usePointer()
  useFrame(canvas, (cv, t, calm) => {
    if (!section.current) return
    if (art.current === undefined) {
      try {
        art.current = start(cv)
      } catch (error) {
        console.warn('The circle is off:', error)
        art.current = null
      }
      // Without the drawn circle the section is gold by itself.
      section.current.classList.toggle('plain', !art.current)
    }
    if (!art.current || art.current.gl.isContextLost()) return
    const { gl, u } = art.current
    const w = cv.clientWidth
    const h = cv.clientHeight
    const q = Math.min(devicePixelRatio || 1, 2) * pace.k
    const W = Math.max(1, Math.round(w * q))
    const H = Math.max(1, Math.round(h * q))
    if (cv.width !== W || cv.height !== H) {
      cv.width = W
      cv.height = H
    }
    gl.viewport(0, 0, W, H)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    const away = Math.max(0, section.current.getBoundingClientRect().top / h)
    const left = clamp(away / EARLY)
    if (left >= 1) return
    const m = pointer(cv, calm)
    const band = h * 0.155
    const full = Math.max(w * 0.64, w / 2 + band * 1.1)
    gl.uniform2f(u.R, W, H)
    gl.uniform1f(u.D, W / w)
    gl.uniform4f(u.G, h * (0.09 + (calm ? away : 1.06 * left ** 1.9)), full * (1 - 0.42 * left), band, h)
    gl.uniform1f(u.wild, 0.1 + 0.16 * left)
    gl.uniform1f(u.s, w < 700 ? 7 : 9)
    gl.uniform3f(u.P, m[0], m[1], m[2])
    gl.uniform1f(u.t, 20 + t)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  })
  return (
    <div className="last" data-end>
      <canvas ref={canvas} className="lastart" aria-hidden="true" />
      <section id="contact" className="finish" data-mark="hq" ref={section}>
        <noscript>
          <style>{'.finish{background:#ddb12a!important}.words i{opacity:1!important;filter:none!important;translate:none!important}'}</style>
        </noscript>
        <div className="inner">{children}</div>
      </section>
    </div>
  )
}
