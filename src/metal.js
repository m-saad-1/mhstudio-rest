// A single transferable canvas moves between the hero, the scroll scene and the footer.
export function metal() {
  const slots = Array.from(document.querySelectorAll(".scene"));
  if (
    !slots.length ||
    !window.Worker ||
    !HTMLCanvasElement.prototype.transferControlToOffscreen ||
    ("connection" in navigator &&
      /** @type {any} */ (navigator.connection).saveData)
  )
    return () => {};
  const canvas = document.createElement("canvas");
  const visible = new Set();
  let worker,
    active,
    frame = 0,
    ready = false,
    stopped = false;
  function start() {
    worker = new Worker("/metal-worker.js", { type: "module" });
    worker.onerror = stop;
    worker.onmessage = () => {
      ready = true;
      if (!stopped) active?.classList.add("live");
      request();
    };
    const surface = canvas.transferControlToOffscreen();
    worker.postMessage(
      {
        canvas: surface,
        compact: matchMedia("(max-width: 760px), (pointer:coarse)").matches,
      },
      [surface],
    );
  }
  function sync() {
    frame = 0;
    if (stopped) return;
    if (
      !visible.size ||
      document.hidden ||
      (ready &&
        document.documentElement.matches(".opening.running:not(.arriving)")) ||
      document.querySelector("dialog[open]")
    ) {
      worker?.postMessage(null);
      return;
    }
    const host = [...visible].sort(
      (a, b) =>
        Math.abs(a.parentElement.getBoundingClientRect().top) -
        Math.abs(b.parentElement.getBoundingClientRect().top),
    )[0];
    if (!worker) {
      try {
        start();
      } catch {
        stop();
        return;
      }
    }
    const h = host.clientHeight;
    const pin = host.parentElement.classList.contains("pin"),
      hero = host.parentElement.classList.contains("hero");
    const progress = pin
      ? Math.min(
          1,
          Math.max(
            0,
            -host.parentElement.parentElement.getBoundingClientRect().top /
              (h * 1.4),
          ),
        )
      : hero
        ? -host.parentElement.getBoundingClientRect().top / h
        : 0;
    if (active !== host) {
      active?.classList.remove("live");
      active = host;
      host.append(canvas);
      if (ready) host.classList.add("live");
    }
    const diameter = canvas.clientWidth;
    canvas.style.transform =
      "scale(" + (1 + progress * (pin ? 0.28 : 0.46)) + ")";
    worker.postMessage({
      diameter,
      pin,
      hero,
      progress,
      dpr: devicePixelRatio,
    });
  }
  function request() {
    if (!frame && !stopped) frame = requestAnimationFrame(sync);
  }
  function move(e) {
    if (worker && visible.size)
      worker.postMessage({
        kind: "pointer",
        x: e.clientX / innerWidth - 0.5,
        y: e.clientY / innerHeight - 0.5,
      });
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries)
      entry.isIntersecting
        ? visible.add(entry.target)
        : visible.delete(entry.target);
    request();
  });
  // Compile and present one frame behind the loader. Resume on reveal or skip.
  const visibility = new MutationObserver(request);
  visibility.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  document
    .querySelectorAll("dialog")
    .forEach((dialog) =>
      visibility.observe(dialog, {
        attributes: true,
        attributeFilter: ["open"],
      }),
    );
  slots.forEach((s) => observer.observe(s));
  document.addEventListener("visibilitychange", request);
  addEventListener("resize", request);
  addEventListener("scroll", request, { passive: true });
  addEventListener("pointermove", move, { passive: true });
  function stop() {
    stopped = true;
    observer.disconnect();
    visibility.disconnect();
    cancelAnimationFrame(frame);
    worker?.terminate();
    canvas.remove();
    active?.classList.remove("live");
    document.removeEventListener("visibilitychange", request);
    removeEventListener("resize", request);
    removeEventListener("scroll", request);
    removeEventListener("pointermove", move);
  }
  return stop;
}
