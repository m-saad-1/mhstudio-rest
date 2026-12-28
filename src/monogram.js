// Coordinates measured on the 1254px white monogram. All contours run clockwise.
// Adjacent segments share edges. One nonzero fill rasterizes the union only once.
const sections = [
  [
    [304, 459],
    [412, 542],
    [412, 862],
    [304, 862],
  ],
  [
    [412, 542],
    [506, 615],
    [624.5, 480],
    [624.5, 644],
    [512, 785],
    [412, 666],
  ],
  [
    [624.5, 353],
    [744.5, 283],
    [744.5, 862],
    [624.5, 862],
  ],
  [
    [744.5, 461],
    [950.5, 572],
    [950.5, 862],
    [840.5, 862],
    [840.5, 643],
    [744.5, 582],
  ],
];
export const monogramPath = sections
  .map((vertices) => "M" + vertices.map((v) => v.join(" ")).join("L") + "Z")
  .join("");
export const monogramBox = "304 283 646.5 579";
const tau = 2 * Math.PI;
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));
const mix = (a, b, t) => a + (b - a) * t;
const lerp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
/** @param {number[]} coordinates */
const point = ([x, y]) =>
  Math.round(x * 100) / 100 + " " + Math.round(y * 100) / 100;
const arc = (a, b, c, d, t) =>
  lerp(
    lerp(lerp(a, b, t), lerp(b, c, t), t),
    lerp(lerp(b, c, t), lerp(c, d, t), t),
    t,
  );

// Four tangent cubic quarters keep the orbit continuous across revolutions.
function orbit(phase) {
  const k = 0.55228475;
  const t = phase - Math.floor(phase);
  const [x, y] = arc([1, 0], [1, k], [k, 1], [0, 1], t);
  return [
    [x, y],
    [-y, x],
    [-x, -y],
    [y, -x],
  ][((Math.floor(phase) % 4) + 4) % 4];
}
function mass(t) {
  if (t < 2.5)
    return arc(
      [627, 572],
      [539, 540],
      [378, 680],
      [432, 732],
      ease((t - 1.47) / 1.03),
    );
  return arc(
    [432, 732],
    [655, 804],
    [805, 241],
    [764, 422],
    ease((t - 2.5) / 0.49),
  );
}
function dot(t, i, center) {
  const contact = ease((t - 0.43) / 0.32) * (1 - ease((t - 0.85) / 0.34));
  const gather = ease((t - 1.24) / 0.67);
  const pair = i % 2 ? 1 : -1;
  const angle =
    i -
    0.66 +
    1.21 * ease(t / 0.66) +
    1.08 * ease((t - 0.51) / 0.68) +
    3.3 * ease((t - 1.12) / 0.89) +
    pair * (0.059 * Math.sin(t * 7 + i) - 0.22 * contact);
  const [u, v] = orbit(angle);
  const r = (173 - 48 * contact + 7 * Math.sin(5 * t + i)) * (1 - gather);
  const radius =
    mix(i % 2 ? 68 : 87, 47, gather) +
    40 * ease((t - 2.04) / 0.36) -
    16 * ease((t - 2.5) / 0.37);
  return { x: center[0] + r * u, y: center[1] + r * v, radius };
}

