import React from "react";
import { Clock, MapPin, Navigation, ShieldCheck } from "lucide-react";

export function StoreInfo() {
  return (
    <div className="store-info">
      <address>
        <MapPin size={17} />
        <span>
          Résidence perle4, Magasin N°2, Pôle urbain, Nouaceur 27182 <br />
          Plus Code : 9CRR+66R
        </span>
      </address>
      <p>
        <Clock size={17} />
        Du lundi au samedi de 09:00 à 21:00
      </p>
      <a
        className="directions"
        href="https://www.google.com/maps/search/?api=1&query=9CRR%2B66R%20Nouaceur%2027182"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Navigation size={16} />
        Itinéraire Google Maps
      </a>
    </div>
  );
}
const shipping =
  "Nous livrons à Nouaceur et partout au Maroc. Comptez en général 24 à 48 h après confirmation, selon la destination. La livraison est gratuite à Nouaceur et Deroua, coûte 20 DH à Casablanca et 35 DH ailleurs au Maroc. Les frais et le total à régler s’affichent après le choix de votre zone.";
const returns =
  "Pour une vente à distance, vous disposez en principe de 7 jours francs à partir de la réception du bien pour vous rétracter sans justification ni pénalité. Ce délai passe à 30 jours si les informations obligatoires ne sont pas confirmées par écrit. Les frais de retour peuvent rester à votre charge.";
export const topics = [
  {
    title: "Livraison & Retours",
    sections: [
      ["Recevoir votre commande", shipping],
      ["Changer d’avis", returns],
      [
        "Organiser un retour",
        "Contactez Daris par téléphone ou WhatsApp avec la référence de commande afin de convenir du retour. Les exceptions légales concernent notamment les articles personnalisés, rapidement périssables ou qui, par nature, ne peuvent être réexpédiés. En cas de rétractation valable, les sommes versées sont remboursées au plus tard 15 jours après son exercice.",
      ],
      [
        "Produit endommagé ou erreur",
        "Signalez-nous le problème avec votre référence et, si possible, une photo du produit. Vos garanties légales restent applicables.",
      ],
    ],
  },
  {
    title: "Politique de confidentialité",
    sections: [
      [
        "Vos données et leur usage",
        "Parapharmacie Daris à Nouaceur utilise votre nom, téléphone, ville, adresse et panier pour traiter votre demande, organiser la livraison et assurer le suivi. Ces renseignements sont nécessaires à la livraison. Pour une réservation, seuls le soin choisi et le lieu sont préremplis. N’envoyez pas de données médicales.",
      ],
      [
        "WhatsApp et livraison",
        "Le formulaire prépare un lien WhatsApp contenant les informations saisies. Ouvrir ce lien les communique à WhatsApp et peut laisser une trace dans l’historique du navigateur. Daris reçoit le message lorsque vous l’envoyez. Les coordonnées nécessaires à la livraison peuvent être communiquées au transporteur. Les services tiers peuvent traiter des données hors du Maroc.",
      ],
      [
        "Sur votre appareil",
        "Votre panier et vos favoris restent dans le stockage local de ce navigateur jusqu’à leur suppression. Vous pouvez les retirer dans la boutique ou effacer les données du site. Le site est hébergé sur GitHub Pages et charge les photos des produits depuis para-daris.ma. Ces services reçoivent les données techniques de connexion.",
      ],
      [
        "Vos droits",
        "Pour exercer vos droits d’accès, de rectification et d’opposition dans les conditions de la loi marocaine 09-08, contactez Daris aux coordonnées ci-dessous. Vous pouvez également saisir la CNDP.",
      ],
    ],
  },
  {
    title: "Conditions générales de vente",
    sections: [
      [
        "Vendeur et produits",
        "Parapharmacie Daris, à Nouaceur, propose les articles du catalogue dans la limite des stocks disponibles. Vérifiez la désignation, le format et les quantités avant de transmettre votre demande. Les réservations en institut sont confirmées séparément.",
      ],
      [
        "Prix et remise",
        "Les prix sont exprimés en dirhams marocains. Le prix promotionnel affiché s’applique lorsqu’il est disponible. Dès 300 DH de produits, le code DARIS2026 déduit automatiquement 5 % du sous-total, hors livraison.",
      ],
      [
        "Commande et paiement",
        "Le message WhatsApp constitue une demande de commande. Vous pouvez corriger votre panier avant l’envoi. Daris vous confirme la disponibilité, le montant et le délai. La commande est validée après votre accord sur ces éléments. Vous réglez à la livraison, sans paiement en ligne.",
      ],
      ["Livraison", shipping],
      [
        "Rétractation et réclamations",
        returns +
          " Consultez « Livraison & Retours » pour les exceptions et les modalités de remboursement. Pour toute réclamation, contactez Daris. La vente est soumise au droit marocain, notamment à la loi 31-08.",
      ],
    ],
  },
];
export function Trust({ topic, children }) {
  return (
    <section className="trust">
      <div className="kicker">
        <ShieldCheck size={17} />
        Parapharmacie Daris
      </div>
      <h2>{topic.title}</h2>
      {topic.sections.map(([title, body]) => (
        <div key={title}>
          <h3>{title}</h3>
          <p>{body}</p>
        </div>
      ))}
      <StoreInfo />
      {children}
      <a
        className="reference"
        href={
          topic === topics[1]
            ? "https://www.cndp.ma/conformite-des-sites-web/"
            : "https://mcinet.gov.ma/sites/default/files/Guide%20du%20consommateur%20-%20FR.pdf#page=11"
        }
        target="_blank"
        rel="noreferrer"
      >
        {topic === topics[1]
          ? "CNDP · Protection des données"
          : "Guide du consommateur · Ministère de l’Industrie et du Commerce"}
      </a>
    </section>
  );
}
