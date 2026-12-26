export const POINTS_VERT = `#version 300 es
precision highp float; precision highp int;
in vec4 a0,n0,a1,n1,rr;
uniform mat4 M0,M1,P; uniform int k0,k1; uniform float t,m,size,dpr,still,gain,sw; uniform vec4 mo; uniform vec2 ex;
out vec3 vc; out float vb;

float ground(vec2 p){ float x=p.x,z=p.y; return 1.75*exp(-(x*x+z*z)*1.15)+.16*sin(x*2.1+1.)*cos(z*2.6)+.12*sin(x*3.7-z*2.2)+.3*exp(-((x-2.)*(x-2.)+(z+.8)*(z+.8))*1.4)+.34*exp(-((x+2.1)*(x+2.1)+(z-.5)*(z-.5))*1.2); }

/* What each form does on its own, and with e: how far it is opened (0 closed, 1 open). */
void fx(int k, inout vec3 p, inout float b, inout float g, vec4 n, float e){
  if(k==0){ b*=.7+.6*sin(t*1.3+rr.x*40.); }
  else if(k==1||k==2){ float u=n.x*.5+.5; float q=fract(u*2.-t*.11); b*=.62+1.5*pow(q,10.); if(k==1) p+=.035*vec3(sin(t*.7+u*30.),cos(t*.6+u*26.),sin(t*.5+u*22.)); }
  else if(k==5&&g<-.5){ float u=fract(rr.y+t*(.035+.03*rr.z)); float L=floor(rr.w*5.); float yy=(rr.x-.5)*3.6+.18*sin(t*.8+rr.z*30.+u*9.), zz=(fract(rr.x*17.)-.5)*2.2; float w=smoothstep(.42,.62,u);
    float x=mix(-3.4,1.05,u); if(u>.62){ float c=.085; x=floor(x/c)*c+(fract(rr.y*31.)-.5)*.05; }
    p=vec3(x,mix(yy,(L-2.)*.56+(fract(rr.x*41.)-.5)*.06,w),mix(zz,(fract(rr.x*23.)-.5)*.07+.45,w)); g=w; b*=mix(.55,1.,w)*smoothstep(0.,.08,u); }
  else if(k==6&&g<-.5){ float u=fract(rr.y+t*.045*(.6+rr.z)); float a=rr.x*6.2832+u*1.4; float r=3.3*(1.-u)*(1.-u)+.03; vec2 q=vec2(cos(a),sin(a)*.72)*r; p=vec3(q.x,ground(q)-.9,q.y); g=smoothstep(.25,.8,u); b*=smoothstep(0.,.15,u)*(.35+.8*u); }
  else if(k==7){ b*=.6+.8*pow(.5+.5*sin(atan(p.z,p.x)*2.+t*.5+rr.x),3.); }
  else if(k==11&&g<-.5){ float u=fract(rr.y+t*.07); p=mix(vec3(0.,0.,.1),p,u); p.z+=sin(u*3.1416)*.55; p.xy+=(rr.xw-.5)*.02; g=1.; b*=1.25*sin(u*3.1416); }
  else if(k==13){ b*=.6+.7*sin(t*1.1+rr.x*50.); }
  /* a screen taken apart: every block of the interface leaves the sheet by its own distance */
  else if(k==14){ float l=max(n.z,0.); p.z+=l*e*2.1; p.y+=.02*e*l*sin(t*.9+l*30.); b*=mix(1.,.62+.75*l,e); float s=fract(p.x*.16+p.y*.10-t*.07); b*=.86+.75*smoothstep(.93,1.,s); }
  /* a screen laid down: its blocks stand up as buildings */
  else if(k==15){ if(g<-.5){ float u=fract(rr.y+t*(.05+.05*rr.z)); p.y+=u*3.1; p.xz+=(rr.xw-.5)*.10*(1.-u*.6); g=1.; b*=(1.-u)*1.15*e; } else { p.y+=n.y*e*1.55; b*=mix(1.,.5+1.0*n.y,e)*(1.+.5*step(.985,fract(rr.x*7.+t*.12))); } }
  /* screens on a turning ring */
  else if(k==16){ p+=n.xyz*e*.75; }
  /* many answers to one question: strands that spread, or agree */
  else if(k==17){ float u=n.x*.5+.5; float o=smoothstep(0.,1.,u); p.y+=(n.y*1.75*o+.10*sin(u*9.+n.y*17.+t*.5)*o)*e; p.z+=n.z*1.2*o*e; float q=fract(u*1.4-t*.13+n.y*3.*e); b*=.5+1.3*pow(q,9.); b*=mix(.55,1.,e); g=mix(1.,g,smoothstep(.02,.4,e)); }
  /* the damaged panel: e is how severe the dent is */
  else if(k==18){ vec2 c=(p.xy-vec2(.18,-.05))*vec2(1.,1.12); float r2=dot(c,c), w=3.4-2.1*e; float dp=exp(-r2*w)*e; vec2 sl=2.*w*c*dp; p.z-=dp*1.35;
    float ct=abs(fract(dp*8.-t*.07)-.5)*2.; g=smoothstep(.06,.3,dp);
    float shine=exp(-pow(p.x+p.y*.35-(-4.5+9.*fract(t*.07)),2.)*2.2); float lit=clamp(dot(sl,vec2(-.55,.75)),-1.,1.4);
    b*=1.+.9*shine+1.1*lit; b+=g*(.10+.95*pow(ct,4.))*(.55+.45*e); }
}

float facing(mat4 M, vec3 n, vec3 w){ return dot(normalize(mat3(M)*n),normalize(vec3(0,0,7)-w)); }

void main(){
  vec3 p0=a0.xyz,p1=a1.xyz; float b0=a0.w,b1=a1.w,g0=n0.w,g1=n1.w; fx(k0,p0,b0,g0,n0,ex.x); fx(k1,p1,b1,g1,n1,ex.y);
  vec4 w0=M0*vec4(p0,1.), w1=M1*vec4(p1,1.);
  if((k0==3||k0==5)&&dot(n0.xyz,n0.xyz)>.1){ float f=facing(M0,n0.xyz,w0.xyz); b0*=smoothstep(-.12,.35,f); b0*=.8+1.5*pow(max(0.,1.-abs(p0.x-(-3.6+7.2*sw))*1.1),2.); }
  if((k1==3||k1==5)&&dot(n1.xyz,n1.xyz)>.1){ float f=facing(M1,n1.xyz,w1.xyz); b1*=smoothstep(-.12,.35,f); b1*=.8+1.5*pow(max(0.,1.-abs(p1.x-(-3.6+7.2*sw))*1.1),2.); }
  if(k0==16) b0*=.16+.95*smoothstep(-.3,.95,facing(M0,n0.xyz,w0.xyz));
  if(k1==16) b1*=.16+.95*smoothstep(-.3,.95,facing(M1,n1.xyz,w1.xyz));
  bool un=k0==1&&k1==2;
  float e=still>.5?step(.5,m):smoothstep(0.,1.,clamp(m*1.55-rr.x*.55,0.,1.));
  if(un&&still<.5) e=abs(n0.x-n1.x)<.012&&g1>.5?smoothstep(0.,1.,clamp(m*1.02-rr.x*.02,0.,1.)):smoothstep(.3+.3*rr.x,.7+.3*rr.x,m);
  vec3 p=mix(w0.xyz,w1.xyz,e); float arc=sin(e*3.14159)*(1.-still)*(un?.03:(k0==0&&k1==1)?.45:1.);
  p+=arc*vec3(sin(p.y*1.7+rr.y*6.)*.55,cos(p.x*1.3+rr.z*6.)*.5,sin(p.x*1.9+rr.w*6.)*.9);
  float b=mix(b0,b1,e)*(1.-.35*arc); if(still>.5) b*=abs(2.*m-1.);
  float g=clamp(mix(max(g0,0.),max(g1,0.),e)+arc*.75,0.,1.);
  vec4 c=vec4(p.xy,p.z-7.,1.); vec4 q=P*c; vec2 nd=q.xy/q.w-mo.xy; nd.x*=mo.w; float pd=length(nd); float push=mo.z*exp(-pd*pd*26.); q.xy+=normalize(nd+1e-5)*vec2(1./mo.w,1.)*push*.075*q.w;
  gl_Position=q; float ps=7./max(.8,-c.z); bool even=k1==3||k0==3||k1>=14||k0>=14;
  gl_PointSize=min(64.,max(1.,size*dpr*ps*mix(.75+.55*rr.y,1.,even?.8:0.)*(1.+.7*push)));
  float near=smoothstep(.5,1.6,-c.z);
  vb=clamp(b,0.,1.9)*gain*mix(1.,ps,.45)*(1.+push)*near; vc=mix(vec3(.93,.915,.86),vec3(.95,.735,.17),g);
}`

