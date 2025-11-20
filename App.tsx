import React, { useState, useEffect, useRef } from 'react';
import { Message, Sender, GameStatus } from './types';
import { initializeGame, sendUserMessage } from './services/geminiService';
import { ChatMessage } from './components/ChatMessage';
import { InputArea } from './components/InputArea';
import { HelpCircle, BookOpen, Sparkles, Volume2, VolumeX } from 'lucide-react';

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

// Audio URLs (Free to use assets)
const AUDIO_ASSETS = {
  bgMusic: 'https://cdn.pixabay.com/download/audio/2022/02/07/audio_13d6958543.mp3?filename=piano-moment-9835.mp3', // Gentle Piano
  winSfx: 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.m4a', // Success Chime
  loseSfx: 'https://assets.mixkit.co/active_storage/sfx/2955/2955-preview.m4a' // Gentle Failure tone
};

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [loading, setLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);

  // Initialize Background Music
  useEffect(() => {
    bgMusicRef.current = new Audio(AUDIO_ASSETS.bgMusic);
    bgMusicRef.current.loop = true;
    bgMusicRef.current.volume = 0.2; // Low volume for background
    
    return () => {
      if (bgMusicRef.current) {
        bgMusicRef.current.pause();
        bgMusicRef.current = null;
      }
    };
  }, []);

  // Handle Music Playback based on state and mute
  useEffect(() => {
    if (!bgMusicRef.current) return;

    if (isMuted) {
      bgMusicRef.current.pause();
    } else {
      // Only play if game is active or was active, browser policy requires user interaction first
      if (gameStatus !== GameStatus.IDLE) {
        bgMusicRef.current.play().catch(e => console.log("Áudio aguardando interação do usuário"));
      }
    }
  }, [isMuted, gameStatus]);

  // Handle Sound Effects for Win/Loss
  useEffect(() => {
    if (isMuted) return;

    if (gameStatus === GameStatus.WON) {
      const winAudio = new Audio(AUDIO_ASSETS.winSfx);
      winAudio.volume = 0.5;
      winAudio.play().catch(() => {});
    } else if (gameStatus === GameStatus.LOST) {
      const loseAudio = new Audio(AUDIO_ASSETS.loseSfx);
      loseAudio.volume = 0.5;
      loseAudio.play().catch(() => {});
    }
  }, [gameStatus, isMuted]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleStartGame = async () => {
    setLoading(true);
    setMessages([]); // Clear history
    setGameStatus(GameStatus.PLAYING);

    // Try to start music on first interaction
    if (bgMusicRef.current && !isMuted) {
      bgMusicRef.current.play().catch(() => {});
    }

    try {
      // Add a system message indicating setup
      setMessages([{
        id: generateId(),
        text: 'Abrindo as escrituras...',
        sender: Sender.SYSTEM,
        timestamp: Date.now()
      }]);

      const response = await initializeGame();

      setMessages(prev => [
        ...prev.filter(m => m.sender !== Sender.SYSTEM), // Remove connecting message
        {
          id: generateId(),
          text: response,
          sender: Sender.AI,
          timestamp: Date.now()
        }
      ]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [
        ...prev,
        {
          id: generateId(),
          text: 'Erro ao iniciar o jogo. Verifique a conexão ou a chave API.',
          sender: Sender.SYSTEM,
          timestamp: Date.now()
        }
      ]);
      setGameStatus(GameStatus.IDLE);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (text: string) => {
    // Optimistic UI update
    const userMsg: Message = {
      id: generateId(),
      text: text,
      sender: Sender.USER,
      timestamp: Date.now()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const aiResponseText = await sendUserMessage(text);
      
      const aiMsg: Message = {
        id: generateId(),
        text: aiResponseText,
        sender: Sender.AI,
        timestamp: Date.now()
      };
      
      setMessages(prev => [...prev, aiMsg]);

      // Simple heuristic to check if game ended based on AI response content
      const lowerText = aiResponseText.toLowerCase();
      if (lowerText.includes("parabéns") || lowerText.includes("acertou") || lowerText.includes("venceu")) {
        setGameStatus(GameStatus.WON);
      } else if (lowerText.includes("a resposta era") || lowerText.includes("o segredo era")) {
        setGameStatus(GameStatus.LOST);
      }

    } catch (error) {
       setMessages(prev => [...prev, {
          id: generateId(),
          text: "Ops, tive um problema. Tente perguntar de novo.",
          sender: Sender.SYSTEM,
          timestamp: Date.now()
       }]);
    } finally {
      setLoading(false);
    }
  };

  const handleGiveUp = async () => {
    handleSendMessage("Desisto! Quem é?");
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto md:max-w-2xl lg:max-w-4xl shadow-2xl bg-black/20 overflow-hidden relative">
      
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-10 left-10 text-white/5 animate-bounce duration-[3000ms]">
          <HelpCircle size={120} />
        </div>
        <div className="absolute bottom-20 right-10 text-white/5 animate-pulse duration-[4000ms]">
          <BookOpen size={150} />
        </div>
      </div>

      {/* Header */}
      <header className="bg-black/20 backdrop-blur-md border-b border-white/10 p-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-yellow-400 to-orange-500 p-2 rounded-lg shadow-lg">
            <Sparkles size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white leading-none">Adivinhe - Bíblico</h1>
            <p className="text-xs text-white/60 mt-1">Desafio das Escrituras</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={toggleMute}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/80 transition-all"
            title={isMuted ? "Ativar som" : "Silenciar"}
          >
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>

          <div className="px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-semibold text-white/80">
            {gameStatus === GameStatus.IDLE && "Pronto"}
            {gameStatus === GameStatus.PLAYING && "Jogando"}
            {gameStatus === GameStatus.WON && "Glória!"}
            {gameStatus === GameStatus.LOST && "Fim de Jogo"}
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth">
        
        {messages.length === 0 && gameStatus === GameStatus.IDLE && (
          <div className="flex flex-col items-center justify-center h-full text-center text-white/80 space-y-6">
            <div className="w-32 h-32 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-md border border-white/20 mb-4">
               <BookOpen size={64} className="text-white/80" />
            </div>
            <h2 className="text-2xl font-bold">Desafio Bíblico</h2>
            <p className="max-w-xs mx-auto leading-relaxed">
              Vou escolher um personagem, lugar ou objeto da <strong>Bíblia</strong>. 
              Faça perguntas para descobrir quem é!
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}

        {loading && (
          <div className="flex justify-start animate-fade-in ml-10 mb-4">
             <div className="bg-indigo-900/50 backdrop-blur-md border border-indigo-400/20 px-4 py-3 rounded-2xl rounded-bl-none flex gap-1 items-center">
                <span className="w-2 h-2 bg-white/70 rounded-full typing-dot"></span>
                <span className="w-2 h-2 bg-white/70 rounded-full typing-dot"></span>
                <span className="w-2 h-2 bg-white/70 rounded-full typing-dot"></span>
             </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <InputArea 
        onSendMessage={handleSendMessage}
        onStartGame={handleStartGame}
        onGiveUp={handleGiveUp}
        gameStatus={gameStatus}
        loading={loading}
      />
    </div>
  );
};

export default App;