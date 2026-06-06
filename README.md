# ⭐ TaskFamily — Guide de déploiement

Application PWA pour gérer les tâches et récompenses de vos enfants.

---

## 🚀 Déploiement sur Netlify (gratuit, 5 minutes)

### Option A — Glisser-déposer (le plus simple)

1. Va sur [netlify.com](https://netlify.com) et crée un compte gratuit
2. Dans le terminal de ce dossier, installe et build l'app :
   ```
   npm install
   npm run build
   ```
3. Glisse le dossier `build/` dans la zone de dépôt de Netlify
4. Netlify te donne une URL type `https://taskfamily-abc123.netlify.app`

### Option B — Via GitHub (mises à jour automatiques)

1. Crée un dépôt GitHub et pousse ce dossier dedans
2. Sur Netlify : "New site from Git" → sélectionne le repo
3. Build command : `npm run build` / Publish directory : `build`
4. Déploie

---

## 📱 Installer sur iPhone

1. Ouvre l'URL dans **Safari**
2. Appuie sur le bouton **Partager** (carré avec flèche)
3. Défile et tape **"Sur l'écran d'accueil"**
4. L'app s'installe comme une vraie application native

## 📱 Installer sur Android

1. Ouvre l'URL dans **Chrome**
2. Menu (3 points) → **"Ajouter à l'écran d'accueil"**
3. Confirme — l'app s'installe

---

## 💾 Données

Les données (tâches cochées, points, récompenses) sont sauvegardées **localement sur chaque téléphone** via localStorage. Elles persistent entre les sessions.

> Pour une synchronisation entre plusieurs téléphones (parent + enfants), il faudrait ajouter un backend (Firebase, Supabase...).

---

## 🔧 Développement local

```bash
npm install
npm start
# → http://localhost:3000
```