export const POINTS_FRAG = `#version 300 es
precision mediump float; in vec3 vc; in float vb; out vec4 o; void main(){ vec2 q=gl_PointCoord-.5; float d=1.-smoothstep(.28,.5,length(q)); o=vec4(vc*vb*d,1.); }`

export const QUAD_VERT = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`

export const BLUR_FRAG = `#version 300 es
precision highp float; uniform sampler2D s; uniform vec2 px,dir; uniform float md; out vec4 o;
void main(){ vec2 u=gl_FragCoord.xy*px; if(md<.5){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 d=vec2(float(i&1),float(i>>1))-.5; c+=texture(s,u+d*dir).rgb; } o=vec4(c*.25,1.); }
  else { vec3 c=texture(s,u).rgb*.227; float w[4]=float[4](.194,.1216,.054,.0162); for(int i=0;i<4;i++){ vec2 d=dir*(float(i)*1.35+1.2); c+=(texture(s,u+d).rgb+texture(s,u-d).rgb)*w[i]; } o=vec4(c,1.); } }`

/* The halftone field behind everything: eclipse (E,L), sun (G), pointer, then the points and their glow. */
export const FIELD_FRAG = `#version 300 es
precision highp float; uniform sampler2D s,b; uniform vec2 R; uniform float D,t,pitch,ht; uniform vec4 E,G,mo; uniform vec4 L; uniform float hu; out vec4 o;
vec3 tint(float a){ vec3 c[8]=vec3[8](vec3(.87,.51,.75),vec3(.48,.30,.60),vec3(.28,.53,.77),vec3(.37,.82,.96),vec3(.30,.77,.32),vec3(1.,.93,.36),vec3(1.,.71,.22),vec3(.96,.36,.16)); float x=clamp(a,0.,1.)*7.; int i=int(min(x,6.)); return mix(c[i],c[i+1],smoothstep(0.,1.,x-float(i))); }
float h1(float x){ return fract(sin(x*127.1+3.7)*43758.5453); } float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*37.); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec2 fc=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D; vec2 id=floor(fc/pitch), p=(id+.5)*pitch; vec2 uv=gl_FragCoord.xy/(R*D);
  float l=0.,soft=0.,dark=0.;
  if(E.w>.003){
    vec2 q=p-E.xy; float d=length(q)-E.z, a=atan(q.y,q.x), da=a-L.x; float lit=pow(.5+.5*cos(da),L.y)*E.w; float W=L.w*(lit*1.05+.02);
    float nz=vn(vec2(a*30.,t*.35))*.5+vn(p*.05+t*.2)*.5; float dd=d-W*.12+(nz-.5)*W*.55;
    l=(1.-smoothstep(.35,1.,abs(dd)/max(W,1.)))*(.55+.75*lit)*smoothstep(.02,.16,lit);
    l+=.42*lit*exp(-abs(d)/(W*1.5+2.))*(.5+nz);
    float yb=E.y+L.z*sqrt(max(E.z*E.z-(p.x-E.x)*(p.x-E.x),0.)), dv=L.z*(p.y-yb); float c1=h1(id.x),c2=h1(id.x+71.3);
    if(abs(p.x-E.x)<E.z*.97){ float al=atan(yb-E.y,p.x-E.x)-L.x; float lb=pow(.5+.5*cos(al),L.y)*E.w; float wb=L.w*(lb*1.05+.02);
      float ln=wb*(.5+2.7*pow(c1,5.)*(.65+.35*sin(t*(.5+c2)+c2*30.))); if(dv>0.&&dv<ln) l=max(l,(1.05-.75*dv/ln)*smoothstep(.03,.3,lb)*(.5+.5*step(.35,h2(id))));
      float li=wb*(.25+1.6*pow(c2,6.)*(.65+.35*sin(t*(.4+c1)+c1*40.))); if(dv<0.&&-dv<li) l=max(l,(.85-.8*-dv/li)*smoothstep(.03,.3,lb)*(.35+.65*step(.45,h2(id+9.)))); }
    l+=.34*E.w*exp(-abs(d)/(pitch*.6))*step(.6,h2(id+floor(t*.7+h2(id)*5.)));
    float hs=h2(id+vec2(floor(t*.9+h2(id*1.7)*9.),3.)); l+=E.w*step(.9965,hs)*exp(-abs(d)/(E.z*.34))*(.35+.65*lit)*1.1;
    vec2 q2=fc-E.xy; float d2=length(q2)-E.z, a2=atan(q2.y,q2.x), lt=pow(.5+.5*cos(a2-L.x),L.y*.8)*E.w;
    soft+=lt*step(0.,d2)*(.115*exp(-d2/(E.z*.42))*(.7+.6*vn(vec2(a2*22.,t*.12)))+.09*exp(-d2/(E.z*.06)))+lt*(1.-step(0.,d2))*.10*exp(d2/(E.z*.045)); dark=E.w*smoothstep(1.5,-1.5,d2);
  }
  if(G.w>.003){ vec2 q=(p-G.xy)/G.z; float r=length(q); float a=atan(q.y,q.x); float n=vn(p*.0065+vec2(t*.09,-t*.05)); float v=(1.-smoothstep(.12,1.,r))*(.42+.95*n)+.16*sin(r*26.-t*1.1+n*4.)*(1.-smoothstep(.3,1.05,r)); l+=max(v,0.)*G.w; soft+=.07*G.w*(1.-smoothstep(0.,1.15,length((fc-G.xy)/G.z))); }
  if(mo.z>.003){ float pd=length(p-mo.xy); l+=mo.z*.34*exp(-pd*pd/(2.*86.*86.))*(.55+.45*sin(pd*.09-t*4.)); }
  l=clamp(l,0.,1.35);
  vec2 g=(fract(fc/pitch)-.5)*pitch; float r4=pow(pow(abs(g.x),3.2)+pow(abs(g.y),3.2),1./3.2); float aa=.55/D;
  vec3 gold=vec3(.867,.694,.165); vec3 ink=gold;
  if(hu>.0&&E.w>.003){ vec2 q=p-E.xy; float a=1.-atan(q.y,q.x)/3.14159+.05*sin(t*.4); float out_=smoothstep(-.35,.6,(length(q)-E.z)/max(L.w,1.)); ink=mix(gold,tint(a)*1.12,hu*out_*(1.-smoothstep(.7,1.2,l))); }
  float rad=pitch*.39*sqrt(min(l,1.)); float dot1=(1.-smoothstep(rad-aa,rad+aa,r4))*step(.03,l);
  vec3 col=vec3(.0706)*(1.-.62*dark); vec2 vg=uv-.5; col*=1.-.35*dot(vg,vg);
  col+=mix(gold,ink,.5)*soft; col=mix(col,ink*(.36+.62*min(l,1.25))+vec3(.06,.045,.03)*smoothstep(.8,1.3,l),dot1);
  vec2 cu=vec2(p.x/R.x,1.-p.y/R.y); vec3 bl=texture(b,cu).rgb; float bm=max(bl.r,max(bl.g,bl.b)); float bh=bm*ht; float br=pitch*.36*sqrt(min(bh,1.)); float dot2=(1.-smoothstep(br-aa,br+aa,r4))*step(.035,bh)*(1.-dot1);
  col+=bl/max(bm,1e-3)*dot2*(.10+.5*min(bh,1.));
  vec3 pt=texture(s,uv).rgb+texture(b,uv).rgb*.42; float pm=max(pt.r,max(pt.g,pt.b)); col+=pt/max(pm,1e-4)*(1.-exp(-pm*1.3));
  col+=(h2(gl_FragCoord.xy+fract(t)*61.)-.5)*.014; o=vec4(col,1.);
}`
