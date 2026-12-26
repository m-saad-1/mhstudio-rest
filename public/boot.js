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
  try {
    if (
      sessionStorage.seen ||
      localStorage.motion === "off" ||
      matchMedia("(prefers-reduced-motion:reduce)").matches
    )
      boot.remove();
    sessionStorage.seen = "1";
  } catch {}
  if (boot.isConnected) {
    const counter = boot.querySelector("small");
    let done = 0;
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
        .then(
          () =>
            (counter.textContent = String(
              Math.round((++done * 100) / 3),
            ).padStart(3, "0")),
        );
    }
    boot.addEventListener("animationend", (e) => {
      if (e.target === boot) boot.remove();
    });
    addEventListener("keydown", () => boot.remove(), { once: true });
  }
}
