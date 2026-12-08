"use client";
import { useEffect } from "react";

// V75 mobile: direct inline visual styles, not dependent on hover media queries.
// Never prevents a click, navigation, input, or calculator action.
const TARGETS = '.cah-v30-tool,.ca-fuel-box,.ca-community-blogs-panel,.ca-community-news-panel,.ca-community-blog-card,.ca-community-news-item';
const PROPS = {
  'background-color': '#e8f6ff',
  'border-color': '#59a8d6',
  'box-shadow': '0 0 0 2px rgba(53,147,198,.5), 0 16px 32px rgba(8,48,80,.20)',
  'outline': '2px solid #72b9e0',
  'outline-offset': '-2px',
};
export default function CAHubbSpotlightV32() {
  useEffect(() => {
    let current = null;
    let saved = null;
    const clear = () => {
      if (current && saved) {
        Object.keys(PROPS).forEach(k => {
          const x = saved[k];
          if (x.value) current.style.setProperty(k, x.value, x.priority);
          else current.style.removeProperty(k);
        });
        current.removeAttribute('data-cah-v75-active');
      }
      current = null;
      saved = null;
    };
    const activate = (event) => {
      if (!window.matchMedia('(max-width: 767px), (hover: none), (pointer: coarse)').matches) return;
      const origin = event.target;
      const card = origin instanceof Element ? origin.closest(TARGETS) : null;
      if (card === current) return;
      clear();
      if (!card) return;
      current = card;
      saved = {};
      Object.entries(PROPS).forEach(([k,v]) => {
        saved[k] = { value: card.style.getPropertyValue(k), priority: card.style.getPropertyPriority(k) };
        card.style.setProperty(k,v,'important');
      });
      card.setAttribute('data-cah-v75-active','true');
      if (process.env.NODE_ENV === 'development') console.info('[CAH V75] mobile card selected:',card.className);
    };
    document.addEventListener('pointerdown',activate,true);
    document.addEventListener('touchstart',activate,{capture:true,passive:true});
    document.addEventListener('click',activate,true);
    if (process.env.NODE_ENV === 'development') console.info('[CAH V75] mounted; cards:',document.querySelectorAll(TARGETS).length);
    return () => {
      document.removeEventListener('pointerdown',activate,true);
      document.removeEventListener('touchstart',activate,true);
      document.removeEventListener('click',activate,true);
      clear();
    };
  }, []);
  return null;
}