"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// One animation lifecycle per route. Revert all styles and listeners on navigation.
gsap.registerPlugin(ScrollTrigger);

export function SiteMotion() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    let disposed = false;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const stage = document.querySelector<HTMLElement>("[data-timer-stage]");
      if (stage) {
        gsap.from("[data-timer-entry]", {
          opacity: 0,
          y: 16,
          duration: 0.9,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
        gsap.to("[data-timer-core]", {
          yPercent: -45,
          scale: 0.72,
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: "bottom 20%",
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        });
      }

      const dock = document.querySelector("[data-header-clock]");
      if (dock)
        gsap.from(dock, {
          y: 16,
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: dock,
            start: "top 90%",
            end: "top 30%",
            scrub: 0.3,
          },
        });

      const revealElements = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      revealElements.forEach((element) => {
        gsap.from(element, {
          y: 32,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: element, start: "top 90%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((group) => {
        gsap.from(Array.from(group.children), {
          y: 42,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: group, start: "top 88%", once: true },
        });
      });

      const art = document.querySelector<HTMLElement>("[data-arena-reveal]");
      if (art) {
        // Open the fan as the event enters the viewport. SVG transforms stay native.
        gsap
          .timeline({
            scrollTrigger: {
              trigger: art,
              start: "top 95%",
              end: "center 50%",
              scrub: 0.6,
            },
          })
          .from(
            art.querySelector(".art-bluff"),
            {
              x: 65,
              rotation: 12,
              transformOrigin: "50% 80%",
              ease: "power2.out",
            },
            0,
          )
          .from(
            art.querySelector(".art-chess"),
            {
              x: -65,
              rotation: -12,
              transformOrigin: "50% 80%",
              ease: "power2.out",
            },
            0,
          )
          .from(
            art.querySelector(".art-uno"),
            { y: 45, ease: "power2.out" },
            0,
          );
      }
    });

    // Font loading can change trigger positions. Ignore promises after cleanup.
    void document.fonts.ready.then(() => {
      if (!disposed) ScrollTrigger.refresh();
    });

    return () => {
      disposed = true;
      media.revert();
    };
  }, [pathname]);

  return null;
}
