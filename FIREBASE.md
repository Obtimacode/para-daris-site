# Parapharmacie Daris — accès au catalogue

Le site utilise Firebase Authentication et Cloud Firestore dans le projet `para-daris`. Aucune ressource Cloud Storage n’est requise. Les images restent des URL HTTPS.

## Configuration initiale

1. Dans [Firebase Authentication](https://console.firebase.google.com/project/para-daris/authentication/providers), activez le fournisseur **Adresse e-mail/Mot de passe**. Dans Utilisateurs, créez ou sélectionnez votre compte administrateur et copiez son UID. Ne placez aucun identifiant de connexion dans Git.
2. Dans [Firestore → Règles](https://console.firebase.google.com/project/para-daris/firestore/rules), appliquez les règles du fichier [firestore.rules](firestore.rules). Si le projet contient d’autres collections, conservez leurs règles spécifiques et vérifiez qu’aucune règle générale ne donne accès en écriture. Le déploiement GitHub Pages ne publie pas ces règles.
3. Dans [Firestore → Données](https://console.firebase.google.com/project/para-daris/firestore/data), créez le document `admins/<UID>` avec l’UID exact du compte comme identifiant et un champ booléen `active` égal à `true`. Passez-le à `false` pour retirer la permission.
4. Connectez-vous via `/#/admin` et utilisez **Importer products.json** avant d’ajouter de nouveaux produits. L’import complète uniquement les documents manquants et enregistre le marqueur `catalogMeta/productsImport` dans la même transaction. Les produits existants restent inchangés.

Les visiteurs peuvent lire le catalogue sans se connecter. La boutique consulte Firestore au chargement et utilise la copie locale si la collection est vide ou indisponible. La suppression du dernier produit réactive donc la copie locale. Le gestionnaire modifie uniquement les documents Firestore.
