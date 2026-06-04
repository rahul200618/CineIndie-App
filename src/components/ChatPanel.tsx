import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../App';
import { cineApi, handleFirestoreError, OperationType } from '../services/api';
import { db } from '../services/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, limit } from 'firebase/firestore';
import { Send, MessageSquare } from 'lucide-react';

interface ChatPanelProps {
  filmId: string;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ filmId }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // If no db, just return
    if (!db) return;

    const messagesRef = collection(db, 'films', filmId, 'chat');
    
    // Fetch without orderby to avoid any missing index issues, sort in memory
    const q = query(messagesRef);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedMessages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      // Sort in memory by createdAt
      fetchedMessages.sort((a: any, b: any) => {
        const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : Date.now();
        const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : Date.now();
        return timeA - timeB;
      });
      setMessages(fetchedMessages);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, messagesRef.path);
    });

    return () => unsubscribe();
  }, [filmId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    try {
      const messagesRef = collection(db, 'films', filmId, 'chat');
      await addDoc(messagesRef, {
        text: newMessage,
        userId: user.uid,
        userName: user.name || user.email?.split('@')[0] || 'Anonymous',
        createdAt: serverTimestamp()
      });
      setNewMessage('');
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  return (
    <div className="flex flex-col h-full bg-black/80 backdrop-blur-md border-l border-white/10 w-80 text-white font-sans text-sm">
      <div className="p-4 border-b border-white/10 flex items-center gap-2">
        <MessageSquare size={16} className="text-cinema-accent" />
        <h3 className="font-bold text-xs uppercase tracking-widest">Live Watch Party</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <p className="text-cinema-muted italic text-xs text-center mt-4">Start the conversation...</p>
        ) : (
          messages.map(msg => (
            <div key={msg.id} className={`flex flex-col ${msg.userId === user?.uid ? 'items-end' : 'items-start'}`}>
              <span className="text-[10px] text-cinema-muted mb-1">{msg.userName}</span>
              <div className={`px-3 py-2 rounded-lg max-w-[90%] ${msg.userId === user?.uid ? 'bg-cinema-accent text-cinema-950' : 'bg-white/10 text-white'}`}>
                {msg.text}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-white/10 bottom-0 w-full">
        {user ? (
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input 
              type="text" 
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Say something..."
              className="flex-1 bg-white/5 border border-white/10 rounded px-3 py-2 text-white outline-none focus:border-cinema-accent"
            />
            <button type="submit" disabled={!newMessage.trim()} className="bg-cinema-accent text-cinema-950 p-2 rounded hover:bg-white transition-colors disabled:opacity-50">
              <Send size={16} />
            </button>
          </form>
        ) : (
          <p className="text-xs text-cinema-muted text-center italic">Sign in to join the chat</p>
        )}
      </div>
    </div>
  );
};

export default ChatPanel;
