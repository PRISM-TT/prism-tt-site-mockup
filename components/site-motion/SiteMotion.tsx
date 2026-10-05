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
      if (stage && core && header && dock) {
        const groups = Array.from(core.querySelectorAll<HTMLElement>("[data-unit]"));
        const colons = Array.from(core.querySelectorAll<HTMLElement>("[data-clock-colon]"));
        const units = core.querySelectorAll("[data-clock-unit]");
        type ClockPosition = {
          x: number; y: number; scaleX: number; scaleY: number;
          colonX: number; colonY: number; colonScaleX: number; colonScaleY: number;
        };
        const positions = new Map<HTMLElement, ClockPosition>();

        function measureClock() {
          // Read the untransformed document positions, even on resize mid-scroll.
          gsap.set(groups, { x: 0, y: 0, scaleX: 1, scaleY: 1 });
          gsap.set(colons, { x: 0, y: 0, scaleX: 1, scaleY: 1 });
          const headerTop = header!.getBoundingClientRect().top;
          const headerDocumentTop = stage!.getBoundingClientRect().top + window.scrollY + stage!.offsetHeight;
          for (const group of groups) {
            const target = dock!.querySelector<HTMLElement>(`[data-unit="${group.dataset.unit}"]`);
            const value = group.querySelector<HTMLElement>("[data-clock-value]");
            const targetValue = target?.querySelector<HTMLElement>("[data-clock-value]");
            if (!target || !value || !targetValue) continue;
            const from = value.getBoundingClientRect();
            const groupRect = group.getBoundingClientRect();
            // Mobile groups are wider than their digits; scale from the digits themselves.
            gsap.set(group, { transformOrigin: `${from.left - groupRect.left}px ${from.top - groupRect.top}px` });
            const to = targetValue.getBoundingClientRect();
            const scaleX = to.width / from.width;
            const scaleY = to.height / from.height;
            const colon = group.querySelector<HTMLElement>("[data-clock-colon]");
            const targetColon = target.querySelector<HTMLElement>("[data-clock-colon]");
            const fromColon = colon?.getBoundingClientRect();
            const toColon = targetColon?.getBoundingClientRect();
            positions.set(group, {
              x: to.left - from.left,
              y: headerDocumentTop + to.top - headerTop - (from.top + window.scrollY),
              scaleX, scaleY,
              colonX: fromColon && toColon ? (toColon.left - to.left) / scaleX - (fromColon.left - from.left) : 0,
              colonY: fromColon && toColon ? (toColon.top - to.top) / scaleY - (fromColon.top - from.top) : 0,
              colonScaleX: fromColon && toColon ? toColon.width / (fromColon.width * scaleX) : 1,
              colonScaleY: fromColon && toColon ? toColon.height / (fromColon.height * scaleY) : 1,
            });
          }
        }

        gsap.set(groups, { transformOrigin: "left top" });
        gsap.set(colons, { transformOrigin: "left top" });
        measureClock();
        const handoff = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${stage.offsetHeight * 0.55}`,
            scrub: true,
            invalidateOnRefresh: true,
            onRefreshInit: measureClock,
            onUpdate: (self) => {
              // Keep exactly one clock visible when the digits reach the header.
              const docked = self.progress >= 1;
              gsap.set(core, { autoAlpha: docked ? 0 : 1 });
              gsap.set(dock, { autoAlpha: docked ? 1 : 0 });
            },
            onRefresh: (self) => {
              gsap.set(core, { autoAlpha: self.progress >= 1 ? 0 : 1 });
              gsap.set(dock, { autoAlpha: self.progress >= 1 ? 1 : 0 });
            },
          },
        });
        // Move into the entering header, then let its sticky position carry the clock.
        for (const group of groups) {
          const position = () => positions.get(group)!;
          handoff.to(group, {
            x: () => position().x,
            y: () => position().y,
            scaleX: () => position().scaleX,
            scaleY: () => position().scaleY,
            duration: 1,
          }, 0);
          const colon = group.querySelector<HTMLElement>("[data-clock-colon]");
          if (colon) {
            handoff.to(colon, {
              x: () => position().colonX,
              y: () => position().colonY,
              scaleX: () => position().colonScaleX,
              scaleY: () => position().colonScaleY,
              opacity: 1,
              duration: 1,
            }, 0);
          }
        }
        handoff.to(units, { opacity: 0, duration: 0.25 }, 0);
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
