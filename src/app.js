import { refraction } from "./refraction.js";
import { metal } from "./metal.js";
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
  const label = paused ? "Enable motion" : "Pause motion";
  if (motion.textContent !== label) motion.textContent = label;
  dispose();
  if (paused) {
    dispose = () => {};
    return;
  }

  const controller = new AbortController();
  const { signal } = controller;
  let stopMetal = () => {},
    stopImage = () => {},
    stopTrail = () => {},
    ctx;
  function startScene() {
    if (!signal.aborted) stopMetal = metal();
  }
  if (document.readyState === "complete") startScene();
  else
    addEventListener(
      "load",
      () => requestAnimationFrame(() => requestAnimationFrame(startScene)),
      { once: true, signal },
    );
  if (fine.matches) {
    addEventListener(
      "pointermove",
      () => {
        stopTrail = trail();
      },
      { once: true, signal },
    );
    function onImage(e) {
      if (!e.target.closest("img")) return;
      stopImage = refraction(e);
      document.removeEventListener("pointerover", onImage);
    }
    document.addEventListener("pointerover", onImage, { signal });
  }
  // ScrollTrigger is needed only when the page starts moving. Prefetch on intent.
  const load = () => import("./scroll.js").catch(() => null);
  function activate() {
    load()
      .then((module) => {
        if (signal.aborted || !module) return;
        document.documentElement.classList.add("scroll-ready");
        ctx = module.begin();
        refresh = module.refresh;
      })
      .catch(() => {
        /* Content is fully rendered even when motion is unavailable. */
      });
  }
  if (document.readyState === "complete" && scrollY > 0) activate();
  else {
    for (const name of ["wheel", "touchstart"])
      addEventListener(name, load, { once: true, passive: true, signal });
    addEventListener("scroll", activate, { once: true, passive: true, signal });
  }
  dispose = () => {
    controller.abort();
    refresh = () => {};
    ctx?.revert();
    stopMetal();
    stopImage();
    stopTrail();
  };
}
let refresh = () => {};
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

const menu = one("dialog");
const openMenu = one(".burger");
function play(el, frames, duration, delay = 0) {
  for (const animation of el.getAnimations()) animation.cancel();
  if (!paused)
    return el.animate(frames, {
      duration,
      delay,
      easing: "cubic-bezier(.2,.75,.2,1)",
      fill: "backwards",
    });
}
openMenu.onclick = () => {
  menu.showModal();
  openMenu.setAttribute("aria-expanded", "true");
  play(
    menu,
    [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }],
    400,
  );
  all(".menuBody a").forEach((a, i) =>
    play(
      a,
      [
        { transform: "translateY(45px)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      380,
      i * 40,
    ),
  );
};
menu.addEventListener("close", () =>
  openMenu.setAttribute("aria-expanded", "false"),
);
const closeMenu = () => {
  if (!menu.open) return;
  const exit = play(
    menu,
    [{ clipPath: "inset(0)" }, { clipPath: "inset(0 0 100% 0)" }],
    300,
  );
  if (exit) exit.onfinish = () => menu.close();
  else menu.close();
};
one(".close").onclick = closeMenu;
menu.addEventListener("cancel", (e) => {
  if (!paused) {
    e.preventDefault();
    closeMenu();
  }
});
for (const a of all("[data-photo]")) {
  a.onpointerenter = a.onfocus = () => {
    const img = one("dialog img");
    img.src = "/" + a.dataset.photo + ".webp";
    play(img, [{ transform: "scale(1.12)" }, { transform: "none" }], 600);
  };
}
for (const a of all(".action,.logo")) {
  a.onpointermove = (e) => {
    if (paused || !fine.matches) return;
    const r = a.getBoundingClientRect();
    a.style.translate =
      (e.clientX - r.left - r.width / 2) * 0.14 +
      "px " +
      (e.clientY - r.top - r.height / 2) * 0.22 +
      "px";
  };
  a.onpointerleave = () => a.style.removeProperty("translate");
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
        refresh();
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
      if (d.open)
        play(
          one("p", d),
          [
            { opacity: 0, transform: "translateY(-.6rem)" },
            { opacity: 1, transform: "none" },
          ],
          320,
        );
      refresh();
    }),
);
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
      play(viewer, [{ opacity: 0 }, { opacity: 1 }], 200);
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

addEventListener("pagehide", (e) => {
  if (!e.persisted) dispose();
});
