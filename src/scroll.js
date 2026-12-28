import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
/** @param {Document|Element} [root] */
const one = (s, root = document) => /** @type {any} */ (root.querySelector(s));
const all = (s, root = document) => Array.from(root.querySelectorAll(s));
function split(el, words = false) {
  let parts = el.textContent.split(words ? " " : "");
  el.setAttribute("aria-label", el.textContent);
  el.replaceChildren(
    ...parts.map((t) => {
      const s = document.createElement("span");
      s.textContent = t + (words ? " " : "");
      return s;
    }),
  );
  return el.children;
}
function choreograph() {
  const hero = one(".hero");
  if (hero) {
    gsap.to(".hero h1", {
      yPercent: -34,
      scale: 0.87,
      rotateX: 18,
      transformPerspective: 900,
      ease: "none",
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: 0.38,
      },
    });
    gsap.to(".hero", {
      backgroundColor: "#661d05",
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
    const belt = one(".ribbon>div");
    const tilt = gsap.quickTo(belt, "skewX", {
      duration: 0.42,
      ease: "power2.out",
    });
    gsap.to(belt, {
      xPercent: -32,
      ease: "none",
      scrollTrigger: {
        trigger: ".ribbon",
        start: "top bottom",
        end: "bottom top",
        scrub: 0.6,
        onUpdate: (self) =>
          tilt(gsap.utils.clamp(-11, 11, self.getVelocity() / -270)),
      },
    });
    const words = one(".reveal");
    gsap.from(split(words, true), {
      opacity: 0.28,
      stagger: 0.1,
      scrollTrigger: {
        trigger: words,
        start: "top 90%",
        end: "bottom 52%",
        scrub: true,
      },
    });
    const titles = all(".kinetic h2");
    const seq = gsap.timeline({
      scrollTrigger: {
        trigger: ".sequence",
        start: "top top",
        end: "bottom bottom",
        scrub: true,
      },
    });
    titles
      .slice(1)
      .forEach((el, i) =>
        seq
          .to(
            titles[i],
            { autoAlpha: 0, scale: 1.35, rotateX: 70, duration: 0.38 },
            i + 0.48,
          )
          .fromTo(
            el,
            { autoAlpha: 0, scale: 0.75, rotateX: -70 },
            { autoAlpha: 1, scale: 1, rotateX: 0, duration: 0.4 },
            i + 0.6,
          ),
      );
  }
  // Keep hover perspective and refraction independent of the outer-edge reveal.
  all(".selected .study").forEach((card, i) => {
    const side = i % 2 ? 1 : -1;
    const plate = one(".plate", card);
    const enter = gsap.timeline({
      scrollTrigger: {
        trigger: card,
        start: "top 98%",
        toggleActions: "play none none reset",
      },
      defaults: { ease: "power3.out" },
    });
    enter
      .fromTo(
        plate,
        {
          clipPath: side < 0 ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)",
          xPercent: side * 8,
        },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          xPercent: 0,
          duration: 1.18,
          ease: "power2.inOut",
        },
        0,
      )
      .from(
        one("img", plate),
        { scale: 1.13, xPercent: side * -5, duration: 1.58 },
        0.12,
      )
      .from(
        one(".caption", card),
        { xPercent: side * 5, opacity: 0, duration: 0.77 },
        0.58,
      );
  });
  for (const el of all(".study .plate,.philosophy .plate")) {
    if (el.closest(".selected")) continue;
    gsap.from(el, {
      clipPath: "inset(8% 0 28% 0)",
      scrollTrigger: {
        trigger: el,
        start: "top 100%",
        end: "center 72%",
        scrub: true,
      },
    });
    gsap.from(one("img", el), {
      scale: el.classList.contains("project-art") ? 1.045 : 1.17,
      ease: "none",
      scrollTrigger: {
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    });
  }
  if (one(".diagram")) {
    gsap.to(".diagram svg", {
      rotation: 210,
      ease: "none",
      scrollTrigger: {
        trigger: ".processGrid",
        start: "top center",
        end: "bottom center",
        scrub: true,
      },
    });
    all(".diagram ellipse").forEach((node, i) =>
      gsap.to(node, {
        attr: { ry: 110 - i * 10 },
        scrollTrigger: {
          trigger: ".processGrid",
          start: "top center",
          end: "bottom center",
          scrub: true,
        },
      }),
    );
  }
  gsap.from(".glass-logo", {
    yPercent: 28,
    scale: 0.94,
    ease: "power2.out",
    scrollTrigger: {
      trigger: "footer",
      start: "bottom 135%",
      end: "bottom bottom",
      scrub: true,
    },
  });
  if (one(".gallery"))
    ScrollTrigger.create({
      trigger: ".gallery",
      start: "top 80%",
      once: true,
      onEnter: demo,
    });
}
function demo() {
  gsap.fromTo(
    ".demo .plate",
    { yPercent: 25, clipPath: "inset(0 0 100% 0)" },
    {
      yPercent: 0,
      clipPath: "inset(0% 0% 0% 0%)",
      duration: 0.85,
      stagger: 0.13,
      overwrite: true,
    },
  );
  gsap.fromTo(
    ".demo img",
    { scale: 1.06, xPercent: -2 },
    {
      scale: 1,
      xPercent: 0,
      duration: 1.45,
      ease: "power3.out",
      overwrite: true,
    },
  );
}

export const begin = () => gsap.context(choreograph);
export const refresh = () => ScrollTrigger.refresh();
