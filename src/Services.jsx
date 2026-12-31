import React, { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "./lib/firebase";
import { MessageCircle } from "lucide-react";
import "./services.css";

export const services = [
  {
    id: "laser",
    name: "Épilation définitive & Laser",
    types: [
      {
        name: "Épilation définitive",
        description:
          "Précisez les zones que vous souhaitez traiter lors de la prise de rendez-vous. L’équipe vous présentera le déroulement des séances et les tarifs selon la zone.",
      },
      {
        name: "Laser",
        description:
          "Pour votre rendez-vous laser, indiquez la zone concernée et vos disponibilités. L’équipe vous expliquera les modalités de la séance et les précautions à prévoir.",
      },
    ],
  },
  {
    id: "hijama",
    name: "Hijama thérapeutique",
    types: [
      {
        name: "Hijama thérapeutique",
        description:
          "Réservez une séance de hijama à Nouaceur. Contactez l’équipe pour connaître les modalités de la séance, sa durée et les créneaux disponibles.",
      },
    ],
  },
  {
    id: "acupuncture",
    name: "Acupuncture",
    types: [
      {
        name: "Séance d’acupuncture",
        description:
          "Prenez rendez-vous pour une séance d’acupuncture à Nouaceur. L’équipe vous renseignera sur le déroulement, la durée et les créneaux disponibles.",
      },
    ],
  },
  {
    id: "microneedling",
    name: "Soins visage & Microneedling",
    types: [
      {
        name: "Soins visage",
        description:
          "Décrivez les besoins de votre peau et vos préférences. L’équipe vous présentera les soins du visage proposés à l’institut, leur durée et leurs tarifs.",
      },
      {
        name: "Microneedling",
        description:
          "Avant de réserver votre séance de microneedling, échangez avec l’équipe sur vos attentes, le déroulement du soin et les précautions à prendre avant et après le rendez-vous.",
      },
    ],
  },
  {
    id: "pedicure-medicale",
    name: "PÉDICURE MÉDICALE",
    types: [
      {
        name: "Pédicure médicale",
        description:
          "Soin des pieds et des ongles à l’institut de Nouaceur. Précisez vos besoins lors de la réservation pour que l’équipe puisse prévoir le temps nécessaire.",
      },
    ],
  },
  {
    id: "piercing",
    name: "Piercing",
    types: [
      {
        name: "Piercing d’oreille",
        description:
          "Prenez rendez-vous pour un piercing d’oreille à Nouaceur. L’équipe vous renseignera sur les emplacements proposés, les bijoux et les soins après le rendez-vous.",
      },
    ],
  },
];
export const serviceRef = (id) => doc(db, "services", id);
export function readTypes(snapshot, service) {
  if (!snapshot.exists()) return service.types;
  const types = snapshot.data().types;
  if (
    !Array.isArray(types) ||
    !types.every(
      (t) => typeof t?.name === "string" && typeof t.description === "string",
    )
  )
    throw Error("Format des prestations invalide.");
  return types.map(({ name, description }) => ({ name, description }));
}
export function ServiceDetails({ service, wa }) {
  const [types, setTypes] = useState(null);
  const [index, select] = useState(0);
  const [failed, setFailed] = useState(false);
  const [retry, reload] = useState(0);
  useEffect(() => {
    const fallback = () => setFailed(true);
    setFailed(false);
    setTypes(null);
    const timer = setTimeout(fallback, 12000);
    const stop = onSnapshot(
      serviceRef(service.id),
      { includeMetadataChanges: true },
      (snapshot) => {
        if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites)
          return;
        clearTimeout(timer);
        try {
          const fresh = readTypes(snapshot, service);
          setTypes(fresh);
          setFailed(false);
          select((previous) => (previous < fresh.length ? previous : 0));
        } catch {
          fallback();
        }
      },
      () => {
        clearTimeout(timer);
        fallback();
      },
    );
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [service, retry]);
  const type = types?.[index];
  const message = [
    "Bonjour Parapharmacie Daris, je souhaite réserver un rendez-vous à Nouaceur.",
    "Service : " + service.name,
    type && "Prestation : " + type.name,
    "Quelles sont vos disponibilités ?",
  ]
    .filter(Boolean)
    .join("\n");
  return (
    <div className="care-details">
      <h2>{service.name}</h2>
      {failed ? (
        <div role="alert">
          <p>Impossible de charger les prestations à jour.</p>
          <button
            className="primary"
            onClick={() => reload((value) => value + 1)}
          >
            Réessayer
          </button>
        </div>
      ) : types === null ? (
        <p role="status">Chargement…</p>
      ) : (
        <>
          <div
            className="care-options"
            role="group"
            aria-label="Choisir une prestation"
          >
            {types.map((item, i) => (
              <button
                key={i}
                aria-pressed={i === index}
                onClick={() => select(i)}
              >
                {item.name}
              </button>
            ))}
          </div>
          <p aria-live="polite">
            {type?.description ??
              "Contactez-nous pour connaître les prestations disponibles."}
          </p>
          <a
            className="primary"
            target="_blank"
            rel="noopener noreferrer"
            href={wa + "?text=" + encodeURIComponent(message)}
          >
            <MessageCircle size={19} />
            {type ? "Réserver sur WhatsApp" : "Nous contacter"}
          </a>
        </>
      )}
    </div>
  );
}
