// One neutral displacement map, applied directly to the hovered source image.
export function refraction(firstEvent) {
  const map = document.createElement("canvas");
  const side = 192;
  map.width = map.height = side;
  const c = map.getContext("2d"),
    data = c.createImageData(side, side);
  for (let i = 0; i < side * side; i++) {
    const x = (((i % side) + 0.5) / side) * 2 - 1,
      y = ((Math.floor(i / side) + 0.5) / side) * 2 - 1;
    const r = Math.hypot(x, y),
      mask = Math.max(0, 1 - r) ** 2;
    const wave = mask * (1.1 + 2.6 * Math.sin(r * 16)),
      twist = mask * 1.7;
    data.data.set(
      [
        Math.round(128 + 160 * (wave * x - twist * y)),
        Math.round(128 + 160 * (wave * y + twist * x)),
        128,
        255,
      ],
      i * 4,
    );
  }
  c.putImageData(data, 0, 0);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText =
    "position:absolute;pointer-events:none;width:0;height:0;overflow:hidden";
  svg.innerHTML = `<defs><filter id="liquid-hover" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
 <feFlood flood-color="#808080" result="neutral"/>
 <feImage href="${map.toDataURL()}" width="192" height="192" result="lens"/>
 <feComposite in="lens" in2="neutral" operator="over" result="field"/>
 <feDisplacementMap in="SourceGraphic" in2="field" xChannelSelector="R" yChannelSelector="G" scale="0"/>
 </filter></defs>`;
  document.body.append(svg);
  const lens = svg.querySelector("feImage"),
    warp = svg.querySelector("feDisplacementMap");
  let active = null,
    frame = 0,
    x = 0,
    y = 0,
    px = 0,
    py = 0,
    power = 0,
    target = 0,
    diameter = 0;
  function clear() {
    active?.classList.remove("refracted");
    active = null;
    power = 0;
  }
  function step(t) {
    frame = 0;
    if (!active) return;
    power += (target - power) * 0.16;
    px += (x - px) * 0.32;
    py += (y - py) * 0.32;
    if (!target && power < 0.012) {
      clear();
      return;
    }
    const size = diameter * (1 + 0.07 * Math.sin(t * 0.004));
    lens.setAttribute("width", String(size));
    lens.setAttribute("height", String(size));
    lens.setAttribute("x", String(px - size / 2));
    lens.setAttribute("y", String(py - size / 2));
    warp.setAttribute("scale", String(size * 0.23 * power));
    frame = requestAnimationFrame(step);
  }
  function leave() {
    target = 0;
  }
  let clientX, clientY;
  function move(e) {
    if (e.pointerType === "touch") return;
    clientX = e.clientX;
    clientY = e.clientY;
    locate(e.target.closest("img"));
  }
  function restore() {
    if (clientX != null)
      locate(document.elementFromPoint(clientX, clientY)?.closest("img"));
  }
  function locate(img) {
    if (!img || img.closest(".viewer") || !img.complete) {
      leave();
      return;
    }
    const rect = img.getBoundingClientRect();
    x = ((clientX - rect.left) * img.offsetWidth) / rect.width;
    y = ((clientY - rect.top) * img.offsetHeight) / rect.height;
    if (active !== img) {
      clear();
      active = img;
      px = x;
      py = y;
      diameter = Math.min(365, img.offsetWidth * 0.84, img.offsetHeight * 0.94);
      warp.setAttribute("scale", "0");
      img.classList.add("refracted");
    }
    target = 1;
    if (!frame) frame = requestAnimationFrame(step);
  }
  // The edge reveal can bring a photo under a stationary pointer.
  move(firstEvent);
  document.addEventListener("pointerover", move);
  document.addEventListener("pointermove", move);
  document.addEventListener("pointerleave", leave);
  document.addEventListener("scroll", leave, true);
  document.addEventListener("scrollend", restore, true);
  return () => {
    cancelAnimationFrame(frame);
    clear();
    svg.remove();
    document.removeEventListener("pointerover", move);
    document.removeEventListener("pointermove", move);
    document.removeEventListener("pointerleave", leave);
    document.removeEventListener("scroll", leave, true);
    document.removeEventListener("scrollend", restore, true);
  };
}
