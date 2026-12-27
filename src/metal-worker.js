import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  TorusKnotGeometry,
  ShaderMaterial,
  Mesh,
  Vector3,
  PlaneGeometry,
  Vector2,
} from "three";

// Reflection bands sample a virtual studio of soft boxes and copper panels.
const vertexShader = `varying vec3 n; varying vec3 p; varying vec2 v;
uniform float t;
void main(){
 v=uv;
 vec3 point=position+normal*(.026*sin(t*1.3+uv.x*31.416)+.035*cos(t+position.y*4.));
 n=normalMatrix*normal;
 p=(modelMatrix*vec4(point,1.)).xyz;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
}`;
const fragmentShader = `varying vec3 n; varying vec3 p; varying vec2 v;
uniform float t;
float light(float x,float a,float b,float f){f=max(f,.65*fwidth(x));return smoothstep(a-f,a+f,x)*(1.-smoothstep(b-f,b+f,x));}
void main(){
 vec3 N=normalize(n);
 vec3 r=reflect(vec3(.0,.0,-1.),N);
 float a=sin(r.x*3.4+r.z*2.+p.z*2.+t*.7);
 float h=r.y+.27*a+.12*sin(p.y*4.+r.z*3.-t*.55)+.055*cos(9.*r.x+t);
 float rim=pow(max(0.,1.-abs(N.z)),3.);
 vec3 copper=vec3(.94,.31,.075);
 vec3 c=vec3(.042,.022,.018)+copper*.14*(1.+r.x);
 c+=vec3(.84,.74,.64)*light(h,.25,.88,.028)*smoothstep(.2,.98,h);
 c+=vec3(1.,.93,.83)*light(h,.81,.89,.009);
 c+=vec3(.86,.76,.63)*light(h,.18,.22,.012)*(.56+.42*r.z);
 c+=copper*light(h,-1.3,-.4,.06)*(.8-.29*cos(r.z*5.));
 c+=vec3(1.,.56,.26)*light(h,-.68,-.58,.03);
 c+=vec3(.98,.88,.77)*light(r.x+.15*r.y+.06*a,-.88,-.78,.025);
 c+=vec3(.42,.32,.26)*light(r.z+.15*a,.77,.94,.06);
 c*=.57+.43*smoothstep(-1.,.65,p.z);
 c+=rim*vec3(1.12,.54,.26);
 c+=vec3(.65,.32,.15)*light(h,-.19,-.155,.02)*smoothstep(-.5,.8,r.x);
 // Compress only the bright reflections, retaining dark polished facets.
 vec3 peak=max(c-.66,0.);
 c=min(c,vec3(.66))+peak/(1.+2.85*peak);
 gl_FragColor=vec4(c,1.);
}`;
function sculpture(compact) {
  const rows = compact ? 320 : 448,
    sides = compact ? 96 : 112;
  const geo = new TorusKnotGeometry(1, 0.41, rows, sides, 2, 3);
  const { position, normal, uv } = geo.attributes;
  const point = new Vector3(),
    axis = new Vector3();
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i) * Math.PI * 2,
      v = uv.getY(i) * Math.PI * 2;
    const flute = Math.pow((1 + Math.cos(v * 10 + u * 20)) / 2, 3);
    const radius =
      0.055 * Math.sin(v * 3 + u * 8) + 0.052 * flute + 0.046 * Math.sin(u * 7);
    point
      .fromBufferAttribute(position, i)
      .addScaledVector(axis.fromBufferAttribute(normal, i), radius);
    position.setXYZ(i, point.x, point.y, point.z);
  }
  geo.computeVertexNormals();
  // The UV seam has duplicate vertices. Share the lighting across both edges.
  function stitch(i, j) {
    point
      .fromBufferAttribute(normal, i)
      .add(axis.fromBufferAttribute(normal, j))
      .normalize();
    normal.setXYZ(i, point.x, point.y, point.z);
    normal.setXYZ(j, point.x, point.y, point.z);
  }
  for (let i = 0; i < position.count; i += sides + 1) stitch(i, i + sides);
  for (let j = 0; j <= sides; j++) stitch(j, rows * (sides + 1) + j);
  return geo;
}

