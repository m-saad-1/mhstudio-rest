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
  const reload =
    performance.getEntriesByType("navigation")[0]?.type === "reload";
  const scene = document.querySelector(".hero .scene");
  let skip = reduced.matches || (!reload && (!scene || location.hash));
  try {
    skip ||= localStorage.motion === "off";
  } catch {}
  const complete = () =>
    root.classList.remove("opening", "arriving", "running");
  const finish = () => {
    controller.abort();
    boot.remove();
    if (!scene) complete();
  };
  const earlyExit = () => {
    complete();
    finish();
  };
  if (skip) earlyExit();
  else {
    root.classList.add("opening", "running");
    for (const name of [
      "keydown",
      "pointerdown",
      "wheel",
      "touchstart",
      "pagehide",
    ])
      addEventListener(name, earlyExit, { once: true, passive: true, signal });
    reduced.addEventListener("change", earlyExit, { once: true, signal });
    const timeout = setTimeout(earlyExit, 7500);
    signal.addEventListener("abort", () => clearTimeout(timeout));
    const arrive = () => {
      root.classList.add("arriving");
      scene?.addEventListener("animationend", complete, { once: true });
      scene?.addEventListener("animationcancel", complete, { once: true });
    };
    import("/intro.js")
      .then(({ play }) => {
        if (signal.aborted) return;
        const stop = play(boot, arrive, finish);
        signal.addEventListener("abort", stop, { once: true });
      })
      .catch(earlyExit);
  }
}
