# Déploiement sur Vercel — SCHOOL MANAGER MG

Ce package est **prêt à déployer sur Vercel** sans aucune modification supplémentaire. Le projet a été adapté depuis sa version Cloudflare Pages : l'app Hono tourne maintenant comme **fonction serverless Node.js** et les fichiers statiques sont servis par le CDN Vercel.

---

## 📦 Structure du package

```
faranysekoly/
├── api/
│   └── index.ts          # Entrypoint serverless (handler Hono via hono/vercel)
├── src/
│   ├── index.tsx         # App Hono (API + SSR + service worker)
│   └── renderer.tsx
├── public/
│   └── static/           # Fichiers statiques (CSS, JS, images) → servis à /static/*
├── vercel.json           # Configuration Vercel (rewrites, headers, cache)
├── package.json          # Dépendances (hono, @vercel/node, typescript)
├── tsconfig.json
├── .gitignore
├── .vercelignore
└── DEPLOY_VERCEL.md      # Ce fichier
```

### Ce qui a changé par rapport à la version Cloudflare

| Avant (Cloudflare Pages) | Maintenant (Vercel) |
|---|---|
| `wrangler.jsonc` | `vercel.json` |
| `serveStatic` de `hono/cloudflare-workers` | **Supprimé** — Vercel sert `public/` automatiquement |
| `vite.config.ts` + `@hono/vite-build` | **Supprimé** — pas de build TS nécessaire, Vercel transpile `api/` |
| Variable `c.env.GEMINI_API_KEY` | `process.env.GEMINI_API_KEY` (avec fallback) |
| `wrangler pages deploy` | `vercel --prod` |

---

## 🚀 Déploiement — 3 méthodes

### Méthode 1 — Vercel CLI (recommandé pour la 1ʳᵉ fois)

```bash
# 1. Installer la CLI Vercel
npm install -g vercel

# 2. Aller dans le dossier
cd faranysekoly

# 3. Installer les dépendances
npm install

# 4. Se connecter
vercel login

# 5. Déployer (preview)
vercel

# 6. Déployer en production
vercel --prod
```

À la première commande `vercel`, le CLI vous demandera :
- **Set up and deploy?** → `Y`
- **Which scope?** → votre compte
- **Link to existing project?** → `N`
- **Project name?** → `school-manager-mg` (ou autre)
- **Directory?** → `./` (laisser par défaut)
- **Override settings?** → `N` (tout est déjà dans `vercel.json`)

### Méthode 2 — Via GitHub (déploiement continu)

```bash
# 1. Pousser sur GitHub
cd faranysekoly
git init
git add .
git commit -m "Initial Vercel deployment"
git remote add origin https://github.com/<vous>/<repo>.git
git push -u origin main
```

Puis sur **[vercel.com/new](https://vercel.com/new)** :
1. Importez le repo GitHub
2. **Framework Preset** → `Other` (Vercel détecte `vercel.json`)
3. **Build Command / Output Directory** → laissez vide (géré par `vercel.json`)
4. Cliquez sur **Deploy**

Chaque `git push` redéploiera automatiquement.

### Méthode 3 — Drag & drop

Aller sur **[vercel.com/new](https://vercel.com/new)** → onglet **"Upload"** → glisser-déposer le dossier `faranysekoly/`.

---

## 🔑 Variable d'environnement Gemini

L'app intègre un proxy IA Gemini. Pour l'activer :

### Via le dashboard Vercel
1. Aller dans **Project Settings → Environment Variables**
2. Ajouter :
   - **Name** : `GEMINI_API_KEY`
   - **Value** : votre clé API Gemini (obtenue sur [aistudio.google.com](https://aistudio.google.com/app/apikey))
   - **Environments** : Production, Preview, Development
3. Redéployer le projet

### Via la CLI
```bash
vercel env add GEMINI_API_KEY
# Coller la clé, choisir Production + Preview + Development
vercel --prod   # Redéployer
```

> ℹ️ **Sans clé**, l'assistant IA tombera en mode "local" (réponse de fallback côté serveur). L'app reste 100 % fonctionnelle pour le reste.

---

## 🧪 Test local avant déploiement

```bash
cd faranysekoly
npm install
vercel dev
```

L'app sera disponible sur **http://localhost:3000**. Endpoints utiles :
- `GET /api/health` → `{ ok: true, service: "EduMada", platform: "vercel" }`
- `POST /api/ai/chat` → proxy Gemini
- `GET /sw.js` → service worker
- `GET /` → app SPA complète

---

## 🛠️ Comment ça marche techniquement

### Le routing Vercel (via `vercel.json`)

```json
"rewrites": [
  { "source": "/static/(.*)",  "destination": "/static/$1" },
  { "source": "/(.*)",         "destination": "/api/index" }
]
```

- Les URLs commençant par `/static/...` → servies par le CDN Vercel (fichiers de `public/static/`)
- Tout le reste → envoyé à la fonction serverless `api/index.ts`, qui contient l'app Hono

### Le bridge Hono ↔ Vercel (`api/index.ts`)

```typescript
import { handle } from 'hono/vercel'
import app from '../src/index'

export const config = { runtime: 'nodejs' }
export default handle(app)
```

`hono/vercel` est l'adaptateur officiel maintenu par l'équipe Hono. Il transforme l'instance Hono en handler Vercel Node.js.

---

## ⚠️ Limites du plan Vercel gratuit (Hobby)

- **Durée d'exécution max** : 10 s par requête (largement suffisant pour Gemini)
- **Mémoire fonction** : 1024 Mo
- **Bandwidth** : 100 Go / mois
- **Builds** : 6000 minutes / mois
- Convient parfaitement à cette app (pas d'opérations lourdes côté serveur)

---

## 📝 Checklist post-déploiement

- [ ] Le site répond sur `https://<votre-projet>.vercel.app`
- [ ] `GET /api/health` répond avec `{ ok: true }`
- [ ] Les fichiers de `/static/*` se chargent (CSS, JS, images, manifest.json, sw.js)
- [ ] L'assistant IA fonctionne (après ajout de `GEMINI_API_KEY`)
- [ ] Le service worker s'enregistre (mode PWA offline)
- [ ] L'écran splash s'affiche bien au lancement

---

## 🆘 Dépannage

**Erreur 404 sur les fichiers `/static/*`**
→ Vérifier que les fichiers sont bien dans `public/static/` et que `outputDirectory: "public"` est dans `vercel.json`.

**Erreur "Cannot find module 'hono/vercel'"**
→ `npm install hono@latest` puis redéployer.

**L'API Gemini renvoie `NO_KEY`**
→ Ajouter `GEMINI_API_KEY` dans les env vars Vercel et redéployer.

**Le service worker ne s'enregistre pas**
→ Vérifier que le fichier `public/static/sw.js` existe. La route `/sw.js` le sert avec le bon header `Service-Worker-Allowed`.

---

Bon déploiement ! 🚀
