```markdown
# 🧠 Jazzy.Core - Assistant IA de Gestion d'Emails

Jazzy.Core est un agent IA autonome capable de se connecter à Gmail, d'analyser intelligemment les messages via Llama-3 (Groq) et de faire un compte-rendu vocal à l'utilisateur. L'interface est conçue pour offrir une expérience futuriste "Cyberpunk".

## 🚀 Fonctionnalités actuelles
- **Authentification Google OAuth2** : Connexion sécurisée à Gmail.
- **Neural Processing** : Analyse du contenu des emails par l'IA Groq (Llama-3).
- **Synthèse Vocale** : L'assistant résume les mails à voix haute (Edge-TTS).
- **Interface Futuriste** : Dashboard React avec animations fluides (Framer Motion).

## 🛠️ Stack Technique
- **Frontend** : React (Vite), Tailwind CSS, Framer Motion.
- **Backend** : Python (FastAPI), Uvicorn.
- **IA** : Groq API (Modèle Llama-3-8b-instant).
- **Emails** : Google Gmail API.
- **Voix** : Microsoft Edge-TTS.

---

## ⚙️ Installation et Configuration

### 1. Pré-requis
- Node.js (v18+)
- Python (3.9+)
- Un compte Google Cloud Console (pour les accès API).
- Une clé API Groq (gratuite).

### 2. Configuration du Backend
Va dans le dossier `backend/` et crée un fichier `.env` avec les variables suivantes :
```env
GOOGLE_CLIENT_ID=votre_id_client.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=votre_secret_client
GOOGLE_REDIRECT_URI=http://localhost:8000/auth/callback
GROQ_API_KEY=votre_cle_groq
```

**Installation des dépendances Python :**
```bash
cd backend
python -m pip install fastapi uvicorn google-auth-oauthlib google-api-python-client groq python-dotenv edge-tts
```

### 3. Configuration du Frontend
À la racine du projet :
**Installation des dépendances :**
```bash
npm install
```

---

## 🖥️ Utilisation

1. **Lancer le Backend :**
   Dans le dossier `backend/`, exécute : `python main.py`
2. **Lancer le Frontend :**
   À la racine, exécute : `npm run dev`
3. **Se connecter :**
   Ouvre `http://localhost:5173`, clique sur le bouton **Play** pour déclencher l'authentification Google.

---

## ⚠️ Notes pour les Collaborateurs (Important)

### Mode Test Google Cloud
Puisque l'application est en mode "Testing", vous devez **impérativement** ajouter votre adresse Gmail dans la liste des "Test Users" sur la console Google Cloud pour que la connexion fonctionne.

### Latence Audio
La génération de la voix par `edge-tts` prend entre 2 et 5 secondes. Un message "IA is composing speech" s'affiche durant ce processus.

## 🗺️ Roadmap / À faire
- [ ] Ajouter la reconnaissance vocale (Micro) pour donner des ordres.
- [ ] Implémenter les actions réelles (Supprimer/Archiver) via Gmail API.
- [ ] Améliorer le streaming audio pour réduire la latence.
```