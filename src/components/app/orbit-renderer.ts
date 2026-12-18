// A full-screen triangle covers only the globe. Intersect each viewing ray with
// the unit sphere, then shade the surface in camera space. No textures or meshes.
const vertex = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  gl_Position = vec4(uv, 0., 1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform vec3 pose;
uniform float density;
mat2 rot(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c,s,-s,c);
}
void main() {
  vec3 eye = vec3(0,0,4);
  vec3 ray = normalize(vec3(uv, -sqrt(15.)));
  float b = dot(eye,ray);
  float disc = b*b - 15.;
  vec3 n = normalize(eye - ray*(b+sqrt(max(0.,disc))));
  vec3 p = n;
  p.xy = rot(-.38 + pose.x)*p.xy;
  p.yz = rot(.28 + pose.y)*p.yz;
  p.xz = rot(pose.z)*p.xz;
  vec2 grid = vec2(atan(p.x,p.z),asin(clamp(p.y,-1.,1.))) * density / 3.141593;
  vec2 cell = abs(fract(grid+.5)-.5);
  float facing = max(0.,dot(-ray,n));
  float light = max(0.,dot(n,normalize(vec3(-.6,.86,.35))));
  float rim = pow(1.-facing,3.);
  float shine = pow(max(0.,dot(reflect(ray,n), normalize(vec3(-.55,.82,-.26)))),12.);
  float aa = min(.18, .25*length(fwidth(grid)));
  float dots = 1.-smoothstep(.145-aa,.145+aa,length(cell));
  float lines = 1.-smoothstep(.005,.075,min(cell.x,cell.y));
  float fade = smoothstep(.08,.5,facing)*smoothstep(.0,.22,length(p.xz));
  float silver = .025 + .11*light + .58*rim + .29*shine
    + fade*(dots*(.34+.6*light+.24*facing) + lines*.07);
  color = vec4(vec3(.96,.98,1.)*silver, smoothstep(0.,.022,disc)*.97);
}`;

export function mountGlobe(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: false, powerPreference: "low-power" });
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
  const tablet = window.innerWidth < 1024;
  const size = Math.round(canvas.clientWidth * Math.min(tablet ? 1.5 : 2, Math.max(1.5, devicePixelRatio)));
  canvas.width = canvas.height = size;
  gl.viewport(0, 0, size, size);
  gl.uniform1f(gl.getUniformLocation(program, "density"), tablet ? 42 : 56);
  return {
    draw(x: number, y: number, time: number) {
      gl.uniform3f(pose, x * .12, y * .15, time * .085 + x * .18);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.useProgram(null);
      gl.deleteProgram(program);
    },
  };
}
