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
      const core = stage?.querySelector<HTMLElement>("[data-timer-core]");
      const header = document.querySelector<HTMLElement>("[data-home-header]");
      const dock = header?.querySelector<HTMLElement>("[data-header-clock]");
      let cleanUpClock = () => {};
      if (stage && core && header && dock) {
        const groups = Array.from(core.querySelectorAll<HTMLElement>("[data-unit]"));
        const colons = Array.from(core.querySelectorAll<HTMLElement>("[data-clock-colon]"));
        const units = core.querySelectorAll("[data-clock-unit]");
        const sources = new Map<HTMLElement, {
          left: number; documentTop: number; width: number; height: number;
          colonLeft: number; colonTop: number; colonWidth: number; colonHeight: number;
          colonOpacity: number;
        }>();

        function measureClock() {
          // Refresh from the CSS layout, never from a previous animation frame.
          gsap.set(groups, { x: 0, y: 0, scaleX: 1, scaleY: 1 });
          gsap.set(colons, { clearProps: "transform,opacity" });
          for (const group of groups) {
            const value = group.querySelector<HTMLElement>("[data-clock-value]");
            if (!value) continue;
            const from = value.getBoundingClientRect();
            const groupRect = group.getBoundingClientRect();
            // In the mobile grid the digits sit inside a wider group.
            gsap.set(group, {
              transformOrigin: `${from.left - groupRect.left}px ${from.top - groupRect.top}px`,
            });
            const colon = group.querySelector<HTMLElement>("[data-clock-colon]");
            const colonRect = colon?.getBoundingClientRect();
            sources.set(group, {
              left: from.left,
              documentTop: from.top + window.scrollY,
              width: from.width,
              height: from.height,
              colonLeft: colonRect ? colonRect.left - from.left : 0,
              colonTop: colonRect ? colonRect.top - from.top : 0,
              colonWidth: colonRect?.width ?? 0,
              colonHeight: colonRect?.height ?? 0,
              colonOpacity: colon ? Number(getComputedStyle(colon).opacity) : 0,
            });
          }
        }

        function renderClock(progress: number) {
          const scroll = window.scrollY;
          // The destination is the live header rectangle, including its sticky position.
          // Explicit transforms avoid GSAP recapturing a partially moved starting point.
          for (const group of groups) {
            const from = sources.get(group);
            const target = dock!.querySelector<HTMLElement>(`[data-unit="${group.dataset.unit}"]`);
            const targetValue = target?.querySelector<HTMLElement>("[data-clock-value]");
            if (!from || !targetValue) continue;
            const to = targetValue.getBoundingClientRect();
            const finalScaleX = to.width / from.width;
            const finalScaleY = to.height / from.height;
            gsap.set(group, {
              x: (to.left - from.left) * progress,
              y: (to.top - (from.documentTop - scroll)) * progress,
              scaleX: 1 + (finalScaleX - 1) * progress,
              scaleY: 1 + (finalScaleY - 1) * progress,
            });
            const colon = group.querySelector<HTMLElement>("[data-clock-colon]");
            const targetColon = target?.querySelector<HTMLElement>("[data-clock-colon]");
            if (colon && targetColon && from.colonWidth && from.colonHeight) {
              const toColon = targetColon.getBoundingClientRect();
              gsap.set(colon, {
                transformOrigin: "left top",
                x: ((toColon.left - to.left) / finalScaleX - from.colonLeft) * progress,
                y: ((toColon.top - to.top) / finalScaleY - from.colonTop) * progress,
                scaleX: 1 + (toColon.width / (from.colonWidth * finalScaleX) - 1) * progress,
                scaleY: 1 + (toColon.height / (from.colonHeight * finalScaleY) - 1) * progress,
                opacity: from.colonOpacity + (1 - from.colonOpacity) * progress,
              });
            }
          }
          gsap.set(units, { opacity: Math.max(0, 1 - progress * 4) });
          // Switch only after the visible digits occupy the actual header slots.
          gsap.set(core!, { autoAlpha: progress >= 1 ? 0 : 1 });
          gsap.set(dock!, { autoAlpha: progress >= 1 ? 1 : 0 });
        }

        measureClock();
        const handoff = ScrollTrigger.create({
          trigger: stage,
          start: "top top",
          end: () => `+=${stage.offsetHeight * 0.55}`,
          onRefreshInit: measureClock,
          onUpdate: (self) => renderClock(self.progress),
          onRefresh: (self) => renderClock(self.progress),
        });
        renderClock(handoff.progress);
        cleanUpClock = () => {
          handoff.kill();
          gsap.set(groups, { clearProps: "transform,transformOrigin" });
          gsap.set(colons, { clearProps: "transform,transformOrigin,opacity" });
          gsap.set(units, { clearProps: "opacity" });
          gsap.set([core, dock], { clearProps: "opacity,visibility" });
        };
      }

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
      return cleanUpClock;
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
