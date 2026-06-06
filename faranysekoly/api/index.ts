// ============================================================================
// Vercel Serverless Function — Entry point pour Hono
// ----------------------------------------------------------------------------
// Vercel détecte tout fichier sous `api/` comme une fonction serverless.
// On utilise l'adaptateur officiel `hono/vercel` qui transforme l'app Hono
// en handler compatible Vercel (Node.js runtime).
//
// Le fichier `vercel.json` rewrite TOUTES les requêtes non statiques vers
// cette fonction, ce qui permet à Hono de gérer aussi bien :
//   - les API (/api/ai/chat, /api/health)
//   - le SSR de la page HTML principale (catch-all)
//   - le service worker /sw.js
//
// Les fichiers statiques (public/static/*) sont servis directement par le
// CDN Vercel, sans passer par cette fonction.
// ============================================================================

import { handle } from 'hono/vercel'
import app from '../src/index'

// Force le runtime Node.js (stable, supporte process.env, fetch natif Node 18+)
export const config = {
  runtime: 'nodejs',
}

export default handle(app)
