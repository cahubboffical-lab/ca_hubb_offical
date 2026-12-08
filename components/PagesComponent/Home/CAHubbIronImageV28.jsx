"use client";

import { useCallback, useState } from "react";
import CustomImage from "@/components/Common/CustomImage";

// Uses the EXISTING Home Appliances image. Never substitutes another product.
// Only transparent pixels connected to the outside of the product are removed.
// Some external image servers forbid browser pixel access; in that case keep original.
export default function CAHubbIronImageV29({ src, ...props }) {
  const [cutout, setCutout] = useState(null);
  const [attemptedSrc, setAttemptedSrc] = useState(null);

  const removeBackdrop = useCallback((event) => {
    const img = event.currentTarget;
    if (!img || !img.naturalWidth || !img.naturalHeight || attemptedSrc === src) return;
    setAttemptedSrc(src);
    try {
      const scale = Math.min(1, 600 / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;
      const n = w * h;
      const seen = new Uint8Array(n);
      const queue = new Int32Array(n);
      let head = 0, tail = 0;
      const lightNeutral = (i) => {
        const k = i * 4;
        const r = data[k], g = data[k + 1], b = data[k + 2];
        return Math.min(r, g, b) >= 172 && Math.max(r, g, b) - Math.min(r, g, b) <= 44;
      };
      const enqueue = (i) => {
        if (seen[i] || !lightNeutral(i)) return;
        seen[i] = 1;
        queue[tail++] = i;
      };
      // Find only the light, neutral BACKGROUND touching the photo's boundary.
      for (let x = 0; x < w; x++) { enqueue(x); enqueue((h - 1) * w + x); }
      for (let y = 0; y < h; y++) { enqueue(y * w); enqueue(y * w + w - 1); }
      if (!tail) return;
      while (head < tail) {
        const i = queue[head++];
        const x = i % w;
        const y = (i / w) | 0;
        if (x) enqueue(i - 1);
        if (x + 1 < w) enqueue(i + 1);
        if (y) enqueue(i - w);
        if (y + 1 < h) enqueue(i + w);
      }
      // Do not claim transparency if there was too little detectable background.
      if (tail < n * 0.06 || tail > n * 0.91) return;
      for (let i = 0; i < n; i++) {
        if (seen[i]) data[i * 4 + 3] = 0;
      }
      ctx.putImageData(imageData, 0, 0);
      setCutout({ src, url: canvas.toDataURL("image/png") });
    } catch (_) {
      // CORS or image decoding limitations: leave the original intact.
    }
  }, [attemptedSrc, src]);

  if (cutout?.src === src) {
    return <img src={cutout.url} alt={props.alt || "Home Appliances"} className={props.className} style={{ objectFit: "contain" }} width={props.width} height={props.height} loading="lazy" />;
  }
  return <CustomImage src={src} {...props} onLoad={removeBackdrop} />;
}
