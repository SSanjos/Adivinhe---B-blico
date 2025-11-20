import React, { useState, useRef, useEffect } from 'react';
import { Send, Flag, Play, Mic, MicOff } from 'lucide-react';
import { GameStatus } from '../types';

interface InputAreaProps {
  onSendMessage: (text: string) => void;
  onStartGame: () => void;
  onGiveUp: () => void;
  gameStatus: GameStatus;
  loading: boolean;
}

export const InputArea: React.FC<InputAreaProps> = ({ 
  onSendMessage, 
  onStartGame, 
  onGiveUp,
  gameStatus,
  loading 
}) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [hasRecognition, setHasRecognition] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Configuração do Reconhecimento de Voz
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      setHasRecognition(true);
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'pt-BR';
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onstart = () => {
        setIsListening(true);
      };

      recognitionRef.current.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        setInput(transcript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Erro no reconhecimento de voz:", event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  // Auto-focus input when game is playing and not loading
  useEffect(() => {
    if (gameStatus === GameStatus.PLAYING && !loading && !isListening) {
      inputRef.current?.focus();
    }
  }, [gameStatus, loading, isListening]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setInput(''); // Limpa o input ao começar a falar
      recognitionRef.current.start();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !loading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  if (gameStatus === GameStatus.IDLE || gameStatus === GameStatus.WON || gameStatus === GameStatus.LOST) {
    return (
      <div className="p-4 bg-white/10 backdrop-blur-md border-t border-white/20 flex justify-center items-center">
        <button
          onClick={onStartGame}
          disabled={loading}
          className="flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-400 hover:to-orange-500 text-white font-bold py-3 px-8 rounded-full shadow-lg transform transition hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
             <div className="flex gap-1">
               <span className="w-2 h-2 bg-white rounded-full typing-dot"></span>
               <span className="w-2 h-2 bg-white rounded-full typing-dot"></span>
               <span className="w-2 h-2 bg-white rounded-full typing-dot"></span>
             </div>
          ) : (
            <>
              <Play size={20} fill="currentColor" />
              {gameStatus === GameStatus.IDLE ? 'Iniciar Jogo Bíblico' : 'Jogar Novamente'}
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 bg-white/10 backdrop-blur-md border-t border-white/20">
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto flex gap-2">
        <button
          type="button"
          onClick={onGiveUp}
          disabled={loading}
          className="p-3 text-white/70 hover:text-red-300 hover:bg-white/10 rounded-full transition-colors"
          title="Desistir e ver resposta"
        >
          <Flag size={20} />
        </button>

        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isListening ? "Ouvindo..." : "Ex: É do Antigo Testamento? É profeta?"}
            disabled={loading}
            className={`w-full bg-black/20 border text-white placeholder-white/50 rounded-full py-3 pl-5 pr-24 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:bg-black/30 transition-all ${
              isListening ? 'border-yellow-500 ring-2 ring-yellow-500/50' : 'border-white/10'
            }`}
          />
          
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
            {hasRecognition && (
              <button
                type="button"
                onClick={toggleListening}
                disabled={loading}
                className={`p-2 rounded-full transition-all shadow-sm ${
                  isListening 
                    ? 'bg-red-500 text-white animate-pulse' 
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
                title="Falar pergunta"
              >
                {isListening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
            )}

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="p-2 bg-white text-indigo-600 rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </form>
      <p className="text-center text-white/40 text-xs mt-2 font-light">
        Dica: Pergunte sobre testamentos, milagres, profetas, reis ou lugares sagrados.
      </p>
    </div>
  );
};