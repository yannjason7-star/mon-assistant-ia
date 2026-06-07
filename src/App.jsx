import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Brain, Send, Mail, Settings, ShieldCheck } from 'lucide-react';

function App() {
  const [isListening, setIsListening] = useState(false);
  const [emails, setEmails] = useState([]);
  const [token, setToken] = useState(null);
  const [status, setStatus] = useState("Standby");

  // Détecter le retour de Google Auth
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tokenFromUrl = urlParams.get('token');
    if (tokenFromUrl) {
      setToken(tokenFromUrl);
      window.history.replaceState({}, document.title, "/"); 
      runAssistant(tokenFromUrl);
    }
  }, []);

  const handleMainAction = async () => {
    if (!token) {
      setStatus("Authenticating...");
      const response = await fetch('http://localhost:8000/auth/login');
      const data = await response.json();
      window.location.href = data.url;
    } else {
      runAssistant(token);
    }
  };

  const runAssistant = async (currentToken) => {
  setIsListening(true);
  setStatus("Neural process initiated...");

  // 1. On récupère la liste des mails en arrière-plan (très rapide)
  fetch(`http://localhost:8000/emails/list?token=${currentToken}`)
    .then(res => res.json())
    .then(data => setEmails(data.emails || []));

  // 2. On prépare l'audio
  try {
    setStatus("IA is composing speech...");
    
    // On ajoute un paramètre aléatoire (t=...) pour éviter que le navigateur
    // ne garde en mémoire un ancien fichier audio silencieux.
    const audioUrl = `http://localhost:8000/emails/speak?token=${currentToken}&t=${Date.now()}`;
    const audio = new Audio(audioUrl);
    
    // CONFIGURATION CRUCIALE POUR LES NAVIGATEURS
    audio.preload = "auto";
    
    // Dès que le son est chargé, on le joue
    audio.oncanplaythrough = async () => {
      try {
        setStatus("Broadcasting...");
        await audio.play(); // On utilise 'await' ici
      } catch (e) {
        console.error("Le navigateur a bloqué l'audio :", e);
        setStatus("Click the button again to hear voice");
      }
    };

    audio.onended = () => {
      setIsListening(false);
      setStatus("Standby");
    };

    audio.onerror = () => {
      setStatus("Audio error. Try again.");
      setIsListening(false);
    };

  } catch (err) {
    console.error("Erreur fatale :", err);
    setIsListening(false);
  }
};

  return (
    <div className="h-screen w-screen bg-[#050B14] text-white relative font-['Orbitron'] overflow-hidden">
      
      {/* HEADER */}
      <header className="absolute top-0 left-0 w-full p-8 flex justify-between items-center z-10">
        <div className="flex items-center gap-3">
          <Brain className="text-[#00f0ff] w-8 h-8 animate-pulse" />
          <span className="text-xl font-bold tracking-widest text-gray-300">JAZZY.CORE</span>
        </div>
        <div className="flex items-center gap-6 text-gray-400">
          <div className="flex items-center gap-2 text-[10px] bg-white/5 px-3 py-1 border border-white/10">
            <div className={`w-2 h-2 rounded-full ${token ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
            {token ? 'GMAIL CONNECTED' : 'DISCONNECTED'}
          </div>
          <button className="bg-white text-black px-4 py-1 text-xs font-bold tracking-wider hover:bg-[#00f0ff] transition-all">
            V.1.0 BETA
          </button>
        </div>
      </header>

      {/* TITRE PRINCIPAL */}
      <div className="absolute top-[20%] left-16 z-10">
        <motion.h1 
          initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }}
          className="text-7xl font-black leading-none uppercase tracking-tighter"
        >
          Explore the<br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00f0ff] to-blue-800">Living</span><br />Framework
        </motion.h1>
        <p className="text-gray-500 mt-4 tracking-[0.3em] text-xs">SYSTEM STATUS: {status}</p>
      </div>

      {/* BOULE DE PLASMA CENTRALE */}
      <div className="absolute inset-0 flex justify-center items-center">
        <motion.div 
          animate={{ 
            scale: isListening ? [1, 1.2, 1] : [0.9, 1, 0.9],
            rotate: 360 
          }}
          transition={{ 
            scale: { repeat: Infinity, duration: isListening ? 0.5 : 4 },
            rotate: { repeat: Infinity, duration: 20, ease: "linear" }
          }}
          className="relative"
        >
          {/* L'Orbe */}
          <div className="w-[450px] h-[450px] rounded-full bg-gradient-to-br from-[#00f0ff]/40 to-blue-900/20 blur-xl absolute inset-0"></div>
          <div className="w-[450px] h-[450px] rounded-full border border-[#00f0ff]/20 flex justify-center items-center">
            <div className="w-[300px] h-[300px] rounded-full border border-[#00f0ff]/40 shadow-[0_0_60px_rgba(0,240,255,0.3)] bg-[#050B14]"></div>
          </div>
        </motion.div>
      </div>

      {/* SENTIENT LAYER (LISTE DES MAILS) */}
      <div className="absolute bottom-32 right-16 w-80 z-20">
        <div className="border-l border-[#00f0ff]/30 pl-6 backdrop-blur-sm bg-black/20 p-4">
          <h3 className="text-[#00f0ff] font-bold text-xs tracking-widest mb-4 flex items-center gap-2">
            <Mail className="w-3 h-3" /> SENTIENT LAYER
          </h3>
          <div className="space-y-4">
            <AnimatePresence>
              {emails.length > 0 ? emails.map((mail, i) => (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={mail.id} className="group cursor-pointer"
                >
                  <p className="text-[10px] text-gray-500 truncate uppercase">{mail.from}</p>
                  <p className="text-[11px] text-gray-200 group-hover:text-[#00f0ff] transition-colors">{mail.subject}</p>
                </motion.div>
              )) : (
                <p className="text-[10px] text-gray-600 italic italic">No data stream detected.</p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* CONTRÔLES BAS DE PAGE */}
      <div className="absolute bottom-10 left-10 right-10 flex items-center gap-8">
        <button 
          onClick={handleMainAction}
          className="w-20 h-20 rounded-full bg-white text-black flex items-center justify-center hover:bg-[#00f0ff] transition-all shadow-xl z-30"
        >
          {isListening ? <Pause className="fill-current" /> : <Play className="fill-current translate-x-1" />}
        </button>
        
        <div className="flex-1">
          <div className="flex justify-between text-[10px] mb-2 tracking-widest text-gray-500">
            <span>NEURAL PROCESSING</span>
            <span>{isListening ? 'ACTIVE' : 'IDLE'}</span>
          </div>
          <div className="h-[2px] bg-gray-800 w-full relative">
            <motion.div 
              animate={{ width: isListening ? '100%' : '15%' }}
              transition={{ duration: isListening ? 2 : 0.5 }}
              className="h-full bg-[#00f0ff] shadow-[0_0_15px_#00f0ff]"
            ></motion.div>
          </div>
        </div>
      </div>

    </div>
  );
}

export default App;