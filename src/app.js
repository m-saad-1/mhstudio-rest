import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { refraction } from "./refraction.js";
import { metal } from "./metal.js";
gsap.registerPlugin(ScrollTrigger);
/** @param {Document|Element} [root] */
const one = (s, root = document) => /** @type {any} */ (root.querySelector(s));
const all = (s, root = document) => Array.from(root.querySelectorAll(s));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const fine = matchMedia("(hover:hover) and (pointer:fine)");
let paused = reduced.matches;
try {
  paused ||= localStorage.motion === "off";
} catch {}
const motion = one("#motion");
let dispose = () => {};
function applyMotion() {
  document.documentElement.classList.toggle("paused", paused);
  motion.textContent = paused ? "Enable motion" : "Pause motion";
  dispose();
  if (paused) {
    dispose = () => {};
    return;
  }
  let stopMetal = () => {},
    stopImage = () => {};
  if (document.createElement("canvas").getContext("webgl2")) {
    try {
      stopMetal = metal();
    } catch (e) {
      console.warn("Using still artwork", e);
    }
  }
  if (fine.matches) stopImage = refraction();
  const stopTrail = fine.matches ? trail() : () => {};
  const ctx = gsap.context(choreograph);
  dispose = () => {
    ctx.revert();
    stopMetal();
    stopImage();
    stopTrail();
  };
}
motion.onclick = () => {
  paused = !paused;
  try {
    localStorage.motion = paused ? "off" : "on";
  } catch {}
  applyMotion();
};
reduced.onchange = () => {
  paused = reduced.matches;
  applyMotion();
};

