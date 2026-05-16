# CoopLedger Frontend

Interface web React + TypeScript + Vite + Tailwind pour la plateforme **CoopLedger** (transparence financière des coopératives agricoles du Togo, basée sur Hyperledger Fabric).

Cette application est une SPA authentifiée qui s'appuie sur le backend Spring Boot `coopled-backend` (REST `/api/*` + WebSocket STOMP `/ws`).

---

## Stack

- **Vite 5** + **React 18** + **TypeScript 5**
- **Tailwind CSS 3** (palette + typo issues de `specs_design_web.txt`)
- **React Router 6** (data router avec route guards)
- **TanStack Query 5** (cache et invalidation)
- **Zustand** (état global d'auth)
- **Axios** (intercepteurs JWT + refresh automatique)
- **@stomp/stompjs + SockJS** (notifications temps réel)
- **Recharts** (line / bar / donut)
- **React Hook Form + Zod** (formulaires validés)
- **Sonner** (toasts)
- **Material Symbols Outlined** (icônes — fidèle aux maquettes Stitch)
- **Vitest** (tests unitaires)

---

## Prérequis

- **Node.js 20+** (`node --version`)
- **npm 10+** (livré avec Node)
- Backend `coopled-backend` lancé sur `http://localhost:8080` (sinon ajuster `VITE_BACKEND_URL`)

---

## Démarrage

```bash
# 1. installer les dépendances
npm install

# 2. copier la config
cp .env.example .env

# 3. lancer en dev (proxy automatique vers le backend)
npm run dev
# -> http://localhost:5173
```

L'application redirige automatiquement vers `/login`. Comptes initiaux :

| Identifiant | Mot de passe | Rôle |
|-------------|--------------|------|
| `admin`     | `Admin2026!` | `ADMIN_SYS` (à changer au 1er login) |

Le proxy Vite forwarde `/api` et `/ws` vers `http://localhost:8080`. Modifier dans `vite.config.ts` ou via `VITE_BACKEND_URL`.

---

## Scripts

| Commande           | Effet                                          |
|--------------------|------------------------------------------------|
| `npm run dev`      | Serveur de dev Vite (HMR)                      |
| `npm run build`    | Build production (`dist/`)                     |
| `npm run preview`  | Sert le build local                            |
| `npm run lint`     | ESLint                                         |
| `npm run format`   | Prettier                                       |
| `npm test`         | Vitest une fois                                |
| `npm run test:watch`| Vitest en watch                               |

---

## Structure

```
src/
├── app/               # App, router, providers (QueryClient, Auth)
├── components/
│   ├── ui/            # Button, Card, DataTable, Badge, StatCard, BlockchainIndicator, etc.
│   ├── layout/        # AppLayout, AuthLayout, Sidebar, Header, SystemBanners, Breadcrumb
│   └── charts/        # LineChart, DonutChart, GroupedBarChart (wrappers Recharts)
├── features/
│   ├── auth/          # LoginPage, RegisterPage, guards, hooks
│   ├── dashboard/     # DashboardCoopPage, DashboardGouvPage
│   ├── transactions/  # liste + détail
│   ├── votes/         # liste + détail (vote en direct)
│   ├── prets/         # liste + remboursement
│   ├── membres/       # liste + profil
│   ├── rapports/      # rapports + exports
│   ├── alertes/       # journal des alertes
│   ├── parametres/    # 5 onglets : compte, gouvernance, notifications, sécurité, à propos
│   ├── transfert-droits/ # flux 3 étapes
│   ├── gouvernement/  # liste audit + détail coop + rapports d'audit
│   └── misc/          # NotFound
├── lib/
│   ├── api/           # axios + endpoints par domaine (authApi, dashboardApi, ...)
│   ├── ws/            # STOMP client + useWsSubscribe
│   ├── formatters.ts  # formatFCFA, formatHash, formatDate, initials
│   ├── roles.ts       # mapping rôles + permissions
│   └── utils.ts       # cn() (clsx + tailwind-merge)
├── store/             # authStore (Zustand)
├── styles/            # CSS global Tailwind
├── test/              # setup Vitest
└── types/             # types DTO alignés avec le backend
```

---

## Pages implémentées

| Route                                      | Rôles autorisés                           | Maquette source                                       |
|--------------------------------------------|-------------------------------------------|--------------------------------------------------------|
| `/login`                                   | tout le monde (non connecté)              | `connexion_coopledger/`                                |
| `/register`                                | tout le monde (non connecté)              | `inscription_coopledger/`                              |
| `/dashboard`                               | MEMBRE, TRESORIER, PRESIDENT, SECRETAIRE  | `dashboard_coopledger/`                                |
| `/transactions`                            | idem                                      | `historique_des_transactions_coopledger/`              |
| `/transactions/:txId`                      | idem                                      | `d_tail_de_transaction_coopledger/`                    |
| `/votes`                                   | idem                                      | (liste)                                                |
| `/votes/:voteId`                           | idem                                      | `d_tail_du_vote_coopledger/`                           |
| `/prets`                                   | idem                                      |                                                        |
| `/membres`                                 | idem                                      | `gestion_des_membres_coopledger/`                      |
| `/membres/:id`                             | idem                                      | `profil_membre_coopledger/`                            |
| `/rapports`                                | idem                                      | `rapports_et_transparence_coopledger/`                 |
| `/alertes`                                 | idem                                      |                                                        |
| `/parametres` (+`/:tab`)                   | idem                                      | `param_tres_et_gouvernance_coopledger/`                |
| `/transfert-droits`                        | PRESIDENT, TRESORIER uniquement           | `transfert_de_droits_coopledger/`                      |
| `/gouvernement/dashboard`                  | GOUVERNEMENT, MINISTERE, AUDITEUR_EXT     | `dashboard_gouvernement_coopledger_audit/`             |
| `/gouvernement/cooperatives`               | idem                                      | (vue audit)                                            |
| `/gouvernement/cooperatives/:coopId`       | idem                                      | (onglets audit)                                        |
| `/gouvernement/rapports`                   | idem                                      | (rapports certifiés)                                   |

---

## Authentification

- À la connexion : `POST /api/auth/login` → `accessToken` (15 min, en mémoire) + `refreshToken` (30 j, `localStorage`).
- Intercepteur Axios : sur `401`, tente un `POST /api/auth/refresh` automatique et rejoue la requête une fois. Sinon : déconnexion + redirect `/login`.
- Le rôle décide de la route après login (cf. [`lib/roles.ts`](src/lib/roles.ts)).

---

## Temps réel

Le hook [`useWsSubscribe(topic, { invalidateKeys, onMessage })`](src/lib/ws/useWsSubscribe.ts) souscrit à un topic STOMP. À la réception d'un message :
- les clés TanStack Query listées sont **invalidées** automatiquement,
- un `onMessage` optionnel reçoit le payload JSON parsé (utile pour déclencher un toast).

L'`AppLayout` souscrit globalement à `/topic/coop/{coopId}`, `/topic/transactions`, `/topic/votes`, `/topic/alertes` quand l'utilisateur est connecté.

Bannière "Connexion perdue" affichée automatiquement quand le statut WS ≠ `connected`.

---

## Design tokens

Issus de [`stitch_high_fidelity_ui_mockups/specs_design_web.txt`](../stitch_high_fidelity_ui_mockups/specs_design_web.txt). Exemples dans `tailwind.config.ts` :

- `bg-primary` `#1B5E20`, `bg-primary-accent` `#43A047`, `bg-government` `#1565C0`
- Hauteur de header `h-header` (64px), largeur sidebar `w-sidebar` (260px) / `w-sidebar-collapsed` (72px)
- Rayons `rounded-card` (12px), `rounded-btn` (8px), `rounded-badge` (6px)
- Typo : `text-h1`, `text-h2`, `text-h3`, `text-body`, `text-label`, `text-amount-xl`, `text-hash` …
- Police mono (`font-mono`) pour montants FCFA et hashes blockchain

---

## Responsive

- **≥1280px** : sidebar 260px ouverte
- **1024–1280px** : sidebar réduite à 72px (icônes + tooltip)
- **<768px** : sidebar masquée, bouton hamburger ouvre un drawer

---

## Accessibilité

- Focus visible `ring-2 ring-primary-accent` sur tous les éléments interactifs (configuré dans `index.css`)
- Tous les `<button>` icônes ont un `aria-label`
- Tableaux avec `<thead>`, `<tbody>` et types sémantiques corrects
- `prefers-reduced-motion` respecté

---

## Notes d'implémentation

- Quelques endpoints sont **anticipés** : `dashboardApi.repartition`, `pretApi.stats`, vue "agrégée" gouvernement. Si l'API ne les fournit pas encore, les pages s'affichent avec un état vide. À brancher coté backend au moment voulu.
- Les "rôles" attendus par `RegisterRequest` sont supposés acceptés par le backend ; ajuster si nécessaire.
- Le composant `TogoMapPlaceholder` est un SVG simplifié — à remplacer par la vraie carte du Togo (SVG officiel) ultérieurement.

---

## Licence

Apache 2.0
