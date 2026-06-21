# Projet Livraison / Déménagement

Monorepo avec :
- **backend** : FastAPI + SQLite
- **frontend** : Next.js + TypeScript + Tailwind

Fonctionnalités :
- page services avec popup formulaire
- demande de service avec génération automatique de facture
- mode VIP avec facture mensuelle
- page emplois avec upload CV + lettre de motivation
- page contact
- page communication
- style moderne orange / gris / blanc / noir
- sans paiement, sans suivi de commande

## Démarrage backend
```bash
cd backend
python -m venv .venv
# activer l'environnement
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Démarrage frontend
```bash
cd frontend
npm install
npm run dev
```

Par défaut :
- backend : http://localhost:8000
- frontend : http://localhost:3000
- API : http://localhost:8000/api
