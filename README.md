# Paroles à trous

Application web pour mobile qui aide à apprendre des chansons avec des paroles à trous.

- **Apprendre** : les paroles s'affichent 3 lignes par 3, avec des trous placés au hasard. La taille des trous (1 à 8 mots) et leur quantité sont réglables. Les petits mots (« si », « un », « elle »…) ne sont jamais cachés seuls, mais avec un mot voisin.
  - *Par écrit* : tu saisis les mots manquants et l'application corrige. Majuscules, accents et ponctuation ne comptent pas.
  - *À voix haute* : tu dis les mots, puis tu affiches les paroles pour vérifier.
- **N'oubliez pas les paroles** : une version karaoké est lue dans le lecteur YouTube, les paroles défilent en rythme et chaque trou se dévoile une fois la ligne chantée.

## Lancer avec Docker

```sh
docker compose up -d --build
```

L'application est sur <http://localhost:8080>. Sur le téléphone, connecté au même Wi-Fi, ouvre `http://<adresse IP de l'ordinateur>:8080`.

Pour changer de port : `PORT=9000 docker compose up -d` (PowerShell : `$env:PORT=9000; docker compose up -d`).

Les chansons sont conservées dans le volume Docker `songs`. `docker compose down` les garde, `docker compose down -v` les efface.

> L'application n'a pas de comptes : toute personne qui y accède peut lire, modifier et supprimer les chansons. Garde-la sur ton réseau, ou place-la derrière un proxy avec authentification.

## Synchroniser les paroles

Deux possibilités :

1. Coller des paroles au format LRC, où chaque ligne commence par son temps : `[00:12.50]Première ligne`.
2. Coller du texte simple, ajouter le lien YouTube, puis toucher « La ligne commence » au début de chaque ligne pendant une écoute.

Si les paroles arrivent trop tôt ou trop tard, règle « Décalage des paroles » pendant la lecture.

## Développer

Il faut Node.js 24 ou plus récent.

```sh
npm install
npm run dev:server   # API sur le port 3000
npm run dev          # interface, dans un second terminal
npm test
```

Interface en React et TypeScript (`src/`), serveur Express et base SQLite (`server/`).
