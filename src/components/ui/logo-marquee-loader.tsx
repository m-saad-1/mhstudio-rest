"use client";

import { useEffect } from "react";

/** Start the offscreen marquee images shortly before the section is reached. */
export function LogoMarqueeLoader() {
  useEffect(() => {
    const marquee = document.querySelector<HTMLElement>(".logo-marquee");
    const track = marquee?.querySelector<HTMLElement>(".logo-marquee-track");
    if (!marquee || !track) return;

    const loadLogos = () => {
      // Restart at the first logos while the remaining images arrive.
      track.style.animation = "none";
      const images = Array.from(marquee.querySelectorAll<HTMLImageElement>("img"));
      for (const image of images) image.loading = "eager";

      void Promise.all(images.map((image) => image.decode().catch(() => undefined))).then(() => {
        if (track.isConnected) track.style.removeProperty("animation");
      });
    };

    if (!("IntersectionObserver" in window)) {
      loadLogos();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        loadLogos();
      },
      { rootMargin: "2500px 0px" },
    );
    observer.observe(marquee);
    return () => observer.disconnect();
  }, []);

  return null;
}
