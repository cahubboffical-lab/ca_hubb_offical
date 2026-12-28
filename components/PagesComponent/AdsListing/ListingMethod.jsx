"use client";

import {
  ArrowUpRight,
  ShieldCheck,
  Sparkles
} from "lucide-react";

import styles from "./ListingMethod.module.css";

const methods = [
  {
    id: "manual",
    label: "01 / CLASSIC",
    title: "Manual",
    description: "Enter your details at your own pace with full control.",
    action: "Get started"
  },
  {
    id: "chat",
    label: "02 / AI POWERED",
    title: "AI Chat",
    description: "Have a conversation. Let AI help prepare your listing.",
    action: "Start chatting"
  },
  {
    id: "voice",
    label: "03 / HANDS FREE",
    title: "AI Voice",
    description: "Describe your item naturally, using your voice.",
    action: "Start speaking"
  }
];

function Illustration({ type }) {
  if (type === "manual") {
    return (
      <svg viewBox="0 0 120 90" aria-hidden="true">
        <rect
          x="31" y="8" width="58" height="75" rx="8"
          fill="#FFFFFF" stroke="#293850" strokeWidth="1.5"
        />
        <rect
          x="46" y="4" width="28" height="12" rx="4"
          fill="#293850"
        />
        {[29, 45, 61].map(y => (
          <g key={y}>
            <rect
              x="41" y={y} width="8" height="8" rx="2"
              fill="#F4E6C8"
            />
            <path
              d={`M42 ${y + 4} l2 2 l4 -5`}
              stroke="#B68A32"
              strokeWidth="1.5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="55" y={y + 2} width="23" height="3"
              rx="1.5" fill="#B9C3D0"
            />
          </g>
        ))}
      </svg>
    );
  }

  if (type === "chat") {
    return (
      <svg viewBox="0 0 120 90" aria-hidden="true">
        <rect
          x="12" y="12" width="68" height="29"
          rx="10" fill="#FFFFFF"
        />
        <path
          d="M24 37 L24 48 L37 39"
          fill="#FFFFFF"
        />
        <rect
          x="24" y="22" width="43" height="3"
          rx="1.5" fill="#9AA8BA"
        />
        <rect
          x="24" y="29" width="29" height="3"
          rx="1.5" fill="#9AA8BA"
        />
        <rect
          x="44" y="49" width="65" height="28"
          rx="10" fill="#ECAE40"
        />
        <path
          d="M96 73 L96 84 L84 75"
          fill="#ECAE40"
        />
        {[61, 76, 91].map(x => (
          <circle
            key={x}
            cx={x} cy="63" r="3"
            fill="#293850"
          />
        ))}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <circle
        cx="60" cy="44" r="35"
        fill="#F7EDDA"
      />
      <circle
        cx="60" cy="44" r="27"
        fill="#FFFFFF" stroke="#E9D7B1"
      />
      <rect
        x="52" y="23" width="16" height="32"
        rx="8" fill="#293850"
      />
      <path
        d="M44 43 V47 A16 16 0 0 0 76 47 V43 M60 63 V71 M50 71 H70"
        fill="none"
        stroke="#293850"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {[13, 21, 99, 107].map(x => (
        <rect
          key={x}
          x={x}
          y={x === 21 || x === 99 ? 32 : 39}
          width="3"
          height={x === 21 || x === 99 ? 24 : 10}
          rx="1.5"
          fill="#C89D48"
        />
      ))}
    </svg>
  );
}

export default function ListingMethod({ onSelect }) {
  const aiEnabled = process.env.NEXT_PUBLIC_LISTING_AI_ENABLED !== "false";

  return (
    <section
      className={styles.studio}
      aria-labelledby="listing-method-title"
    >
      <div className={styles.heading}>
        <h2 id="listing-method-title">
          Your listing. Your way.
        </h2>

        <p>
          Three simple ways to turn your item into a listing.
        </p>
      </div>

      <div className={styles.grid}>
        {methods.map(method => {
          const featured = method.id === "chat";
          const disabled =
            method.id !== "manual" && !aiEnabled;

          return (
            <button
              key={method.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(method.id)}
              className={[
                styles.card,
                featured ? styles.featured : ""
              ].join(" ")}
              aria-label={method.title + " listing"}
            >
              <span className={styles.cardTop}>
                <span>{method.label}</span>

                {featured && (
                  <Sparkles size={17} strokeWidth={1.7} />
                )}
              </span>

              <span className={styles.illustration}>
                <Illustration type={method.id} />
              </span>

              <span className={styles.cardTitle}>
                {method.title}
              </span>

              <span className={styles.description}>
                {method.description}
              </span>

              <span className={styles.cardBottom}>
                <span>
                  {disabled ? "Coming soon" : method.action}
                </span>

                <ArrowUpRight size={17} strokeWidth={1.8} />
              </span>
            </button>
          );
        })}
      </div>

      <div className={styles.footer}>
        <ShieldCheck size={17} strokeWidth={1.7} />
        <span>
          Secure by design. Always in your control.
        </span>
      </div>
    </section>
  );
}