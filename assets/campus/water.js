// Only the visible strip of water runs here. Keep the source pixels and shore
// registration in the same coordinate system as the original campus artwork.
const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 triangle = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = vec2(triangle.x, 1.0 - triangle.y);
  gl_Position = vec4(2.0 * triangle - 1.0, 0.0, 1.0);
}`;
const fragment = `#version 300 es
precision highp float;
uniform float seconds;
uniform vec4 crop;
uniform bool night;
uniform sampler2D source;
in vec2 uv;
out vec4 color;
float sq(float x){ return x*x; }
float shore(float x) {
  const vec2 a[13] = vec2[](vec2(0,553),vec2(80,547),vec2(114,542),vec2(256,536),
  vec2(350,530),vec2(520,525),vec2(830,520),vec2(990,516),vec2(1210,512),
  vec2(1500,507),vec2(1540,506),vec2(1550,497),vec2(1945,496));
  for(int i=1;i<13;i++)if(x<a[i].x)return mix(a[i-1].y,a[i].y,(x-a[i-1].x)/(a[i].x-a[i-1].x));
  return 496.;
}
float beach(float x) {
  const vec2 a[11] = vec2[](vec2(0,711),vec2(147,730),vec2(333,750),vec2(610,765),
  vec2(840,771),vec2(1010,767),vec2(1210,750),vec2(1370,735),vec2(1540,712),
  vec2(1810,690),vec2(1945,660));
  for(int i=1;i<11;i++)if(x<a[i].x)return mix(a[i-1].y,a[i].y,(x-a[i-1].x)/(a[i].x-a[i-1].x));
  return 660.;
}
float boat(float x,float y) {
  if(x<1528. || x>1856.)return 1.;
  float u=y-500.;
  float hull=max(max(1535.-x,x-1849.),max(666.-.265*(x-1540.)-y,596.-y));
  float rig=min(abs(x-1674.+.164*u)-11.,min(abs(x-1674.+.468*u)-5.,abs(x-1674.-.256*u)-5.));
  return smoothstep(0.,8.,min(hull,rig));
}
void main() {
  vec2 tex = crop.xy + crop.zw * uv;
  vec2 p=tex*vec2(1942.,809.);
  float x=p.x,y=p.y,dist=beach(x)-y;
  float wet=smoothstep(0.,15.,y-shore(x))*smoothstep(-1.,21.,dist)*boat(x,y);
  if (wet<.001) discard;
  // Perspective projection onto the water plane. Independent gravity-wave
  // frequencies avoid a periodic seek, even when the profile text is hidden.
  float z=8./(.26+(y-490.)/319.);
  vec2 plane=vec2((x-971.)/911.,1.)*z;
  vec2 slope=vec2(0.);
  for(int i=0;i<12;i++){
    float k=2.+float(i)*.745;
    float angle=.88*sin(3.73*float(i)+.4);
    vec2 dir=vec2(sin(angle),cos(angle));
    float phase=.48*k*k*dot(dir,plane)+float(i)*2.44-seconds*(1.03*k+.11*sin(k));
    float bandwidth=clamp(1.25-.48*k*k*dir.y*z*z/14900.,0.,1.);
    slope+=sin(phase)*dir*(.59*bandwidth/sqrt(k));
  }
  vec3 base=textureLod(source,tex,0.).rgb;
  vec3 sky=textureLod(source,tex,3.45).rgb;
  float f=clamp(dot(slope,vec2(.26,.71)),-1.,1.);
  float spec=clamp(1.-sq((slope.y-.23+.28*slope.x)*1.35)-sq(.58*slope.x),0.,1.);
  float lamp=clamp((sky.r-sky.b*.52)*2.55,0.,1.);
  float sun=exp(-sq((x-1562.+.73*(y-495.))/117.));
  float lit=night?lamp:sun;
  float glare=lit*sq(spec)*(night?1.05:sq(spec));
  vec3 reflected=sky*(1.+.24*f)*(1.-(night?.30:.12)*lit);
  reflected+=max(0.,f)*vec3(.09,.12,.17);
  reflected+=glare*(night?vec3(.92,.56,.17):vec3(.79,.72,.64));
  if (night) reflected+=exp(-sq((x-1753.)/32.))*sq(spec)*.55;
  float wash=dist-19.-10.*sin(2.*seconds-.018*x)-3.*sin(.074*x+3.*seconds);
  float foam=clamp(1.-sq((wash+2.*slope.y)/5.),0.,1.)*clamp(.46+.69*slope.x,0.,1.);
  reflected+=.32*foam;
  color=vec4(mix(base,reflected,night?.79:.71),wet);
}`;

let gl, canvas, program, time, bounds, frame, active=false, elapsed=0, last=0, first=true;
const fail = () => {active=false; self.postMessage('fallback');};
function shader(type, text) {
  const s=gl.createShader(type);
  gl.shaderSource(s,text); gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s); gl.deleteShader(s);
}
function init(data){
  canvas=data.canvas;
  canvas.addEventListener('webglcontextlost', fail, {once:true});
  gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,depth:false,stencil:false,antialias:false});
  if(!gl || !self.requestAnimationFrame || gl.getParameter(gl.MAX_TEXTURE_SIZE)<3840)throw Error('Water surface unavailable');
  program=gl.createProgram();
  shader(gl.VERTEX_SHADER,vertex);shader(gl.FRAGMENT_SHADER,fragment);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  for(const dir of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,dir,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,data.picture);
  data.picture.close();gl.generateMipmap(gl.TEXTURE_2D);
  time=gl.getUniformLocation(program,'seconds');
  bounds=gl.getUniformLocation(program,'crop');
  gl.uniform1i(gl.getUniformLocation(program,'night'),data.night?1:0);
  if(gl.getError()!==gl.NO_ERROR) throw Error('Water texture unavailable');
}
function draw(now){
  if(!active)return;
  if(last)elapsed+=Math.min(.075,(now-last)*.001);
  last=now;
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(time,elapsed);
  gl.drawArrays(gl.TRIANGLES,0,3);
  if(first) {
    first=false;
    if(gl.getError()!==gl.NO_ERROR) return fail();
    self.postMessage('ready');
  }
  frame=requestAnimationFrame(draw);
}
self.onmessage=({data})=>{
  try{
    if(data.canvas)init(data);
    if(data.rect){
      const [x,y,w,h]=data.rect;
      canvas.width=Math.max(1,Math.round(3840*w));
      canvas.height=Math.max(1,Math.round(1600*h));
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform4f(bounds,x,y,w,h);
    }
    if(data.active!==undefined && active!==data.active) {
      active=data.active;last=0;
      if(active)frame=requestAnimationFrame(draw);
      else cancelAnimationFrame(frame);
    }
  }catch(error){console.info('Water video fallback',error.message);fail();}
};
