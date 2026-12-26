try {
  if (
    location.pathname === "/" && !sessionStorage.seen &&
    localStorage.motion !== "off" &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    document.documentElement.classList.add("booting");
    setTimeout(
      () => document.documentElement.classList.remove("booting"),
      3000,
    );
  }
} catch {
  /* Storage can be disabled. */
}

for (const event of ["pageswap", "pagereveal"]) {
  addEventListener(event, ({viewTransition}) => {
    if (!viewTransition) return;
    viewTransition.ready.catch(() => { /* Interrupted snapshots retain native navigation. */ });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains('paused')) viewTransition.skipTransition();
  });
}
