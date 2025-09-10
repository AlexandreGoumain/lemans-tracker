# 🏁 Le Mans Ultimate Race Tracker

Application web de suivi de course d'endurance en temps réel pour Le Mans Ultimate. Permet à toute l'équipe d'accéder aux données de course et de les mettre à jour simultanément.

## ✨ Fonctionnalités

### 📋 Gestion des Prévisions
- Planification complète des pilotes et relais
- Gestion des stints et stratégies
- Actions pit-stop prévues (ravitaillement, pneus)
- Calcul automatique des temps cumulés
- Édition en temps réel avec sauvegarde automatique

### 🏎️ Suivi Temps Réel
- Position actuelle des pilotes
- Compteur de tours et temps au tour
- Monitoring carburant et usure pneus avec barres de progression
- Statut des pilotes (en piste, aux stands, etc.)
- Alertes automatiques (carburant faible, pneus usés, accidents)

### ⚡ Actions Rapides
- Interface optimisée pour les mises à jour pendant la course
- Sélection du pilote actuel
- Boutons rapides : nouveau tour, ravitaillement, changement pneus
- Mises à jour position, carburant, usure en un clic
- Actions pit-in/pit-out instantanées

### 🌐 Collaboration Temps Réel
- WebSockets pour synchronisation instantanée
- Plusieurs utilisateurs peuvent modifier simultanément
- Mises à jour automatiques pour toute l'équipe

## 🚀 Installation

### Prérequis
- Node.js 18+
- PostgreSQL (local ou cloud)

### 1. Installation
```bash
cd lemans-tracker
npm install
```

### 2. Configuration de la base de données

#### Option A: Base locale avec Prisma
```bash
# Démarrer une base PostgreSQL locale
npx prisma dev

# Appliquer les migrations
npx prisma db push
```

#### Option B: Base cloud (recommandé)
1. Créer une base PostgreSQL sur [Neon](https://neon.tech/) ou [Supabase](https://supabase.com/)
2. Modifier le `.env`:
```env
DATABASE_URL="postgresql://user:password@host:port/database"
```

### 3. Variables d'environnement
Le fichier `.env` est déjà configuré pour le développement local.

### 4. Initialiser la base
```bash
npx prisma generate
npx prisma db push
```

### 5. Lancer l'application
```bash
npm run dev
```

L'application sera disponible sur `http://localhost:3000`

## 📱 Utilisation

### Créer une nouvelle course
1. Aller sur le dashboard
2. Cliquer "Nouvelle Course"
3. Remplir les informations (nom, circuit, équipe, météo)

### Planifier la stratégie
1. Ouvrir la course
2. Onglet "Prévisions"
3. Ajouter/modifier les stints
4. Définir pilotes, rôles, actions pit-stop

### Suivi pendant la course
1. Démarrer la course (bouton vert)
2. Onglet "Temps Réel"
3. Utiliser les "Actions Rapides" pour les mises à jour
4. Surveiller les alertes automatiques

### Collaboration équipe
- Partager l'URL de la course avec l'équipe
- Chacun peut voir et modifier en temps réel
- Les changements apparaissent instantanément

## 🚀 Déploiement sur Vercel

### 1. Préparer la base de données
Utiliser un service cloud PostgreSQL (Neon recommandé):
```bash
# Créer compte sur https://neon.tech/
# Récupérer l'URL de connexion
```

### 2. Déployer sur Vercel
```bash
# Installer Vercel CLI
npm i -g vercel

# Déployer
vercel

# Configurer les variables d'environnement
vercel env add DATABASE_URL
vercel env add NEXTAUTH_SECRET
```

### 3. Variables d'environnement Vercel
Dans le dashboard Vercel:
- `DATABASE_URL`: URL PostgreSQL
- `NEXTAUTH_SECRET`: Clé secrète générée

## 🛠️ Technologies

- **Next.js 15** avec App Router
- **TypeScript** pour la sécurité des types
- **Tailwind CSS** pour le styling
- **Prisma** ORM pour la base de données
- **PostgreSQL** pour la persistence
- **Zustand** pour la gestion d'état
- **Socket.IO** pour temps réel

## 📊 Fonctionnalités Avancées

- Theme sombre optimisé pour la course
- Sauvegarde automatique
- Alertes visuelles critiques
- Interface responsive
- Performance optimisée

---

**Développé avec ❤️ pour les équipes d'endurance Le Mans Ultimate** 🏁
