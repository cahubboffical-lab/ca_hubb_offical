"use client";
import { useEffect } from "react";

const CARD_SELECTOR = [
  ".ca-elite-home .ca-v19-fuel-tail .cah-v30-tool",
  ".ca-elite-home .ca-v19-fuel-tail .ca-fuel-box",
  ".ca-elite-home .ca-community-blogs-panel",
  ".ca-elite-home .ca-community-news-panel",
  ".ca-elite-home .ca-community-blog-card",
  ".ca-elite-home .ca-community-news-item"
].join(", ");

export default function CAHubbMobileTapFixV76() {
  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const style = document.createElement("style");
    style.dataset.cahV77 = "true";
    style.textContent = `
@media (max-width: 767px) {
  .cah-v77-card {
    position: relative !important;
    isolation: isolate;
    transition: transform .38s cubic-bezier(.2,.8,.2,1), box-shadow .38s ease, border-color .38s ease, background-color .38s ease !important;
  }
  .cah-v77-card::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    background: radial-gradient(ellipse at 48% 38%, rgba(49,166,231,.30), rgba(103,188,234,.10) 58%, transparent 85%);
    opacity: 0;
    transition: opacity .36s ease;
    z-index: 0;
  }
  .cah-v77-card > * { position: relative; z-index: 1; }
  .cah-v77-card.cah-v77-active,
  .cah-v77-card:focus-within {
    transform: translateY(-4px) !important;
    border-color: #39a4df !important;
    background-color: #eaf7ff !important;
    box-shadow: 0 0 0 2px rgba(42,159,226,.30), 0 16px 35px rgba(5,64,107,.20) !important;
  }
  .cah-v77-card.cah-v77-active::before,
  .cah-v77-card:focus-within::before { opacity: 1 !important; }
}
@media (prefers-reduced-motion: reduce) {
  .cah-v77-card, .cah-v77-card::before { transition: none !important; }
}`;
    document.head.appendChild(style);
    let active = null;
    let observer = null;
    const seen = new WeakSet();
    const added = new Set();
    const reveal = (el) => {
      if (seen.has(el)) return;
      seen.add(el);
      if (reduced.matches || !media.matches || !el.animate) return;
      // The animation finishes at the original card styling. It never leaves cards hidden.
      el.animate(
        [
          { opacity: 0.55, transform: "translateY(24px) scale(.975)", filter: "blur(2px)" },
          { opacity: 1, transform: "translateY(0) scale(1)", filter: "blur(0px)" }
        ],
        { duration: 650, easing: "cubic-bezier(.22,1,.36,1)", iterations: 1 }
      );
    };
    const scan = () => {
      const cards = [...document.querySelectorAll(CARD_SELECTOR)];
      cards.forEach((el) => {
        if (!added.has(el)) {
          added.add(el);
          el.classList.add("cah-v77-card");
          if (observer) observer.observe(el);
        }
      });
      return cards.length;
    };
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          reveal(entry.target);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -20px 0px" });
    }
    const onTap = (event) => {
      if (!media.matches) return;
      if (!(event.target instanceof Element)) return;
      const card = event.target.closest(CARD_SELECTOR);
      if (active && active !== card) active.classList.remove("cah-v77-active");
      active = card || null;
      if (active) {
        active.classList.add("cah-v77-active");
        console.info("[CAH V77] MOBILE CARD ACTIVE", active.className);
      }
    };
    const mutation = new MutationObserver(() => scan());
    const root = document.querySelector(".ca-elite-home");
    if (root) mutation.observe(root, { childList: true, subtree: true });
    const count = scan();
    if (!observer) added.forEach(reveal);
    document.addEventListener("pointerdown", onTap, true);
    document.addEventListener("click", onTap, true);
    console.info("[CAH V77] READY; cards:", count);
    return () => {
      document.removeEventListener("pointerdown", onTap, true);
      document.removeEventListener("click", onTap, true);
      mutation.disconnect();
      observer?.disconnect();
      if (active) active.classList.remove("cah-v77-active");
      added.forEach(el => el.classList.remove("cah-v77-card"));
      style.remove();
    };
  }, []);
  return null;
}