// Narrow the neck at separation. Each cubic leaves its circle tangentially.
// The bridge collapses inside the union as soon as one circle contains the other.
function neck(a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    d = Math.hypot(dx, dy);
  const R = a.radius,
    r = b.radius;
  if (d <= Math.abs(R - r) + 1 || d >= 1.34 * (R + r)) return "";
  const phi = Math.atan2(dy, dx);
  const strength = ease((1.34 - d / (R + r)) / 0.52);
  const alpha = Math.acos(Math.min(1, Math.max(-1, (R - r) / d)));
  const contact = (x, y) =>
    Math.acos(Math.min(1, Math.max(-1, (x * x + d * d - y * y) / (2 * x * d))));
  const A = mix(contact(R, r), alpha, 0.57 * strength);
  const B = mix(contact(r, R), Math.PI - alpha, 0.57 * strength);
  const p = (o, angle) => [
    o.x + o.radius * Math.cos(angle),
    o.y + o.radius * Math.sin(angle),
  ];
  const handle = (p, angle, len) => [
    p[0] - len * Math.sin(angle),
    p[1] + len * Math.cos(angle),
  ];
  const u = p(a, phi - A),
    v = p(b, phi + Math.PI + B),
    w = p(b, phi + Math.PI - B),
    z = p(a, phi + A);
  const h = Math.min(
    Math.hypot(u[0] - v[0], u[1] - v[1]) * 0.44,
    Math.min(r, R) * 0.54,
    Math.min(R * Math.sin(A), r * Math.sin(B)) * 0.94,
  );
  return (
    "M" +
    point(u) +
    "C" +
    [handle(u, phi - A, h), handle(v, phi + Math.PI + B, -h), v]
      .map(point)
      .join(" ") +
    "L" +
    point(w) +
    "C" +
    [handle(w, phi + Math.PI - B, h), handle(z, phi + A, -h), z]
      .map(point)
      .join(" ") +
    "Z"
  );
}

// Each corner corresponds to one circular arc and a straight span of zero
// length. Spans extend as the arcs become fillets, then collapse to sharp joins.
function contour({ x, y, radius }, i, t) {
  const polygon = sections[i],
    n = polygon.length;
  const local = clamp((t - 2.5 - i * 0.07) / 0.49);
  const form = ease((local - 0.09) / 0.91);
  const rounding = 0.44 * (1 - ease((local - 0.52) / 0.48));
  const stretch = 0.42 * Math.sin(local * Math.PI);
  // Advance the centroids together while the individual corners resolve in sequence.
  // This prevents a fast first stem from breaking away from the liquid front.
  const spread = ease((t - 2.53) / 0.64);
  const [cx, cy] = [
    [358, 660],
    [518, 633],
    [684.5, 572],
    [847, 662],
  ][i];
  const morph = (a, b) => [
    mix(a[0], b[0], form) + (spread - form) * (cx - x),
    mix(a[1], b[1], form) + (spread - form) * (cy - y),
  ];
  const start = -Math.PI;
  const step = tau / n,
    tangent = (4 / 3) * Math.tan(step / 4);
  const circle = (angle, sign) => {
    const a = radius * (Math.cos(angle) - sign * tangent * Math.sin(angle));
    const b = radius * (Math.sin(angle) + sign * tangent * Math.cos(angle));
    return [
      x + a * (1 - stretch * 0.48) - b * stretch * 0.25,
      y + b * (1 + stretch),
    ];
  };
  let d = "";
  for (let j = 0; j < n; j++) {
    const v = polygon[j],
      prev = polygon[(j + n - 1) % n],
      next = polygon[(j + 1) % n];
    const angle = start + step * j;
    const u = lerp(v, prev, rounding),
      w = lerp(v, next, rounding);
    d +=
      (j ? "L" : "M") +
      point(morph(circle(angle, 0), u)) +
      "C" +
      point(morph(circle(angle, 1), lerp(u, v, 0.62))) +
      " " +
      point(morph(circle(angle + step, -1), lerp(w, v, 0.62))) +
      " " +
      point(morph(circle(angle + step, 0), w));
  }
  return d + "Z";
}
export function geometry(t) {
  const center = mass(t);
  const dots = sections.map((_, i) => dot(t, i, center));
  let bridges = "";
  if (t < 1.91)
    for (let i = 0; i < 4; i++)
      for (let j = i + 1; j < 4; j++) bridges += neck(dots[i], dots[j]);
  return { shape: dots.map((o, i) => contour(o, i, t)).join(""), bridges };
}
