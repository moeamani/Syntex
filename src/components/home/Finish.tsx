'use client'
import { type ReactNode, useRef } from 'react'
import { clamp, pace, smooth, useFrame, usePointer } from './draw'

const VERT = `#version 300 es
void main(){ int i=gl_VertexID; gl_Position=vec4(i==1?3.:-1.,i==2?3.:-1.,0.,1.); }`
const FRAG = `#version 300 es
precision highp float; uniform vec2 R,lean; uniform float on,t; out vec4 o;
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
void main(){ vec2 p=(gl_FragCoord.xy-.5*R)/R.y; vec3 c=sea(p*mix(1.16,1.,on),R.x/R.y); c+=(h2(gl_FragCoord.xy+7.)-.5)*.012; o=vec4(c*on,on); }`
const NAMES = ['R', 'lean', 'on', 't'] as const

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

/** The contact, the end of the page. The light comes up behind the finished logo while it leaves, and falls around the invitation. */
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
        console.warn('The light is off:', error)
        art.current = null
      }
    }
    if (!art.current || art.current.gl.isContextLost()) return
    const { gl, u } = art.current
    const w = cv.clientWidth
    const h = cv.clientHeight
    const q = Math.min(devicePixelRatio || 1, 1.5) * pace.k
    const W = Math.max(1, Math.round(w * q))
    const H = Math.max(1, Math.round(h * q))
    if (cv.width !== W || cv.height !== H) {
      cv.width = W
      cv.height = H
    }
    const on = smooth(0.4, 0.98, clamp(1 - section.current.getBoundingClientRect().top / h))
    const m = pointer(cv, calm)
    gl.viewport(0, 0, W, H)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    if (on <= 0) return
    gl.uniform2f(u.R, W, H)
    gl.uniform2f(u.lean, m[3], m[4])
    gl.uniform1f(u.on, on)
    gl.uniform1f(u.t, 20 + t)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  })
  return (
    <>
      <canvas ref={canvas} className="lastart" aria-hidden="true" />
      <section id="contact" className="finish" data-mark="hq" ref={section}>
        <div className="inner">{children}</div>
      </section>
    </>
  )
}
