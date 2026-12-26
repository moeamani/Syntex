'use client'
import { type ReactNode, useRef } from 'react'
import { clamp, pace, smooth, useFrame, usePointer } from './draw'
import { Mark } from './Mark'

const VERT = `#version 300 es
void main(){ int i=gl_VertexID; gl_Position=vec4(i==1?3.:-1.,i==2?3.:-1.,0.,1.); }`
const FRAG = `#version 300 es
precision highp float; uniform vec2 R,lean; uniform vec4 K; uniform vec3 P; uniform float D,on,t,round_; out vec4 o;
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float box(vec2 q,vec2 b,float r){ vec2 d=abs(q)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
// From the page's black through gold to the white heart of the light.
vec3 ramp(float i){ vec3 c=mix(vec3(.0706),vec3(.37,.245,.025),smoothstep(0.,.42,i)); c=mix(c,vec3(.867,.694,.165),smoothstep(.22,.98,i)); return mix(c,vec3(1.,.962,.82),smoothstep(.86,2.1,i)); }
// The lamps on both sides of the card, at height y. ax is how far outside its edge.
float sides(float y,float ax,float s,float h){ float far=max(ax,0.)/h; float mid=-.03+lean.y*.05+.018*sin(t*.42+s*1.7); float w=(.205-.075*smoothstep(0.,.75,far)+.014*sin(t*.6+s*2.4))*mix(.25,1.,on);
  float v=(y/h-mid)/w; return (1.75*exp(-v*v*1.15)*(.78+.22*smoothstep(.0,.3,far))+.4*exp(-v*v*.17))*(1.+.22*s*lean.x)*smoothstep(-.4,.0,ax/h); }
void main(){ vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D,q=p-K.xy; float h=K.w*2.,d=box(q,K.zw,round_),ax=abs(q.x)-K.z,s=sign(q.x),v=q.y/h+.5; vec2 S=R/D;
  // Behind the card: the two lamps, and a wide glow over its top.
  float roof=exp(-pow((v+.1)/.2,2.))*exp(-pow(abs(q.x)/(K.z*1.),4.))*(.62+.05*sin(t*.5)); roof*=1.-.45*exp(-pow(q.x/(h*.14),2.)-pow(v/.1,2.));
  float i=sides(q.y,ax,s,h)+roof+.09*exp(-dot(q/K.zw,q/K.zw)*.33); vec3 c=ramp(i*on);
  // The card: glass that is lit from above and catches the lamps at its sides.
  float lit=1.9*exp(-pow(max(v,0.)/.2,1.02))*mix(.72,1.,exp(-pow(q.x/(K.z*1.02),4.)))*(.97+.03*sin(t*.7));
  float in_=max(-ax,0.)/h; float frost=sides(q.y,0.,s,h)*.6*exp(-pow(in_/.034,.9))+.13*exp(-max(-d,0.)/(h*.055));
  float near=exp(-dot(p-P.xy,p-P.xy)/(h*h*.075))*P.z; vec3 g=ramp((lit+frost+near*.13)*on)-vec3(.012)*smoothstep(.3,.8,v);
  // Fine dents in the glass, each with a lit upper edge.
  float st=clamp(h*.045,15.,25.); vec2 e=(fract(q/st)-.5)*st; float r=length(e),dent=1.-smoothstep(1.6,2.5,r); float up=smoothstep(.2,-1.5,e.y); float where=smoothstep(.03,.1,v)*(1.-smoothstep(.3,.62,v))*exp(-pow(q.x/(K.z*.84),6.));
  float wave=.62+.38*sin(q.x*.011-t*.9+sin(q.y*.02)*1.5); g+=dent*(up*vec3(1.,.93,.7)*.85-(1.-up)*.2)*(where*wave*(.35+.65*min(lit,1.))+near*.55*smoothstep(.03,.1,v))*on;
  float line=1.-smoothstep(.2,1.5,abs(d+.7)); g+=line*vec3(1.,.93,.7)*(.09+.5*exp(-max(v,0.)*3.4)+.2*sides(q.y,0.,s,h)*step(-3.,ax))*on;
  c=mix(c,g,(1.-smoothstep(-.6/D,.6/D,d))*smoothstep(0.,.35,on)); c+=(h2(gl_FragCoord.xy)-.5)*.014; float A=smoothstep(0.,.12,on); o=vec4(c*A,A); }`
const NAMES = ['R', 'lean', 'K', 'P', 'D', 'on', 't', 'round_'] as const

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
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'light')
      gl.attachShader(p, s)
    }
    gl.linkProgram(p)
    gl.useProgram(p)
    gl.bindVertexArray(gl.createVertexArray())
    for (const n of NAMES) u[n] = gl.getUniformLocation(p, n)
  }
  make()
  c.addEventListener('webglcontextlost', (e) => e.preventDefault())
  c.addEventListener('webglcontextrestored', make)
  return { gl, u }
}

/** The contact, the end of the page: a card of dark glass, lit from above, with two lamps behind it. */
export function Finish({ children, below }: { children: ReactNode; below: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const section = useRef<HTMLElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const art = useRef<ReturnType<typeof start> | undefined>(undefined)
  const pointer = usePointer()
  useFrame(canvas, (cv, t, calm) => {
    if (!section.current || !card.current) return
    if (art.current === undefined) {
      try {
        art.current = start(cv)
      } catch (error) {
        console.warn('The light is off:', error)
        art.current = null
      }
      // Without the drawn light the card brings its own.
      section.current.classList.toggle('plain', !art.current)
    }
    if (!art.current || art.current.gl.isContextLost()) return
    const { gl, u } = art.current
    const w = cv.clientWidth
    const h = cv.clientHeight
    const q = Math.min(devicePixelRatio || 1, 1.75) * pace.k
    const W = Math.max(1, Math.round(w * q))
    const H = Math.max(1, Math.round(h * q))
    if (cv.width !== W || cv.height !== H) {
      cv.width = W
      cv.height = H
    }
    const on = smooth(0.38, 0.97, clamp(1 - section.current.getBoundingClientRect().top / h))
    const m = pointer(cv, calm)
    gl.viewport(0, 0, W, H)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    if (on <= 0) return
    const home = cv.getBoundingClientRect()
    const box = card.current.getBoundingClientRect()
    gl.uniform2f(u.R, W, H)
    gl.uniform1f(u.D, q)
    gl.uniform4f(u.K, box.left - home.left + box.width / 2, box.top - home.top + box.height / 2, box.width / 2, box.height / 2)
    gl.uniform1f(u.round_, parseFloat(getComputedStyle(card.current).borderTopLeftRadius))
    gl.uniform3f(u.P, m[0], m[1], m[2])
    gl.uniform2f(u.lean, m[3], m[4])
    gl.uniform1f(u.on, on)
    gl.uniform1f(u.t, 20 + t)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  })
  return (
    <>
      <canvas ref={canvas} className="lastart" aria-hidden="true" />
      <section id="contact" className="finish" data-mark="hq" ref={section}>
        <div className="inner">
          <div className="card" ref={card}>
            <span className="badge" aria-hidden="true">
              <Mark name="hq" />
            </span>
            {children}
          </div>
          {below}
        </div>
      </section>
    </>
  )
}
