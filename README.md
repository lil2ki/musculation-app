# Iron Log — Carnet de Musculation avec comptes & vidéos partagées

App React + TypeScript + Vite + Tailwind + Supabase (comptes, base de données, vidéos).
Programme personnalisable, bibliothèque de 54 exercices avec carte du corps, suivi de séances,
statistiques de force et de composition corporelle, section footing (course/marche), et vidéos
d'exercices partagées entre tous les comptes.

## 1. Créer le projet Supabase (gratuit)

1. Va sur [supabase.com](https://supabase.com) → crée un compte → **New project** (choisis un mot de
   passe de base de données, note-le).
2. Une fois le projet créé, va dans **SQL Editor** → **New query**, colle tout le contenu du fichier
   `supabase/schema.sql` de ce projet → **Run**. Ça crée toutes les tables, les règles de sécurité
   (chacun ne voit que ses propres séances/poids/records) et le bucket de stockage vidéo partagé.
3. Va dans **Project Settings → API** : copie l'**URL** et la clé **anon public**.
4. Va dans **Authentication → Providers** : l'authentification par e-mail/mot de passe est activée
   par défaut, rien à faire. (Optionnel : dans **Authentication → Settings**, tu peux désactiver la
   confirmation par e-mail si tu veux que les comptes soient utilisables immédiatement sans clic de
   confirmation — pratique pour un usage entre amis.)

## 2. Configurer le projet

```bash
cp .env.example .env
```
Remplis `.env` avec l'URL et la clé anon copiées à l'étape 1.

```bash
npm install
npm run dev
```

## 3. Déployer sur Vercel

1. Pousse ce dossier sur un repo GitHub (ou dépose-le directement sur Vercel).
2. Sur [vercel.com](https://vercel.com) → **New Project** → importe le repo.
3. Dans les réglages du projet Vercel → **Environment Variables**, ajoute :
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   (mêmes valeurs que ton `.env`)
4. Déploie. Chaque personne qui visite l'URL peut créer son propre compte.

## Comptes & confidentialité — ce qui est privé, ce qui est partagé

- **Privé par compte** (personne d'autre ne peut le voir) : séances, historique, poids, % de graisse,
  records personnels, programme d'entraînement, séances de footing.
- **Partagé entre tous les comptes** : les exercices personnalisés créés par n'importe qui, et les
  vidéos ajoutées pour chaque exercice. Si quelqu'un ajoute une vidéo pour « Développé couché barre »,
  elle apparaît immédiatement pour tout le monde sur la fiche de cet exercice — personne n'a besoin de
  la réimporter.
- La sécurité est appliquée côté base de données (Row Level Security), pas seulement côté app : même
  en modifiant le code, un compte ne peut techniquement pas lire les données privées d'un autre.

## Vidéos

- 30 secondes maximum, vérifié avant l'envoi (l'app lit la durée du fichier et refuse si trop long).
- Stockées dans Supabase Storage (bucket `exercise-videos`, lecture publique pour que la vidéo
  s'affiche facilement, mais l'ajout/la suppression nécessite d'être connecté).
- Une vidéo par exercice ; si quelqu'un en ajoute une nouvelle, elle remplace l'ancienne.

## Footing

Nouvel onglet « Footing » : enregistre une sortie course ou marche (distance + durée), l'app calcule
l'allure et une estimation des calories brûlées (à partir de ton dernier poids enregistré). Historique,
totaux de la semaine, et graphique de distance par séance.

## Compromis important : hors ligne

Avec des comptes et des données partagées, l'app a besoin d'une connexion internet pour se connecter et
synchroniser (impossible de garantir la confidentialité des données d'un compte sans serveur). L'interface
elle-même (mise en page, style) reste mise en cache par le Service Worker pour un chargement rapide, mais
les données (séances, vidéos, etc.) nécessitent une connexion.

## Développement — schéma testé

Le fichier `supabase/schema.sql` a été exécuté et validé sur une base PostgreSQL locale avant livraison
(tables, policies de sécurité, bucket de stockage) : il s'exécute sans erreur et peut être relancé sans
casser les données existantes.

## Fonctionnalités incluses

- Comptes utilisateurs (Supabase Auth, e-mail + mot de passe)
- Programme personnalisable (renommer/ajouter/supprimer des jours, ajouter/retirer des exercices)
- Bibliothèque de 54 exercices classés par groupe musculaire + carte du corps interactive
- Création d'exercices personnalisés (partagés avec tous les comptes)
- Vidéos d'exercices partagées, 30s max, lecture avec ralenti/boucle/plein écran
- Séance active : RIR/RPE/commentaires, minuteur de repos automatique, chronomètre, volume en direct,
  détection de records
- Historique, calendrier mensuel
- Statistiques : volume, force globale (score composite sur les mouvements clés), poids et % de
  graisse corporelle, muscles travaillés, charges par exercice
- Footing : course et marche, distance/temps/calories
- Notice intégrée (icône « ? ») expliquant RIR, RPE, volume, 1RM, etc.

---

## Ajouts récents (n'affectent aucune fonctionnalité existante)

### Démonstration TikTok sur chaque exercice
Dans la fiche de chaque exercice (inchangée par ailleurs), une nouvelle section « Démonstration TikTok »
a été ajoutée sous les 3 onglets existants (Vidéo / Technique / Infos, tous identiques à avant).

**Limite technique honnête** : TikTok n'offre aucune recherche automatique publique par mot-clé — la
seule intégration officielle est l'embed d'une vidéo dont on connaît déjà l'URL exacte (même mécanisme
que le bouton « Partager → Intégrer » de TikTok). L'app ne fait donc pas de fausse recherche automatique :
- Si un lien TikTok a déjà été renseigné pour l'exercice, la vidéo s'affiche automatiquement, intégrée,
  sans clic (embed officiel `embed.js`).
- Sinon, un bouton ouvre `tiktok.com/search?q=<nom de l'exercice> exercice` dans un nouvel onglet, et un
  champ permet de coller le lien de la vidéo trouvée. Une fois ajouté, ce lien est partagé (même modèle
  que les vidéos et exercices personnalisés) : visible automatiquement par tout le monde ensuite.

N'oublie pas d'exécuter la fin mise à jour de `supabase/schema.sql` dans l'éditeur SQL Supabase (elle ne
contient que de nouvelles instructions `create table`/`create policy`, rien n'a été modifié ni supprimé
des tables existantes — sûr à relancer même si tu as déjà exécuté une version précédente du fichier).

### Chronomètre & minuteur dans Footing
Ajoutés à l'intérieur de la section Footing existante (même page, même design, rien déplacé) : un
chronomètre simple et un minuteur avec presets (1/3/5/10/15 min), son + vibration à la fin. Outils
indépendants du formulaire d'enregistrement de séance juste au-dessus, qui fonctionne exactement comme
avant.
