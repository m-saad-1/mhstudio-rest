for (const event of ["pageswap", "pagereveal"]) {
  addEventListener(event, ({ viewTransition }) => {
    if (!viewTransition) return;
    viewTransition.ready.catch(() => {
      /* Interrupted snapshots retain native navigation. */
    });
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.classList.contains("paused")
    )
      viewTransition.skipTransition();
  });
}
const boot = document.querySelector("#boot");
if (boot) {
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const controller = new AbortController();
  const { signal } = controller;
  const earlyExit = () => {
    root.classList.remove("opening");
    boot.remove();
    controller.abort();
  };
  let skip = reduced.matches || location.hash !== "";
  try {
    const reload =
      performance.getEntriesByType("navigation")[0]?.type === "reload";
    skip ||= localStorage.motion === "off" || (sessionStorage.seen && !reload);
    sessionStorage.seen = "1";
  } catch {}
  if (skip) earlyExit();
  else {
    const scene = document.querySelector(".hero .scene");
    const complete = () => root.classList.remove("opening");
    scene.addEventListener("animationend", complete, { once: true });
    scene.addEventListener("animationcancel", complete, { once: true });
    for (const name of [
      "keydown",
      "pointerdown",
      "wheel",
      "touchstart",
      "scroll",
    ])
      addEventListener(name, earlyExit, { once: true, passive: true, signal });
    reduced.addEventListener("change", earlyExit, { once: true, signal });
    // Ease towards the count of settled resources without ever holding up the reveal.
    const counter = boot.querySelector("small"),
      fill = boot.querySelector(".track i");
    let done = 0,
      shown = 0,
      frame = 0,
      last = performance.now();
    function progress(now) {
      const target = Math.round((done * 100) / 3);
      shown = Math.min(target, shown + Math.min(80, now - last) * 0.074);
      last = now;
      counter.textContent = String(Math.floor(shown)).padStart(3, "0");
      fill.style.transform = "scaleX(" + shown / 100 + ")";
      frame = shown < target ? requestAnimationFrame(progress) : 0;
    }
    const poster = new Image();
    poster.src = matchMedia("(max-width:760px)").matches
      ? "/copper-sm.webp"
      : "/copper.webp";
    for (const item of [
      document.fonts.load("650 1em Archivo"),
      poster.decode(),
      document.querySelector(".feature img").decode(),
    ]) {
      item
        .catch(() => {})
        .then(() => {
          done++;
          if (!signal.aborted && !frame)
            frame = requestAnimationFrame(progress);
        });
    }
    function finish() {
      controller.abort();
      boot.remove();
    }
    signal.addEventListener("abort", () => cancelAnimationFrame(frame));
    boot.addEventListener(
      "animationend",
      (e) => {
        if (e.target === boot) finish();
      },
      { signal },
    );
    setTimeout(finish, 3400);
  }
}
