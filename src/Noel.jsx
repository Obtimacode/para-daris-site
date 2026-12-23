import React from "react";
import { Gift, ArrowRight } from "lucide-react";

function Pine({ side }) {
  const id = React.useId();
  return (
    <svg aria-hidden="true" className={"pine " + side} viewBox="0 0 178 123">
      <defs>
        <g id={id} strokeLinecap="round">
          <path
            d="M0 0Q35 -8 77 0"
            stroke="#85632e"
            strokeWidth="2"
            fill="none"
          />
          {[...Array(17)].map((_, i) => {
            let x = i * 4,
              y = -4 * Math.sin(i * 0.18),
              h = 16 - i * 0.56;
            return (
              <path
                key={i}
                d={
                  "M" +
                  x +
                  " " +
                  y +
                  " q9 -3 17 -" +
                  h +
                  " M" +
                  x +
                  " " +
                  y +
                  " q6 8 18 " +
                  h
                }
                fill="none"
                stroke={["#184e39", "#336543", "#578063", "#20533a"][i % 4]}
                strokeWidth={2.1 - i * 0.05}
              />
            );
          })}
        </g>
        <radialGradient id={id + "berry"} cx=".34" cy=".25" r=".72">
          <stop stopColor="#ffab8a" />
          <stop offset=".36" stopColor="#cd3343" />
          <stop offset="1" stopColor="#7b1424" />
        </radialGradient>
      </defs>
      <path
        d="M10 113Q7 2 166 12M16 96Q21 5 143 22"
        stroke="#cea259"
        fill="none"
        strokeWidth="1.2"
      />
      {[
        [2, 5, 76],
        [6, 7, 48],
        [12, 3, 23],
        [5, 4, 6],
        [52, 9, 3],
        [3, 44, 69],
      ].map(([x, y, a], i) => (
        <use
          key={i}
          href={"#" + id}
          transform={
            "translate(" +
            x +
            " " +
            y +
            ") rotate(" +
            a +
            ") scale(" +
            (i < 4 ? 1 : 0.73) +
            ")"
          }
        />
      ))}
      {[
        [24, 26, 8],
        [39, 23, 6],
        [26, 40, 5],
        [67, 12, 5],
        [13, 61, 6],
      ].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill={"url(#" + id + "berry)"} />
      ))}
      <path
        fill="#ecbe65"
        d="M55 31l3 8 9 2-9 3-3 10-3-10-9-3 9-2zm61-17 2 6 7 2-7 2-2 7-2-7-7-2 7-2z"
      />
      <g fill="#e5b760" stroke="#ffefbf">
        {[
          [7, 83],
          [62, 23],
          [90, 15],
          [139, 12],
          [18, 51],
          [15, 97],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="3.5" />
        ))}
      </g>
    </svg>
  );
}
export function Corners() {
  return (
    <>
      <Pine side="start" />
      <Pine side="end" />
    </>
  );
}
export function Snow() {
  return (
    <div className="flakes" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <i key={i} />
      ))}
    </div>
  );
}
export function Holiday({ open }) {
  return (
    <section className="holiday">
      <Gift size={38} strokeWidth={1.3} />
      <div>
        <h2>Offre de fin d’année</h2>
        <p>
          5 % de réduction dès 300 DH d’achats · Code appliqué automatiquement
        </p>
      </div>
      <strong>DARIS2026</strong>
      <button onClick={open}>
        Voir les offres <ArrowRight size={17} />
      </button>
    </section>
  );
}
