import React from "react";
import {
  ArrowUpRight,
  MapPin,
  ShieldCheck,
  Sparkles,
  Droplet,
  Waves,
  Footprints,
} from "lucide-react";

const colors = {
  stone: ["#b5a185", "#ece3ce", "#f7efdf", "#cec1a5"],
  leaf: ["#193f32", "#487258", "#9da47a"],
};
function Branch({ x, y, angle }) {
  return (
    <g transform={"translate(" + x + " " + y + ") rotate(" + angle + ")"}>
      <path
        d="M0 0Q-20 -115 28 -282"
        fill="none"
        stroke="#596641"
        strokeWidth="2"
      />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g
          key={i}
          transform={
            "translate(" +
            [0, -5, -5, -2, 5, 11, 20][i] +
            " " +
            -i * 38 +
            ") rotate(" +
            (i % 2 ? 44 : -47 + i * 6) +
            ")"
          }
        >
          <path d="M0 0Q-29 -49 3 -103Q31 -60 0 0" fill="url(#leaf)" />
          <path d="M0 0L3 -95" stroke="#d7cf9c" opacity=".45" />
        </g>
      ))}
    </g>
  );
}
export function Atelier({ image }) {
  return (
    <div className="scene" aria-hidden="true">
      <svg viewBox="0 0 700 490" preserveAspectRatio="xMidYMax meet">
        <defs>
          {Object.entries(colors).map(([id, stops]) => (
            <linearGradient key={id} id={id}>
              {stops.map((color, i) => (
                <stop
                  key={i}
                  offset={i / (stops.length - 1)}
                  stopColor={color}
                />
              ))}
            </linearGradient>
          ))}
          <filter id="blur">
            <feGaussianBlur stdDeviation="10" />
          </filter>
          <filter id="grain">
            <feTurbulence
              baseFrequency=".5"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <radialGradient id="halo">
            <stop stopColor="#fffdf0" />
            <stop offset="1" stopColor="#fffdf0" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="355" cy="240" r="284" fill="url(#halo)" />
        <circle
          cx="346"
          cy="263"
          r="221"
          stroke="#c8a96a"
          strokeWidth=".9"
          fill="none"
        />
        <g opacity=".35" filter="url(#blur)">
          <Branch x={750} y={80} angle={-106} />
        </g>
        <Branch x={625} y={445} angle={-22} />
        <Branch x={570} y={436} angle={13} />
        <ellipse
          cx="405"
          cy="468"
          rx="275"
          ry="23"
          filter="url(#blur)"
          fill="#665336"
          opacity=".4"
        />
        <path d="M67 433H604V496H67Z" fill="url(#stone)" />
        <ellipse cx="335" cy="432" rx="269" ry="34" fill="#f9f4e9" />
        <path d="M236 342H516V416Q376 443 236 416Z" fill="url(#stone)" />
        <ellipse cx="376" cy="342" rx="140" ry="20" fill="#fff9ec" />
        <g opacity=".22" filter="url(#grain)">
          <rect x="107" y="426" width="452" height="60" />
        </g>
      </svg>
      <img src={image} fetchPriority="high" alt="" />
      <div className="seal">
        <ShieldCheck size={25} />
        <div>
          Produits authentiques<small>Parapharmacie · Nouaceur</small>
        </div>
      </div>
    </div>
  );
}
export function Services({ wa }) {
  return (
    <section id="soins">
      <div className="kicker">
        <MapPin size={15} /> Espace beauté · Nouaceur
      </div>
      <h2>Nos soins en institut</h2>
      <div className="care">
        {[
          ["laser", "Épilation définitive au laser"],
          ["hijama", "Hijama thérapeutique"],
          ["microneedling", "Soins visage & Microneedling"],
          ["pedicure-medicale", "PÉDICURE MÉDICALE"],
        ].map(([file, name], i) => {
          const Icon = [Sparkles, Droplet, Waves, Footprints][i];
          return (
            <a
              key={name}
              className={i === 3 ? "pedicure" : undefined}
              target="_blank"
              rel="noreferrer"
              href={
                wa +
                "?text=" +
                encodeURIComponent(
                  "Bonjour Parapharmacie Daris, je souhaite réserver un rendez-vous pour le soin : " +
                    name +
                    (i === 3 ? " (soin médical des pieds et des ongles)" : "") +
                    " à Nouaceur. Quelles sont vos disponibilités ?",
                )
              }
            >
              <img
                src={
                  import.meta.env.BASE_URL + "images/services/" + file + ".webp"
                }
                width="880"
                height="1100"
                alt=""
                loading="lazy"
                decoding="async"
              />
              <div className="medal">
                <Icon size={16} strokeWidth={1.4} /> 0{i + 1}
              </div>
              <h3>{name}</h3>
              {i === 3 && <p>Soin médical des pieds et des ongles</p>}
              <span>
                Réserver sur WhatsApp <ArrowUpRight size={16} />
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
export function Benefits({ amount, money }) {
  return (
    <div className="benefits" aria-live="polite">
      {[300, 800].map((goal, i) => (
        <div key={goal}>
          <p>
            {i ? "Livraison offerte" : "DARIS2026 · −5 %"}{" "}
            <b>
              {amount >= goal
                ? i
                  ? "Acquise"
                  : "Appliqué"
                : "Encore " + money(goal - amount)}
            </b>
          </p>
          <progress
            value={Math.min(amount, goal)}
            max={goal}
            aria-label={i ? "Livraison offerte" : "DARIS2026"}
          />
          <small>Dès {goal} DH d’achats</small>
        </div>
      ))}
    </div>
  );
}
