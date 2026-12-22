import React from "react";
import {
  ArrowUpRight,
  MapPin,
  ShieldCheck,
  Sparkles,
  Droplet,
  Waves,
  Flower2,
} from "lucide-react";

const colors = {
  gold: ["#816039", "#c6a365", "#fff9cc", "#ba914e", "#f9e8b5", "#865b2e"],
  glass: [
    "#062922",
    "#176053",
    "#468777",
    "#135347",
    "#0a3a35",
    "#03211e",
    "#17584c",
  ],
  ivory: ["#b8ae9b", "#eee8d9", "#fffef9", "#f6f3ea", "#e4dfd1", "#b5ab99"],
  stone: ["#b5a185", "#ece3ce", "#f7efdf", "#cec1a5"],
  leaf: ["#193f32", "#487258", "#9da47a"],
};
function Label({ y, name, light = false }) {
  return (
    <g
      transform={"translate(0 " + y + ")"}
      textAnchor="middle"
      fill={light ? "#fff9e8" : "#0b4f4a"}
    >
      <text fontSize="32" fontFamily="Cormorant" fontWeight="600">
        Daris
      </text>
      <text y="12" fontSize="6" letterSpacing="1.6">
        PARAPHARMACIE
      </text>
      <path d="M-15 24H15" stroke="#c8a96a" />
      <text y="40" fontSize="8" letterSpacing="1.4">
        {name}
      </text>
    </g>
  );
}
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
export function Atelier({ slide }) {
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
        {slide === 0 ? (
          <g>
            <ellipse
              cx="373"
              cy="345"
              rx="84"
              ry="9"
              fill="#816b4a"
              filter="url(#blur)"
            />
            <g transform="translate(366 0)">
              <path d="M-70 81Q0 73 70 81L50 299H-50Z" fill="url(#ivory)" />
              <path d="M-69 88H69M-67 91H67" stroke="#bfb7a5" />
              <rect x="-51" y="294" width="102" height="11" fill="url(#gold)" />
              <rect
                x="-51"
                y="305"
                width="102"
                height="41"
                rx="5"
                fill="url(#ivory)"
              />
              <Label y={166} name="HYDRATATION" />
              <text y="268" textAnchor="middle" fontSize="9" fill="#6d7165">
                100 ml
              </text>
            </g>
            <ellipse
              cx="340"
              cy="431"
              rx="216"
              ry="14"
              fill="#645336"
              opacity=".6"
              filter="url(#blur)"
            />
            <g transform="translate(221 0)">
              <rect
                x="-18"
                y="133"
                rx="18"
                width="36"
                height="83"
                fill="url(#ivory)"
              />
              <rect
                x="-41"
                y="199"
                width="82"
                height="58"
                rx="6"
                fill="url(#gold)"
              />
              <path
                d="M-39 254H39V266Q61 272 61 297V414Q61 432 45 432H-45Q-61 432 -61 414V297Q-61 272 -39 266Z"
                fill="url(#glass)"
              />
              <path
                d="M-48 305V404M-43 305V404"
                stroke="white"
                strokeWidth="2"
                opacity=".23"
              />
              <Label y={335} name="SÉRUM ÉCLAT" light />
              <text y="408" textAnchor="middle" fontSize="8" fill="#fff">
                30 ml
              </text>
            </g>
            <g transform="translate(449 0)">
              <rect
                x="-98"
                y="348"
                width="196"
                height="101"
                rx="20"
                fill="url(#ivory)"
              />
              <rect
                x="-98"
                y="315"
                width="196"
                height="45"
                rx="9"
                fill="url(#gold)"
              />
              <path d="M-96 357H96" stroke="#71582d" strokeWidth="2" />
              <Label y={393} name="CRÈME DE SOIN" />
            </g>
          </g>
        ) : null}
      </svg>
      {slide !== 0 && (
        <img src={import.meta.env.BASE_URL + (slide === 1 ? "p1.webp" : "p0.webp")} alt="" />
      )}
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
        {["Laser", "Hijama", "Microneedling", "Onglerie"].map((name, i) => {
          const Icon = [Sparkles, Droplet, Waves, Flower2][i];
          return (
            <a
              key={name}
              target="_blank"
              rel="noreferrer"
              href={
                wa +
                "?text=" +
                encodeURIComponent(
                  "Bonjour Parapharmacie Daris, je souhaite réserver une séance de " +
                    name +
                    " à Nouaceur. Quelles sont vos disponibilités ?",
                )
              }
            >
              <div>
                0{i + 1}
                <Icon strokeWidth={1.2} />
              </div>
              <h3>{name}</h3>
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
