"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Only hides the small back arrow beside the "News Details" heading on /news/[id].
// Never changes navigation links, document content or any other page.
export default function CAHubbNewsBackV30() {
  const pathname = usePathname();
  useEffect(() => {
    if (!/^\/news\/[^/]+\/?$/.test(pathname || "")) return;
    const marked = new Set();
    const hide = () => {
      const headings = [...document.querySelectorAll("h1,h2,h3,h4")].filter(el=>el.textContent?.trim().toLowerCase()==="news details");
      headings.forEach(h => {
        const row=h.parentElement;
        if (!row) return;
        for (const el of row.children) {
          if (el === h || !el.matches("a,button")) continue;
          const text=(el.textContent||"").trim();
          const isBack = text==="←" || text==="‹" || text==="<" || /back/i.test(el.getAttribute("aria-label")||"") || (text==="" && !!el.querySelector("svg"));
          if (isBack) { el.setAttribute("data-cah-v30-news-back", "hidden"); marked.add(el); }
        }
      });
    };
    hide();
    const observer=new MutationObserver(hide);
    observer.observe(document.body,{childList:true,subtree:true});
    return () => {observer.disconnect();marked.forEach(el=>el.removeAttribute("data-cah-v30-news-back"))};
  },[pathname]);
  return null;
}