function trail() {
  const canvas = one("#trail"),
    c = canvas.getContext("2d"),
    tag = one("#cursor");
  let points = [],
    frame = 0,
    last;
  function size() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  }
  size();
  function paint() {
    c.clearRect(0, 0, canvas.width, canvas.height);
    points = points.filter((p) => p.life > 0.025);
    for (const p of points) {
      p.x += p.vx;
      p.y += p.vy;
      p.vx = 0.94 * p.vx + Math.sin(p.y * 0.04 + p.life * 4) * 0.49;
      p.vy = 0.94 * p.vy + Math.cos(p.x * 0.045 + p.life * 5) * 0.32;
      p.life *= 0.91;
      p.vy -= 0.032;
      const r = p.r * (0.42 + 0.58 * Math.sin(p.life * 2.7)),
        g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      g.addColorStop(0, "rgba(255,163,99," + 0.26 * p.life + ")");
      g.addColorStop(0.52, "rgba(227,78,12," + 0.15 * p.life + ")");
      g.addColorStop(1, "rgba(185,51,8,0)");
      c.fillStyle = g;
      c.fillRect(p.x - r, p.y - r, r * 2, r * 2);
    }
    frame = points.length ? requestAnimationFrame(paint) : 0;
  }
  function move(e) {
    const x = e.clientX,
      y = e.clientY;
    const dx = x - (last?.x ?? x),
      dy = y - (last?.y ?? y),
      speed = Math.hypot(dx, dy);
    if (speed > 1 && speed < 180) {
      const n = Math.min(9, Math.ceil(speed / 6));
      for (let i = 0; i < n; i++)
        points.push({
          x: x - (dx * i) / n,
          y: y - (dy * i) / n,
          vx: dx * 0.045,
          vy: dy * 0.045,
          r: Math.min(32, 9 + speed * 0.48),
          life: 1,
        });
      points = points.slice(-100);
      if (!frame) frame = requestAnimationFrame(paint);
    }
    last = { x, y };
    tag.textContent = e.target.closest(".study")
      ? "View"
      : e.target.closest(".gallery")
        ? "Open"
        : e.target.closest("[data-cursor]")?.dataset.cursor || "";
    tag.classList.toggle("target", !!e.target.closest("a,button,summary"));
    tag.style.transform = "translate3d(" + x + "px," + y + "px,0)";
    tag.classList.add("tracking");
  }
  function hide() {
    tag.classList.remove("tracking");
    tag.textContent = "";
    last = null;
  }
  addEventListener("pointermove", move);
  addEventListener("resize", size);
  addEventListener("scroll", hide);
  document.addEventListener("pointerleave", hide);
  return () => {
    removeEventListener("pointermove", move);
    removeEventListener("resize", size);
    removeEventListener("scroll", hide);
    document.removeEventListener("pointerleave", hide);
    cancelAnimationFrame(frame);
    hide();
    size();
  };
}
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
      yPercent: -44,
      scale: 0.87,
      rotateX: 25,
      transformPerspective: 900,
      ease: "none",
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: true,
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
  for (const el of all(".study .plate,.philosophy .plate")) {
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
  gsap.from(".end .word", {
    yPercent: 80,
    skewX: -8,
    scrollTrigger: {
      trigger: "footer",
      start: "bottom 140%",
      end: "bottom bottom",
      scrub: true,
    },
  });
  if (one(".title"))
    gsap.from(".title h1", {
      clipPath: "inset(0 0 100% 0)",
      y: 32,
      duration: 0.8,
      ease: "power3.out",
      clearProps: "all",
    });
  if (one(".gallery"))
    ScrollTrigger.create({
      trigger: ".gallery",
      start: "top 80%",
      once: true,
      onEnter: demo,
    });
}
async function opening() {
  document.documentElement.classList.remove("booting");
  one("#boot")?.remove();
  if (!one(".hero") || paused || scrollY > 50) return;
  let first = true;
  try {
    first = !sessionStorage.seen;
    sessionStorage.seen = "1";
  } catch {}
  const tl = gsap.timeline({ defaults: { ease: "power3.out" }, paused: true });
  const chars = split(one("h1 .word"));
  let loader;
  if (first) {
    loader = document.createElement("div");
    loader.className = "loader";
    loader.setAttribute("aria-hidden", "true");
    loader.append(
      one(".mark").cloneNode(true),
      document.createElement("strong"),
    );
    document.body.append(loader);
    const mark = one("svg", loader),
      counter = one("strong", loader);
    const pieces = [0, 1, 2].map((i) => {
      let piece = mark.cloneNode(true);
      piece.style.position = "absolute";
      piece.style.clipPath =
        "inset(0 " + (2 - i) * 33.33 + "% 0 " + i * 33.33 + "%)";
      loader.append(piece);
      return piece;
    });
    mark.remove();
    const name = document.createElement("div");
    name.className = "signature";
    name.textContent = "MhStudio";
    loader.append(name);
    const letters = split(name);
    const sparks = Array.from({ length: 17 }, (_, i) => {
      const dot = document.createElement("i");
      dot.style.transform = "rotate(" + i * 137 + "deg)";
      loader.append(dot);
      return dot;
    });
    gsap.from(letters, {
      yPercent: 100,
      stagger: 0.035,
      duration: 0.45,
      ease: "power3.out",
    });
    gsap.set(sparks, { opacity: 0 });
    let progress = 0;
    counter.textContent = "000";
    const ready = [
      document.fonts.ready,
      one(".feature img").decode(),
      new Promise((resolve) => requestAnimationFrame(() => resolve(true))),
    ];
    await Promise.race([
      Promise.allSettled(
        ready.map((p) =>
          p.finally(() => {
            counter.textContent = String(
              Math.round((++progress * 100) / 3),
            ).padStart(3, "0");
          }),
        ),
      ),
      new Promise((r) => setTimeout(r, 3000)),
    ]);
    tl.from(pieces, {
      x: (i) => (i - 1) * 120,
      y: (i) => (i === 1 ? -85 : 80),
      rotate: (i) => i * 18 - 18,
      duration: 0.42,
      stagger: 0.045,
    })
      .to(loader, { backgroundColor: "#cd4811", duration: 0.28 }, 0.31)
      .fromTo(
        sparks,
        { opacity: 1, scale: 0.25 },
        {
          opacity: 0,
          x: (i) => innerWidth * 0.5 * Math.cos(i * 137),
          y: (i) => innerHeight * 0.65 * Math.sin(i * 137),
          scale: 3,
          duration: 0.55,
          stagger: 0.006,
          immediateRender: false,
        },
        0.33,
      )
      .to(name, { y: 25, opacity: 0, duration: 0.26 }, 0.46)
      .to(pieces, { scale: 8, opacity: 0, duration: 0.45 }, 0.44)
      .to(
        loader,
        {
          keyframes: [
            { clipPath: "ellipse(110% 135% at 50% 0%)" },
            { clipPath: "ellipse(74% 60% at 45% 0%)" },
            { clipPath: "ellipse(88% 0% at 60% 0%)" },
          ],
          duration: 0.67,
          onComplete: () => loader.remove(),
        },
        0.48,
      );
  }
  const start = first ? 0.65 : 0;
  tl.from(
    chars,
    {
      yPercent: 105,
      rotationX: -74,
      transformPerspective: 600,
      clipPath: "inset(0 0 100% 0)",
      duration: 0.84,
      stagger: 0.043,
      clearProps: "all",
    },
    start,
  )
    .from(
      ".hero .scene",
      {
        scale: 0.83,
        opacity: 0,
        yPercent: 5,
        duration: 1.4,
        ease: "power2.out",
        clearProps: "all",
      },
      start,
    )
    .from(
      "header,.heroBase,h1 sup",
      { opacity: 0, y: 12, duration: 0.48, stagger: 0.09, clearProps: "all" },
      start + 0.4,
    );
  if (paused || scrollY > 50) {
    tl.progress(1);
    loader?.remove();
  } else tl.play();
  const finish = () => {
    tl.progress(1);
    loader?.remove();
  };
  addEventListener("keydown", finish, { once: true });
  setTimeout(finish, 3600);
}
const menu = one("dialog");
const openMenu = one(".burger");
openMenu.onclick = () => {
  menu.showModal();
  gsap.killTweensOf(menu);
  gsap.fromTo(
    menu,
    { clipPath: "inset(0 0 100% 0)" },
    {
      clipPath: "inset(0% 0% 0% 0%)",
      duration: paused ? 0 : 0.4,
      ease: "power3.out",
    },
  );
  if (!paused)
    gsap.fromTo(
      ".menuBody a",
      { y: 45, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.38, stagger: 0.04, overwrite: true },
    );
};
one(".close").onclick = () =>
  gsap.to(menu, {
    clipPath: "inset(0 0 100% 0)",
    duration: paused ? 0 : 0.3,
    overwrite: true,
    onComplete: () => menu.close(),
  });
