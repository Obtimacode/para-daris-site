import React from "react";
import "./delivery.css";

export const deliveryZones = [
  {
    id: "local",
    name: "Nouaceur / Deroua",
    fee: 0,
    label: "Livraison gratuite : Nouaceur et Deroua",
  },
  {
    id: "casablanca",
    name: "Casablanca",
    fee: 20,
    label: "Casablanca : 20 DH",
  },
  {
    id: "morocco",
    name: "Hors Casablanca",
    fee: 35,
    label: "Hors Casablanca (Maroc) : 35 DH",
  },
];

export function DeliveryRates() {
  return (
    <ul className="delivery-rates" aria-label="Tarifs de livraison">
      {deliveryZones.map((zone) => (
        <li key={zone.id}>{zone.label}</li>
      ))}
    </ul>
  );
}
