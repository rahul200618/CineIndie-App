import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Bot, User, Loader2 } from 'lucide-react';
import { getGeminiChat } from '../services/gemini';
import { useAuth } from '../App';

interface Message {
  role: 'user' | 'model';
  text: string;
}

const GeminiBot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Hello! I am your CineIndie assistant. How can I help you today?' }
  ]);
  const [loading, setLoading] = useState(false);
  const [chatSession, setChatSession] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && !chatSession) {
      setChatSession(getGeminiChat());
    }
  }, [isOpen, chatSession]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading || !chatSession) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setLoading(true);

    try {
      const response = await chatSession.sendMessage({ message: userMessage });
      const responseText = response.text || 'I apologize, but I could not formulate a response at this time.';
      setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I encountered an error. Please try again later.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 left-6 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-16 left-0 w-[350px] md:w-[400px] h-[500px] bg-cinema-950 border border-cinema-800 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b border-cinema-800 bg-cinema-900 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-cinema-accent/20 flex items-center justify-center">
                  <Bot size={18} className="text-cinema-accent" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-widest">CineBot</h3>
                  <p className="text-[10px] text-cinema-muted">AI Curator & Support</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-cinema-muted hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-grow overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`flex gap-2 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${m.role === 'user' ? 'bg-cinema-800' : 'bg-cinema-accent/10'}`}>
                      {m.role === 'user' ? <User size={14} /> : <Bot size={14} className="text-cinema-accent" />}
                    </div>
                    <div className={`p-3 text-sm leading-relaxed ${m.role === 'user' ? 'bg-cinema-800 text-white rounded-l-lg rounded-tr-lg' : 'bg-cinema-900 text-cinema-text border border-cinema-800 rounded-r-lg rounded-tl-lg'}`}>
                      {m.text}
                    </div>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="flex gap-2 max-w-[85%]">
                    <div className="w-8 h-8 rounded-full flex-shrink-0 bg-cinema-accent/10 flex items-center justify-center">
                      <Bot size={14} className="text-cinema-accent" />
                    </div>
                    <div className="p-3 bg-cinema-900 border border-cinema-800 rounded-r-lg rounded-tl-lg">
                      <Loader2 size={16} className="animate-spin text-cinema-muted" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-cinema-800">
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask about films, screenings..."
                  className="flex-grow bg-cinema-900 border border-cinema-800 text-sm px-4 py-2 text-white placeholder:text-cinema-700 focus:outline-none focus:border-cinema-accent transition-colors"
                />
                <button
                  onClick={handleSend}
                  disabled={loading || !input.trim()}
                  className="p-2 bg-cinema-accent text-cinema-900 hover:bg-white transition-colors disabled:opacity-50"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${isOpen ? 'bg-cinema-900 text-white rotate-90' : 'bg-cinema-accent text-cinema-900 hover:scale-110'}`}
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </button>
    </div>
  );
};

export default GeminiBot;
