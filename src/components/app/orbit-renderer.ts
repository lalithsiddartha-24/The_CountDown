// A single indexed parametric grid is reused by the pearl and four gimbals.
// Each instance has its own axis, machined profile and rate of precession.
const vertex = `#version 300 es
uniform vec2 grid;
uniform vec4 pose;
uniform float scale;
out vec3 point, normal;
out vec2 uv;
flat out int part;
const float tau = 6.2831853;
mat2 rot(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
void main() {
  part = gl_InstanceID;
  int stride = int(grid.x)+1;
  uv = vec2(gl_VertexID % stride,gl_VertexID / stride)/grid;
  float t=pose.z, s=pose.w;
  float a=tau*uv.x;
  vec3 axis=vec3(sin(a),cos(a),0.);
  vec3 up=vec3(0,0,1);
  float bank, tilt;
  if(part==0) {
    float lat=(uv.y-.5)*3.14159265;
    normal=axis*cos(lat)+up*sin(lat);
    point=normal*.704;
    tilt=.86+.3*sin(t*.33)+s*2.;
    bank=.38+t*.14+s*2.;
  } else {
    float b=tau*uv.y;
    vec2 q=vec2(cos(b),sin(b));
    vec2 edge=sign(q)*pow(abs(q),vec2(.42));
    vec2 width=part==4 ? vec2(.009) : vec2(.049,.068);
    if(part==2) width=vec2(.034,.048);
    vec2 n=sign(q)*pow(abs(q),vec2(1.58))/width;
    normal=normalize(axis*n.x+up*n.y);
    float radius=.62+float(part)*.215;
    point=axis*(radius+width.x*edge.x)+up*width.y*edge.y;
    tilt=part==1 ? .45+.38*sin(t*.48)+s*3. :
         part==2 ? 1.18+.36*sin(t*.51)+s*2.1 :
         part==3 ? -.92+.28*sin(t*.38)-s*2.85 : .59+.38*sin(t*.32)+s*4.;
    bank=part==1 ? -.58-t*.12 : part==2 ? .53+t*.18 :
         part==3 ? -.54-.18*sin(t*.25) : -.37+t*.13;
    bank+=s*(part==2 ? -1.6 : 1.3);
  }
  tilt+=pose.y*.34;
  bank+=pose.x*.26;
  point.yz=rot(tilt)*point.yz;
  normal.yz=rot(tilt)*normal.yz;
  point.xy=rot(bank)*point.xy;
  normal.xy=rot(bank)*normal.xy;
  point.xz=rot(pose.x*.48+s*1.7)*point.xz;
  normal.xz=rot(pose.x*.48+s*1.7)*normal.xz;
  float w=5.-point.z;
  gl_Position=vec4(point.xy*scale,-point.z*1.8,w);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 point, normal;
in vec2 uv;
flat in int part;
uniform vec4 pose;
uniform float elapsed;
out vec4 color;
float strip(float v, float width) { return 1.-smoothstep(0.,width,abs(v)); }
void main(){
  vec3 N=normalize(normal), V=normalize(vec3(0,0,5)-point);
  vec3 R=reflect(-V,N);
  float rim=pow(1.-abs(dot(N,V)),3.);
  float sky=dot(R,vec3(-.38,.82,.42));
  float softbox=strip(sky-.56,.28)+.72*strip(sky+.67,.12);
  float edge=strip(R.x-.32*R.z,.065)+strip(sky-.87,.04);
  float metal=.083+.24*max(0.,N.y)+.6*softbox+.84*edge+.46*rim;
  vec3 blue=vec3(.12,.64,1.);
  vec3 silver=vec3(.92,.96,1.);
  vec3 c;
  if(part==0) {
    float a=uv.x+pose.z*.037;
    vec2 p=vec2(a,uv.y)*vec2(112.,56.);
    float d=length(fract(p)-.5);
    float aa=min(.24,length(fwidth(p))*.29);
    float dots=1.-smoothstep(.18-aa,.18+aa,d);
    float wave=strip(uv.y-.5-.12*sin(a*12.566+pose.z),.16);
    float key=max(0.,dot(N,normalize(vec3(-.5,.8,.48))));
    c=silver*(.023+.16*metal+.47*rim+key*.13+(.32+key*.53)*dots);
    c+=blue*wave*(.18+.66*dots);
  } else {
    float spin=uv.x+pose.z*(part==3 ? .025 : -.044);
    float lane=abs(cos(uv.y*6.2831853));
    float inset=1.-smoothstep(.04,.12,lane);
    float tick=strip(fract(spin*96.)-.5,.14);
    float band=1.-smoothstep(.23,.37,lane);
    float facet=.52+.48*abs(sin(uv.y*6.2831853));
    c=silver*metal*facet;
    c*=.78+.22*smoothstep(-.6,.8,point.z);
    if(part==3) {
      c=mix(c,silver*(.055+.58*tick),band);
      if(elapsed>=0. && uv.x<elapsed) c=mix(c,blue,band);
      if(elapsed<0.) c+=blue*band*strip(fract(spin*3.)-.5,.24);
    }
    if(part==2) c=mix(c,blue*(.65+.55*strip(fract(spin*6.)-.5,.3)),inset);
    if(part==1) c*=.65+.35*smoothstep(.01,.05,fract(spin*24.));
    if(part==4) c+=silver*.24;
  }
  color=vec4(c,1.);
}`;

export function mountGlobe(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: true, powerPreference: "low-power" });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) { gl.deleteProgram(program); return; }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const pose = gl.getUniformLocation(program, "pose");
  const progress = gl.getUniformLocation(program, "elapsed");
  const scale = gl.getUniformLocation(program, "scale");
  const small = canvas.clientWidth < 400;
  const cols = small ? 96 : 160, rows = small ? 24 : 32;
  const indices = new Uint16Array(cols * rows * 6);
  let k = 0;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * (cols + 1) + i, b = a + cols + 1;
      indices.set([a, b, a+1, b, b+1, a+1], k);
      k += 6;
    }
  }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  gl.uniform2f(gl.getUniformLocation(program, "grid"), cols, rows);
  gl.enable(gl.DEPTH_TEST);
  const resize = () => {
    const size = Math.min(960, Math.round(canvas.clientWidth * Math.min(2, Math.max(1.35, devicePixelRatio))));
    if (size && size !== canvas.width) {
      canvas.width = canvas.height = size;
      gl.viewport(0, 0, size, size);
    }
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  return {
    draw(x: number, y: number, time: number, scroll: number, elapsed: number) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(pose, x, y, time, scroll);
      gl.uniform1f(progress, elapsed);
      gl.uniform1f(scale, 3.02 + .15 * Math.sin(scroll * Math.PI));
      gl.drawElementsInstanced(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0, 5);
    },
    dispose() {
      observer.disconnect();
      gl.deleteBuffer(buffer);
      gl.useProgram(null);
      gl.deleteProgram(program);
    },
  };
}
