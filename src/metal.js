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
float light(float x,float a,float b,float f){return smoothstep(a-f,a+f,x)*(1.-smoothstep(b-f,b+f,x));}
void main(){
 vec3 N=normalize(n);
 vec3 r=reflect(vec3(.0,.0,-1.),N);
 float a=sin(r.x*3.4+r.z*2.+p.z*2.+t*.7);
 float h=r.y+.27*a+.12*sin(p.y*4.+r.z*3.-t*.55)+.055*cos(9.*r.x+t);
 float rim=pow(1.-abs(N.z),3.);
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
 c+=rim*vec3(.91,.36,.12);
 gl_FragColor=vec4(c,1.);
}`;
function sculpture() {
  const geo = new TorusKnotGeometry(1, 0.41, 540, 112, 2, 3);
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
  return geo;
}
export function metal() {
  const slots = Array.from(document.querySelectorAll(".scene"));
  if (!slots.length) return () => {};
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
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
 gl_FragColor=vec4(shade,.19*(1.-smoothstep(.12,.6,length(q))));
 }`,
    }),
  );
  surface.frustumCulled = false;
  world.add(surface);
  const mesh = new Mesh(
    sculpture(),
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
    active = null,
    dirty = true,
    slow = 0,
    budget = 1750000;
  const visible = new Set();
  function draw(now) {
    frame = 0;
    if (document.hidden || !visible.size) return;
    const host = Array.from(visible).sort(
      (a, b) =>
        Math.abs(a.getBoundingClientRect().top) -
        Math.abs(b.getBoundingClientRect().top),
    )[0];
    const w = host.clientWidth,
      h = host.clientHeight,
      top = host.parentElement.getBoundingClientRect().top;
    const pin = host.closest(".pin"),
      hero = host.closest(".hero");
    const progress = pin
      ? Math.min(
          1,
          Math.max(
            0,
            -pin.parentElement.getBoundingClientRect().top / (h * 1.4),
          ),
        )
      : hero
        ? -top / h
        : 0;
    const size = hero
      ? Math.min(w * 0.57, h * 0.71)
      : Math.min(w * 0.79, h * 0.94);
    const diameter = w < 760 ? Math.min(w * 0.99, h * 0.59) : size;
    if (host !== active || dirty) {
      active?.classList.remove("live");
      host.append(renderer.domElement);
      host.classList.add("live");
      active = host;
      dirty = false;
      const scale = Math.min(
        devicePixelRatio,
        1.6,
        Math.sqrt(budget / (w * h)),
      );
      renderer.setSize(Math.round(w * scale), Math.round(h * scale), false);
      camera.left = (-2 * w) / diameter;
      camera.right = -camera.left;
      camera.top = (2 * h) / diameter;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
    }
    if (now - last > 33 && now - last < 500 && budget > 650000 && ++slow > 26) {
      budget *= 0.64;
      dirty = true;
      slow = 0;
    }
    time += Math.min(0.05, (now - last) / 1000);
    last = now;
    uniforms.t.value = time + progress * 3;
    px += (tx - px) * 0.065;
    py += (ty - py) * 0.065;
    uniforms.cursor.value.set(px, py);
    mesh.rotation.set(
      0.38 + Math.sin(time * 0.38) * 0.13 + py * 0.22 + progress * 0.85,
      -0.32 + px * 0.28 + Math.sin(time * 0.28) * 0.19 + progress * 2.7,
      -0.58 + Math.sin(time * 0.24) * 0.15 + progress * 1.65,
    );
    mesh.position.y = hero
      ? (-(w < 760 ? 0.025 : 0.095) * 4 * h) / diameter
      : 0;
    mesh.scale.setScalar(1 + progress * (pin ? 0.28 : 0.46));
    renderer.render(world, camera);
    frame = requestAnimationFrame(draw);
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  const obs = new IntersectionObserver((entries) => {
    for (const e of entries)
      e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
    wake();
  });
  slots.forEach((s) => obs.observe(s));
  function resize() {
    dirty = true;
    wake();
  }
  function move(e) {
    tx = e.clientX / innerWidth - 0.5;
    ty = e.clientY / innerHeight - 0.5;
  }
  addEventListener("pointermove", move);
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", wake);
  return () => {
    obs.disconnect();
    cancelAnimationFrame(frame);
    removeEventListener("resize", resize);
    removeEventListener("pointermove", move);
    document.removeEventListener("visibilitychange", wake);
    active?.classList.remove("live");
    renderer.domElement.remove();
    mesh.geometry.dispose();
    mesh.material.dispose();
    surface.geometry.dispose();
    surface.material.dispose();
    renderer.dispose();
  };
}
