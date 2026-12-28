import { gsap } from "gsap";
import { geometry } from "./monogram.js";

export function play(boot, arrive, finish) {
  const svg = boot.querySelector("svg");
  const [shape, bridges] = svg.querySelectorAll("path");
  const blur = svg.querySelector("feGaussianBlur");
  const group = svg.querySelector("g");
  const clock = { time: 0 };
  let filtering = false;
  function paint() {
    const t = clock.time;
    const frame = geometry(t);
    shape.setAttribute("d", frame.shape);
    bridges.setAttribute("d", frame.bridges);
    // Restrict the tiny directional blur to the two fastest passages.
    const speed = Math.max(
      0,
      1 - Math.abs(t - 1.53) / 0.26,
      1 - Math.abs(t - 2.68) / 0.16,
    );
    if (speed > 0) {
      if (!filtering) group.setAttribute("filter", "url(#mh-speed)");
      blur.setAttribute(
        "stdDeviation",
        t < 2 ? speed * 4 + " " + speed : speed + " " + speed * 5,
      );
    } else if (filtering) group.removeAttribute("filter");
    filtering = speed > 0;
  }
  const timeline = gsap.timeline({ onComplete: finish });
  timeline
    .to(clock, { time: 3.2, duration: 3.2, ease: "none", onUpdate: paint }, 0)
    // Exchange ink and ground at contact and release. Simultaneous crossfades
    // would pass through identical colors and briefly erase the contours.
    .set(boot, { color: "#b64010", backgroundColor: "#fff" }, 0.57)
    .set(boot, { color: "#fff", backgroundColor: "#b64010" }, 1.12)
    .to(
      boot,
      { backgroundColor: "#090909", duration: 0.32, ease: "power2.inOut" },
      2.47,
    )
    .to(svg, { scale: 1.022, duration: 0.21, ease: "power2.out" }, 3.05)
    .to(svg, { scale: 1, duration: 0.25, ease: "sine.inOut" }, 3.26)
    .call(arrive, [], 3.7)
    .to(boot, { yPercent: -100, duration: 0.7, ease: "power3.inOut" }, 3.7);
  return () => timeline.kill();
}
