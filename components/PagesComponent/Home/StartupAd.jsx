"use client";

import { useEffect, useRef, useState } from "react";

const HIDE_DURATION = 24 * 60 * 60 * 1000;

export default function StartupAd() {
  const [ad, setAd] = useState(null);
  const dialog = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadAd() {
      try {
        const response = await fetch(
          "https://admin.cahubb.com/api/startup-ads",
          {
            cache: "no-store",
            signal: controller.signal
          }
        );

        if (!response.ok) return;

        const result = await response.json();
        const item = result.data;

        if (
          result.error ||
          !item?.is_active ||
          !item?.image
        ) return;

        const image = new URL(item.image);
        if (image.protocol !== "https:") return;

        const key = `cahubb-startup-hide-${item.id}`;

        try {
          const hiddenUntil = Number(
            localStorage.getItem(key) || 0
          );

          if (hiddenUntil > Date.now()) return;

          localStorage.removeItem(key);
        } catch {}

        if (!controller.signal.aborted) {
          setAd({ ...item, key });
        }
      } catch {}
    }

    loadAd();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (ad && dialog.current && !dialog.current.open) {
      dialog.current.showModal();
    }
  }, [ad]);

  function closeAd() {
    dialog.current?.close();
    setAd(null);
  }

  function hideFor24Hours() {
    if (!ad) return;

    try {
      localStorage.setItem(
        ad.key,
        String(Date.now() + HIDE_DURATION)
      );
    } catch {
      window.alert("Browser storage is unavailable. The advertisement cannot be hidden for 24 hours.");
      return;
    }

    closeAd();
  }

  if (!ad) return null;

  let link = null;

  try {
    const parsed = new URL(ad.url);

    if (["https:", "http:"].includes(parsed.protocol)) {
      link = parsed.href;
    }
  } catch {}

  const image = (
    <img
      src={ad.image}
      alt={ad.name || "CA HUBB promotion"}
      onError={closeAd}
      style={{
        display: "block",
        width: "100%",
        maxHeight: "70dvh",
        objectFit: "contain",
        borderRadius: "12px 12px 0 0"
      }}
    />
  );

  return (
    <dialog
      ref={dialog}
      aria-label="CA HUBB startup advertisement"
      onCancel={(event) => {
        event.preventDefault();
        closeAd();
      }}
      className="cah-startup-dialog"
    >
      <button
        type="button"
        aria-label="Close advertisement"
        onClick={closeAd}
        className="cah-startup-close"
      >
        &times;
      </button>

      {link ? (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          onClick={closeAd}
        >
          {image}
        </a>
      ) : image}

      <div className="cah-startup-footer">
        <button
          type="button"
          className="cah-startup-hide"
          onClick={hideFor24Hours}
        >
          Hide for 24 hours
        </button>
      </div>
    </dialog>
  );
}