// Keep all tessellation, shader compilation and continuous rendering off the UI thread.
function renderScene(canvas, compact) {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !compact,
  });
  const world = new Scene(),
    camera = new OrthographicCamera(-2, 2, 2, -2, 0.1, 30);
  camera.position.z = 8;
  const uniforms = { t: { value: 0 }, cursor: { value: new Vector2() } };
  // A translucent reflection field keeps the paper grain visible beneath the knot.
  const surface = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
 varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.99,1.);}`,
      fragmentShader: `varying vec2 v;uniform float t;uniform vec2 cursor;
 void main(){
 vec2 q=v-.5-cursor*.08;
 float wave=sin(5.*q.x+2.*cos(4.*q.y+t*.32)+t*.21);
 float fold=cos(8.*q.y+1.3*wave+q.x*4.+t*.37);
 float field=sin(9.*length(q)+wave+fold);
 float band=smoothstep(.48,1.,field);
 vec3 shade=mix(vec3(.34,.063,.005),vec3(1.,.48,.12),band);
 gl_FragColor=vec4(shade,.19*(1.-smoothstep(.12,.45,length(q))));
 }`,
    }),
  );
  surface.frustumCulled = false;
  world.add(surface);
  const mesh = new Mesh(
    sculpture(compact),
    new ShaderMaterial({ vertexShader, fragmentShader, uniforms }),
  );
  world.add(mesh);
  let frame = 0,
    tx = 0,
    ty = 0,
    px = 0,
    py = 0,
    time = 0,
    last = 0,
    dirty = true,
    slow = 0,
    progress = 0,
    budget = compact ? 800 : 1152;
  let current = null,
    ready = false;
  function draw(now) {
    frame = 0;
    if (!current) return;
    const { diameter, dpr } = current;
    if (last && now - last < (compact ? 30 : 15)) {
      wake();
      return;
    }
    if (dirty) {
      dirty = false;
      const side = Math.min(
        budget,
        Math.ceil(diameter * Math.min(dpr * 1.35, 2.15)),
      );
      if (canvas.width !== side || canvas.height !== side)
        renderer.setSize(side, side, false);
    }
    const elapsed = last ? now - last : 0;
    slow =
      elapsed > (compact ? 46 : 34) && elapsed < 500
        ? slow + 1
        : Math.max(0, slow - 1);
    if (slow > 20 && budget > 512) {
      budget = Math.max(512, Math.floor(canvas.width * 0.84));
      dirty = true;
      slow = 0;
    }
    const dt = Math.min(0.05, elapsed / 1000);
    time += dt * 0.52;
    progress += (current.progress - progress) * (1 - Math.exp(-dt * 8));
    const follow = 1 - Math.exp(-dt * 3.6);
    last = now;
    uniforms.t.value = time + progress * 3;
    px += (tx - px) * follow;
    py += (ty - py) * follow;
    uniforms.cursor.value.set(px, py);
    mesh.rotation.set(
      0.38 + Math.sin(time * 0.38) * 0.13 + py * 0.22 + progress * 0.85,
      -0.32 + px * 0.28 + Math.sin(time * 0.28) * 0.19 + progress * 2.7,
      -0.58 + Math.sin(time * 0.24) * 0.15 + progress * 1.65,
    );
    renderer.render(world, camera);

    if (!ready) {
      postMessage("ready");
      ready = true;
    }
    wake();
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  return (state) => {
    if (!state) {
      current = null;
      last = 0;
      return;
    }
    if (state.kind === "pointer") {
      tx = state.x;
      ty = state.y;
      return;
    }
    dirty ||=
      !current ||
      current.diameter !== state.diameter ||
      current.dpr !== state.dpr;
    if (!current || current.hero !== state.hero || current.pin !== state.pin)
      progress = state.progress;
    current = state;
    wake();
  };
}
let update;
self.onmessage = ({ data }) => {
  if (data?.canvas) {
    update = renderScene(data.canvas, data.compact);
    return;
  }
  update(data);
};
