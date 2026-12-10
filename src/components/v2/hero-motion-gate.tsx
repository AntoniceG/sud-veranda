"use client";

import { useEffect, useRef } from "react";

/** Délai sans défilement après lequel le balancement reprend. */
const SETTLE_MS = 220;

/**
 * Met en pause le balancement du hero (voir `.sv-hero__media[data-still]` dans site.css) quand il n'est
 * pas à l'écran et pendant que la page défile, pour que le navigateur n'ait à recomposer que la photo
 * fixe. Pose `data-still` sur le cadre `.sv-hero__media` ; ne rend rien.
 *
 * Sur un appareil modeste (4 cœurs ou moins, 4 Go ou moins), le balancement est coupé pour de bon
 * (`data-lite`) : la photo reste identique, seule l'animation des feuillages disparaît.
 */
export function HeroMotionGate() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const media = marker.current?.closest<HTMLElement>(".sv-hero__media");
    if (!media) return;

    const { hardwareConcurrency } = navigator;
    const { deviceMemory } = navigator as Navigator & { deviceMemory?: number };
    if ((hardwareConcurrency && hardwareConcurrency <= 4) || (deviceMemory && deviceMemory <= 4)) {
      media.setAttribute("data-lite", "");
      return;
    }

    let visible = true;
    let scrolling = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const apply = () => {
      if (!visible || scrolling) media.setAttribute("data-still", "");
      else media.removeAttribute("data-still");
    };

    const onScroll = () => {
      if (!visible) return;
      if (!scrolling) {
        scrolling = true;
        apply();
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        scrolling = false;
        apply();
      }, SETTLE_MS);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      apply();
    });
    observer.observe(media);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      clearTimeout(timer);
    };
  }, []);

  return <span ref={marker} hidden />;
}
