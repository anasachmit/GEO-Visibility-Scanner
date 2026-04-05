# KYX — GEO Visibility Scanner

Analyse la visibilité d'une marque sur les plateformes IA (ChatGPT, Perplexity, Claude, Google AI Overview) et génère des recommandations GEO personnalisées.

---

## Stack

- **Backend** : FastAPI (Python) + Perplexity API + Anthropic Claude
- **Frontend** : Next.js 16 + Tailwind CSS + shadcn/ui

---

## Prérequis

- Python 3.10+
- Node.js 18+
- Clés API : Anthropic, Perplexity

---

## Installation

### 1. Backend

```bash
cd backend
pip install fastapi uvicorn python-dotenv requests anthropic
```

Crée un fichier `.env` dans `backend/` :

```env
ANTHROPIC_API_KEY=sk-ant-...
PERPLEXITY_API_KEY=pplx-...
```

Lance le serveur :

```bash
uvicorn main:app --reload
# Tourne sur http://localhost:8000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# Tourne sur http://localhost:3000
```

Le frontend lit la variable `NEXT_PUBLIC_API_URL` dans `frontend/.env.local` (déjà configurée sur `http://localhost:8000`).

---

## Utilisation

1. Lancer le backend (`uvicorn main:app --reload`)
2. Lancer le frontend (`npm run dev`)
3. Ouvrir [http://localhost:3000](http://localhost:3000)
4. Entrer un nom de marque + URL → cliquer **Scan**

---

## Structure du projet

```
Projet KYX/
├── backend/
│   ├── main.py          # API FastAPI (production)
│   └── .env             # Clés API (ne pas committer)
└── frontend/
    ├── app/
    │   └── page.tsx     # Page principale
    ├── components/
    │   ├── scanner-form.tsx
    │   ├── visibility-score.tsx
    │   ├── ai-mentions.tsx
    │   └── geo-recommendations.tsx
    └── .env.local       # URL du backend
```

---

## Endpoints API

| Méthode | Route | Description |
|---------|-------|-------------|
| `GET` | `/` | Santé du serveur |
| `GET` | `/health` | Statut détaillé |
| `POST` | `/api/scan` | Scanner une marque |

### POST /api/scan

**Requête :**
```json
{ "brand_name": "Nuxe", "website_url": "https://nuxe.com" }
```

**Réponse :**
```json
{
  "brand": "Nuxe",
  "website": "https://nuxe.com",
  "score": 72,
  "score_details": [...],
  "mentions": [...],
  "recommendations": [...]
}
```