for (const a of all("[data-photo]")) {
  a.onpointerenter = a.onfocus = () => {
    const img = one("dialog img");
    img.src = "/" + a.dataset.photo + ".webp";
    if (!paused)
      gsap.fromTo(
        img,
        { scale: 1.12 },
        { scale: 1, overwrite: true, duration: 0.6 },
      );
  };
}
for (const a of all(".action,.logo")) {
  a.onpointermove = (e) => {
    if (paused || !fine.matches) return;
    const r = a.getBoundingClientRect();
    gsap.to(a, {
      x: (e.clientX - r.left - r.width / 2) * 0.14,
      y: (e.clientY - r.top - r.height / 2) * 0.22,
      overwrite: true,
      duration: 0.22,
    });
  };
  a.onpointerleave = () =>
    gsap.to(a, { x: 0, y: 0, duration: 0.34, overwrite: true });
}
all(".columns a").forEach((a, i) => {
  a.onfocus =
    a.onpointerenter =
    a.onpointerdown =
      () =>
        all(".columns img").forEach(
          (img, j) =>
            (img.style.clipPath = j <= i ? "inset(0)" : "inset(100% 0 0)"),
        );
});
all(".filters button").forEach(
  (b, i) =>
    (b.onclick = () => {
      const update = () => {
        all(".filters button").forEach((x) =>
          x.setAttribute("aria-pressed", String(x === b)),
        );
        one(".studies").classList.toggle("filtered", i > 0);
        all(".study").forEach(
          (x) => (x.hidden = !!i && !x.dataset.scope.includes(String(i - 1))),
        );
        ScrollTrigger.refresh();
      };
      if (!paused && document.startViewTransition) {
        const transition = document.startViewTransition(update);
        transition.ready.catch(() => {
          /* A later navigation can interrupt the snapshot. */
        });
      } else update();
    }),
);
all("details").forEach(
  (d) =>
    (d.ontoggle = () => {
      if (d.open && !paused)
        gsap.fromTo(
          one("p", d),
          { height: 0, opacity: 0 },
          {
            height: "auto",
            opacity: 1,
            duration: 0.32,
            overwrite: true,
            onComplete: () => ScrollTrigger.refresh(),
          },
        );
      else ScrollTrigger.refresh();
    }),
);
function demo() {
  if (paused) return;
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
const viewer = one(".viewer");
if (viewer) {
  const img = one("img", viewer),
    status = one("[role=status]", viewer),
    viewport = one(".viewport", viewer);
  const display = (device) => {
    const preview = one('[data-device="' + device + '"]');
    all("[data-view]", viewer).forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.view === device)),
    );
    viewer.dataset.device = device;
    viewport.scrollTop = 0;
    img.hidden = true;
    status.textContent = "Loading screenshot…";
    img.onload = () => {
      status.textContent = "";
      img.hidden = false;
      viewport.scrollTop = 0;
    };
    img.onerror = () => {
      status.textContent =
        "Couldn’t load this screenshot. Select a view to retry.";
    };
    img.alt = one("img", preview).alt + " — full page";
    img.src = preview.dataset.full;
  };
  for (const button of all(".demo"))
    button.onclick = () => {
      viewer.showModal();
      display(button.dataset.device);
      viewport.focus({ preventScroll: true });
      if (!paused)
        gsap.fromTo(
          viewer,
          { opacity: 0 },
          { opacity: 1, duration: 0.2, overwrite: true },
        );
    };
  for (const button of all("[data-view]", viewer))
    button.onclick = () => display(button.dataset.view);
  one(".dismiss", viewer).onclick = () => viewer.close();
  viewport.onclick = (e) => {
    if (e.target === viewport) viewer.close();
  };
}
if (one(".diagram")) {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting)
          one(".diagram b").textContent = one(
            "small",
            e.target,
          ).textContent.slice(0, 2);
      }),
    { rootMargin: "-30% 0px -40%" },
  );
  all(".process article").forEach((a) => observer.observe(a));
}
const form = one("form");
if (form) {
  const status = one("[role=status]"),
    submit = one("button", form);
  form.onsubmit = async (e) => {
    e.preventDefault();
    const data = new URLSearchParams();
    new FormData(form).forEach((value, key) => data.append(key, String(value)));
    if (!data.has("service")) {
      status.textContent = "Choose at least one service.";
      one("[name=service]").focus();
      return;
    }
    submit.disabled = true;
    status.textContent = "Sending…";
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        body: data,
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (response.ok && result.id) {
        form.reset();
        status.textContent = "Inquiry saved. Your reference is " + result.id;
      } else
        status.textContent =
          result.error || "Submission failed. Please try again.";
    } catch {
      status.textContent =
        "Unable to confirm delivery. Check your connection and try again.";
    } finally {
      submit.disabled = false;
      status.focus();
    }
  };
}
applyMotion();
opening();
addEventListener("pagehide", (e) => {
  if (!e.persisted) dispose();
});
