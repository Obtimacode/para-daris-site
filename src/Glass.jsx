import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./glass.css";

const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
export const scrollBehavior = () => (motion.matches ? "instant" : "smooth");

// Keep the native modal and its focus trap alive until the exit ends.
export function usePanel() {
  const [panel, setPanel] = useState(null);
  const modal = useRef(null);
  function show(next) {
    const node = modal.current;
    if (next || !node || motion.matches) {
      setPanel(next);
      return;
    }
    if (node.classList.contains("leaving")) return;
    node.classList.add("leaving");
    Promise.allSettled(node.getAnimations().map((a) => a.finished)).then(() => {
      if (modal.current === node) setPanel(null);
    });
  }
  return [panel, show, modal];
}

export function Atmosphere() {
  const progress = useRef(null);
  useEffect(() => {
    let frame = 0;
    const wide = matchMedia("(min-width:901px)");
    let previous = null;
    function paint() {
      frame = 0;
      const scene = document.querySelector(".hero .scene");
      if (scene) {
        const y =
          wide.matches && !motion.matches ? Math.min(24, scrollY * 0.055) : 0;
        if (previous !== y || !scene.style.transform)
          scene.style.transform = "translate3d(0," + y + "px,0)";
        previous = y;
      }
      const range = document.documentElement.scrollHeight - innerHeight;
      progress.current.style.transform =
        "scaleX(" +
        (range > 0 ? Math.max(0, Math.min(1, scrollY / range)) : 0) +
        ")";
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const sizes = new ResizeObserver(schedule);
    sizes.observe(document.body);
    motion.addEventListener("change", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    paint();
    return () => {
      sizes.disconnect();
      motion.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return (
    <>
      <div className="ambient" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div aria-hidden="true" ref={progress} className="reading" />
    </>
  );
}

export function useGallery(signature) {
  const main = useRef(null);
  useLayoutEffect(() => {
    const root = main.current;
    if (!root || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        let index = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const item = entry.target;
          observer.unobserve(item);
          item.classList.remove("awaiting");
          if (motion.matches) continue;
          item.style.setProperty(
            "--delay",
            (index++ % 4) * (innerWidth < 681 ? 30 : 68) + "ms",
          );
          item.classList.add("unveil");
        }
      },
      { rootMargin: "0px 0px 32px 0px" },
    );
    const nodes = root.querySelectorAll(
      ".heading, .categories, article, .care a, .holiday, .features, .filters, #soins h2, #contact",
    );
    for (const item of nodes) {
      if (item.dataset.seen) continue;
      item.dataset.seen = "1";
      if (!motion.matches) item.classList.add("awaiting");
      observer.observe(item);
    }
    return () => {
      observer.disconnect();
      for (const item of nodes)
        if (item.classList.contains("awaiting")) delete item.dataset.seen;
    };
  }, [signature]);
  useEffect(() => {
    const root = main.current;
    let card = null,
      frame = 0;
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (card) {
        card.style.removeProperty("--rx");
        card.style.removeProperty("--ry");
        card = null;
      }
    }
    function move(e) {
      if (motion.matches || innerWidth < 901 || e.pointerType !== "mouse")
        return;
      const next = e.target.closest("article,.care a");
      if (next !== card) {
        reset();
        card = next;
      }
      if (!card || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = card.getBoundingClientRect();
        if (!box.width || !box.height) return;
        card.style.setProperty(
          "--rx",
          (0.5 - (e.clientY - box.top) / box.height) * 5 + "deg",
        );
        card.style.setProperty(
          "--ry",
          ((e.clientX - box.left) / box.width - 0.5) * 6 + "deg",
        );
      });
    }
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", reset);
    motion.addEventListener("change", reset);
    return () => {
      reset();
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", reset);
      motion.removeEventListener("change", reset);
    };
  }, []);
  return main;
}
