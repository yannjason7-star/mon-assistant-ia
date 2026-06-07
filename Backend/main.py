import os
import hashlib
import base64
import json
import edge_tts
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build
from google.oauth2.credentials import Credentials
from groq import Groq
from dotenv import load_dotenv

# --- CONFIGURATION ---
os.environ['OAUTHLIB_INSECURE_TRANSPORT'] = '1'
env_path = Path(__file__).parent / ".env"
load_dotenv(dotenv_path=env_path)

app = FastAPI()

# Autoriser le Frontend React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DEV_VERIFIER = "ceci_est_un_secret_tres_long_pour_le_developpement_12345"

def get_code_challenge(verifier):
    sha256 = hashlib.sha256(verifier.encode('utf-8')).digest()
    return base64.urlsafe_b64encode(sha256).decode('utf-8').replace('=', '')

CLIENT_CONFIG = {
    "web": {
        "client_id": os.getenv("GOOGLE_CLIENT_ID"),
        "client_secret": os.getenv("GOOGLE_CLIENT_SECRET"),
        "auth_uri": "https://accounts.google.com/o/oauth2/auth",
        "token_uri": "https://oauth2.googleapis.com/token",
        "redirect_uris": [os.getenv("GOOGLE_REDIRECT_URI")],
        "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
    }
}

SCOPES = ['https://www.googleapis.com/auth/gmail.modify']

@app.get("/")
def home():
    return {"status": "online"}

# 1. Login Google
@app.get("/auth/login")
def login():
    flow = Flow.from_client_config(CLIENT_CONFIG, scopes=SCOPES, redirect_uri=os.getenv("GOOGLE_REDIRECT_URI"))
    auth_url, _ = flow.authorization_url(
        access_type='offline', include_granted_scopes='true',
        code_challenge=get_code_challenge(DEV_VERIFIER), code_challenge_method='S256'
    )
    return {"url": auth_url}

# 2. Callback Google -> Redirige vers React
@app.get("/auth/callback")
async def callback(request: Request):
    try:
        code = request.query_params.get("code")
        flow = Flow.from_client_config(CLIENT_CONFIG, scopes=SCOPES, redirect_uri=os.getenv("GOOGLE_REDIRECT_URI"))
        flow.fetch_token(code=code, code_verifier=DEV_VERIFIER)
        creds = flow.credentials
        return RedirectResponse(url=f"http://localhost:5173?token={creds.token}")
    except Exception as e:
        return RedirectResponse(url=f"http://localhost:5173?error={str(e)}")

# 3. Liste des emails
@app.get("/emails/list")
async def get_emails(token: str):
    try:
        creds = Credentials(token=token)
        service = build('gmail', 'v1', credentials=creds)
        results = service.users().messages().list(userId='me', maxResults=5).execute()
        messages = results.get('messages', [])
        email_data = []
        for msg in messages:
            m = service.users().messages().get(userId='me', id=msg['id']).execute()
            headers = m['payload']['headers']
            subject = next((h['value'] for h in headers if h['name'] == 'Subject'), "Sans sujet")
            sender = next((h['value'] for h in headers if h['name'] == 'From'), "Inconnu")
            email_data.append({"id": msg['id'], "from": sender, "subject": subject, "snippet": m['snippet']})
        return {"emails": email_data}
    except Exception as e:
        return {"status": "Erreur", "details": str(e)}

# 4. Analyse Groq + Voix
@app.get("/emails/speak")
async def speak_analysis(token: str):
    try:
        # Récupération
        creds = Credentials(token=token)
        service = build('gmail', 'v1', credentials=creds)
        results = service.users().messages().list(userId='me', maxResults=5).execute()
        messages = results.get('messages', [])
        
        prompt_mails = ""
        for msg in messages:
            m = service.users().messages().get(userId='me', id=msg['id']).execute()
            prompt_mails += f"Expéditeur: {m['snippet'][:50]}...\n"

        # Analyse
        client = Groq(api_key=os.getenv("GROQ_API_KEY"))
        chat = client.chat.completions.create(
            messages=[{"role": "system", "content": "Résume ces emails en une phrase très courte et naturelle pour un assistant vocal. Commence par 'Bonjour Yann'."},
                      {"role": "user", "content": prompt_mails}],
            model="llama-3.3-70b-versatile",
        )
        texte_final = chat.choices[0].message.content

        # Voix
        VOICE = "fr-FR-HenriNeural" 
        output_file = "summary.mp3"
        communicate = edge_tts.Communicate(texte_final, VOICE)
        await communicate.save(output_file)
        return FileResponse(output_file, media_type="audio/mpeg")
    except Exception as e:
        print(f"Erreur: {e}")
        return {"status": "Erreur", "details": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)