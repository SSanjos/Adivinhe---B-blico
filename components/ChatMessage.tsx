import React from 'react';
import { Message, Sender } from '../types';
import { Bot, User, Sparkles } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.sender === Sender.USER;
  const isSystem = message.sender === Sender.SYSTEM;

  if (isSystem) {
    return (
      <div className="flex justify-center my-4 animate-fade-in">
        <span className="bg-white/20 backdrop-blur-sm text-white text-sm py-1 px-4 rounded-full shadow-sm border border-white/10">
          {message.text}
        </span>
      </div>
    );
  }

  return (
    <div className={`flex w-full mb-4 ${isUser ? 'justify-end' : 'justify-start'} animate-slide-up`}>
      <div className={`flex max-w-[80%] md:max-w-[70%] ${isUser ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
        
        {/* Avatar */}
        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-lg ${
          isUser ? 'bg-indigo-500 text-white' : 'bg-pink-500 text-white'
        }`}>
          {isUser ? <User size={18} /> : <Bot size={18} />}
        </div>

        {/* Bubble */}
        <div className={`p-3 rounded-2xl shadow-md text-sm md:text-base leading-relaxed break-words ${
          isUser 
            ? 'bg-white text-indigo-900 rounded-br-none' 
            : 'bg-indigo-900/80 backdrop-blur-md text-white border border-indigo-400/30 rounded-bl-none'
        }`}>
          {message.text}
        </div>
        
        {!isUser && (
           <div className="mb-4 opacity-50">
             <Sparkles size={12} className="text-yellow-300 animate-pulse" />
           </div>
        )}
      </div>
    </div>
  );
};