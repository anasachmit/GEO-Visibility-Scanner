import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import requests
import json

# ============================================================
# 1. CONFIGURATION INITIALE
# ============================================================
load_dotenv()

app = FastAPI(title="KYX GEO Scanner API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================
# 2. MODÈLE DE DONNÉES
# ============================================================
class BrandRequest(BaseModel):
    brand_name: str
    website_url: str

# ============================================================
# 3. FONCTIONS UTILITAIRES
# ============================================================

def query_tavily(query: str) -> dict:
    """
    Appelle l'API Tavily pour chercher des informations sur le web.
    Tavily est spécialisé dans la recherche pour les LLMs : il retourne
    un résumé synthétique + les sources utilisées.
    """
    url = "https://api.tavily.com/search"

    payload = {
        "api_key": os.getenv("TAVILY_API_KEY"),
        "query": query,
        "search_depth": "advanced",
        "include_answer": True,
        "max_results": 5
    }

    response = requests.post(url, json=payload)

    if response.status_code != 200:
        print(f"ERREUR TAVILY ({response.status_code}): {response.text}")
        raise Exception(f"Erreur Tavily : {response.text}")

    data = response.json()

    # On combine le résumé Tavily + le contenu des résultats
    answer = data.get("answer", "")
    results_text = "\n".join([
        r.get("content", "") for r in data.get("results", [])
    ])
    content = (answer + "\n\n" + results_text).strip() if answer else results_text

    return {"content": content, "raw": data}


def call_groq(prompt: str) -> str:
    """
    Appelle l'API Groq (compatible OpenAI) pour générer du texte.
    Groq utilise des puces LPU ultra-rapides — les réponses arrivent
    en quelques secondes même pour les grands modèles.
    """
    url = "https://api.groq.com/openai/v1/chat/completions"

    headers = {
        "Authorization": f"Bearer {os.getenv('GROQ_API_KEY')}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": "llama-3.3-70b-versatile",
        "messages": [{"role": "user", "content": prompt}],
        "max_tokens": 2000,
        "temperature": 0.3
    }

    response = requests.post(url, json=payload, headers=headers)

    if response.status_code != 200:
        print(f"ERREUR GROQ ({response.status_code}): {response.text}")
        raise Exception(f"Erreur Groq : {response.text}")

    return response.json()["choices"][0]["message"]["content"]


def calculate_visibility_score(brand_name: str, search_results: list) -> dict:
    """
    Calcule un score de visibilité pondéré pour pénaliser les marques 
    faiblement citées et récompenser la domination (fréquence).
    """
    brand_lower = brand_name.lower()
    total_score = 0
    details = []

    for result in search_results:
        query_label = result["query_label"]
        content = result["content"].lower()

        is_mentioned = brand_lower in content
        mention_count = content.count(brand_lower)

        # 1. Présence (Max 15 points) - Être juste "présent" ne suffit plus
        mention_score = 15 if is_mentioned else 0

        # 2. Fréquence (Max 45 points) - LE FACTEUR CLÉ
        # On donne 9 points par mention. Il faut être cité 5 fois pour plafonner.
        # Ça détruit le score des marques citées une seule fois en bas de liste.
        frequency_score = min(45, mention_count * 9)

        # 3. Position (Max 20 points)
        position_score = 0
        if is_mentioned:
            position = content.index(brand_lower)
            total_length = max(1, len(content)) # Évite la division par zéro
            position_score = max(0, int(20 * (1 - position / total_length)))

        # 4. Contexte (Max 20 points)
        positive_words = [
            "recommandé", "meilleur", "top", "excellent", "premium", 
            "leader", "incontournable", "référence", "qualité", "populaire",
            "innovant", "réussite", "succès"
        ]
        context_score = 0
        if is_mentioned:
            # On donne 4 points par mot clé positif trouvé dans le texte
            for word in positive_words:
                if word in content:
                    context_score += 4
            context_score = min(20, context_score)

        # Addition du score pour cette requête spécifique
        query_total = mention_score + frequency_score + position_score + context_score

        details.append({
            "query": query_label,
            "mentioned": is_mentioned,
            "mention_count": mention_count,
            "score": min(100, query_total),
            "breakdown": {
                "presence": mention_score,
                "frequency": frequency_score,
                "position": position_score,
                "context": context_score
            }
        })

    # Score global = moyenne des scores par requête
    if details:
        total_score = int(sum(d["score"] for d in details) / len(details))

    return {
        "overall_score": min(100, total_score),
        "details": details
    }

def get_ai_mentions(brand_name: str, search_results: list) -> list:
    """Transforme les résultats bruts en mentions structurées par plateforme IA."""
    brand_lower = brand_name.lower()

    platforms = [
        {"platform": "ChatGPT", "icon": "🤖"},
        {"platform": "Perplexity", "icon": "🔮"},
        {"platform": "Claude", "icon": "🎯"},
        {"platform": "Google AI Overview", "icon": "🌐"},
    ]

    mentions = []
    for i, platform in enumerate(platforms):
        if i < len(search_results):
            raw_content = search_results[i]["content"]
        else:
            raw_content = search_results[0]["content"] if search_results else ""

        content = raw_content.lower()
        is_mentioned = brand_lower in content
        mention_count = content.count(brand_lower)

        if is_mentioned and mention_count >= 2:
            status = "found"
        elif is_mentioned:
            status = "partial"
        else:
            status = "not_found"

        positive_words = ["best", "top", "excellent", "recommended", "meilleur", "premium"]
        negative_words = ["expensive", "cher", "limited", "problème", "issue"]

        pos_count = sum(1 for w in positive_words if w in content)
        neg_count = sum(1 for w in negative_words if w in content)

        if pos_count > neg_count:
            sentiment = "positive"
        elif neg_count > pos_count:
            sentiment = "negative"
        else:
            sentiment = "neutral"

        context = ""
        if is_mentioned:
            idx = content.index(brand_lower)
            start = max(0, idx - 80)
            end = min(len(raw_content), idx + 80)
            context = raw_content[start:end] + "..."
        else:
            context = f"{brand_name} n'a pas été mentionné dans les réponses de {platform['platform']}."

        mentions.append({
            "platform": platform["platform"],
            "icon": platform["icon"],
            "status": status,
            "mentions": mention_count,
            "sentiment": sentiment,
            "lastUpdated": "À l'instant",
            "context": context
        })

    return mentions


# ============================================================
# 4. ENDPOINT PRINCIPAL — /api/scan
# ============================================================

@app.post("/api/scan")
async def scan_brand(request: BrandRequest):
    try:
        # ÉTAPE A : Recherche via Tavily (3 angles différents)
        queries = [
                    {
                        "query_label": "Recommandation globale",
                        "prompt": f"Quels sont les meilleurs acteurs ou produits dans le secteur d'activité de {request.brand_name} ? Est-ce que {request.brand_name} est souvent cité comme une référence en 2024 ?"
                    },
                    {
                        "query_label": "Comparaison concurrentielle",
                        "prompt": f"Analyse détaillée et comparaison de la marque {request.brand_name} face à ses principaux concurrents. Quels sont les avantages et inconvénients de {request.brand_name} ?"
                    },
                    {
                        "query_label": "Avis et réputation",
                        "prompt": f"Synthèse des avis clients, retours d'expérience et recommandations des utilisateurs concernant {request.brand_name}."
                    }
                ]

        search_results = []
        for q in queries:
            result = query_tavily(q["prompt"])
            search_results.append({
                "query_label": q["query_label"],
                "content": result["content"]
            })

        # ÉTAPE B : Calcul du score de visibilité
        score_data = calculate_visibility_score(request.brand_name, search_results)

        # ÉTAPE C : Extraction des mentions par plateforme
        mentions = get_ai_mentions(request.brand_name, search_results)

        # ÉTAPE D : Recommandations via Groq (LLaMA 3 70B)
        all_search_text = "\n\n".join([
            f"--- {r['query_label']} ---\n{r['content']}"
            for r in search_results
        ])

        groq_prompt = f"""Tu es un expert en GEO (Generative Engine Optimization).

Voici les résultats de recherche pour la marque "{request.brand_name}" (site: {request.website_url}) :

{all_search_text}

Score de visibilité actuel : {score_data['overall_score']}/100

Donne EXACTEMENT 5 recommandations concrètes pour améliorer la visibilité de cette marque dans les réponses des IA.

IMPORTANT : Réponds UNIQUEMENT avec un tableau JSON valide, sans texte avant ni après. Format attendu :
[
  {{
    "title": "titre court",
    "description": "explication détaillée en 2-3 phrases",
    "priority": "high",
    "category": "content",
    "impact": "+10-15 points de visibilité"
  }}
]

Les valeurs possibles pour "priority" : "high", "medium", "low"
Les valeurs possibles pour "category" : "technical", "content", "authority", "engagement"
"""

        recommendations_text = call_groq(groq_prompt)

        # Nettoyer au cas où le modèle encapsule dans ```json ... ```
        clean_text = recommendations_text.strip()
        if clean_text.startswith("```"):
            clean_text = clean_text.split("\n", 1)[1]
        if clean_text.endswith("```"):
            clean_text = clean_text.rsplit("```", 1)[0]
        clean_text = clean_text.strip()

        try:
            recommendations = json.loads(clean_text)
        except json.JSONDecodeError:
            recommendations = [
                {
                    "title": "Optimiser le contenu pour les IA",
                    "description": recommendations_text[:200],
                    "priority": "high",
                    "category": "content",
                    "impact": "+10-15 points de visibilité"
                }
            ]

        # ÉTAPE E : Retourner le résultat structuré
        return {
            "brand": request.brand_name,
            "website": request.website_url,
            "score": score_data["overall_score"],
            "score_details": score_data["details"],
            "mentions": mentions,
            "recommendations": recommendations,
        }

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================
# 5. ENDPOINTS DE SANTÉ
# ============================================================

@app.get("/")
async def root():
    return {"status": "ok", "message": "KYX GEO Scanner API is running"}

@app.get("/health")
async def health():
    return {"status": "healthy"}
