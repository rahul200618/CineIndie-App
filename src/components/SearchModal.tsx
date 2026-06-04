import React, { useState, useEffect, useRef } from 'react';
import { X, Search, Film, User, Sparkles, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cineApi } from '../services/api';
import { IFilm } from '../types';
import { semanticSearch } from '../services/genAiService';

interface SearchModalProps {
  onClose: () => void;
}

const SearchModal: React.FC<SearchModalProps> = ({ onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [aiResults, setAiResults] = useState<any[]>([]);
  const [isSearchingAi, setIsSearchingAi] = useState(false);
  const [allFilms, setAllFilms] = useState<any[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const aiSearchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Load data for searching from Firestore
    cineApi.films.getApproved().then(films => {
      if (films) setAllFilms(films);
    });
    // Focus input
    if (inputRef.current) inputRef.current.focus();
    
    // Lock body scroll
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  useEffect(() => {
    if (query.trim() === '') {
      setResults([]);
      setAiResults([]);
      return;
    }
    const lowerQ = query.toLowerCase();
    const filtered = allFilms.filter(f => 
      f.title.toLowerCase().includes(lowerQ) || 
      f.director.toLowerCase().includes(lowerQ) ||
      f.genre.some((g: string) => g.toLowerCase().includes(lowerQ))
    );
    setResults(filtered.slice(0, 5));

    // Debounce semantic search
    if (aiSearchTimeoutRef.current) clearTimeout(aiSearchTimeoutRef.current);
    if (query.trim().length > 3) {
       setIsSearchingAi(true);
       aiSearchTimeoutRef.current = setTimeout(async () => {
          try {
             const aiMatchIds = await semanticSearch(query, allFilms);
             const matchedFilms = allFilms.filter(f => aiMatchIds.includes(f._id) && !filtered.find(filt => filt._id === f._id));
             setAiResults(matchedFilms);
          } catch (e) {
             console.error("AI Search Error", e);
          } finally {
             setIsSearchingAi(false);
          }
       }, 800);
    } else {
       setIsSearchingAi(false);
       setAiResults([]);
    }

  }, [query, allFilms]);

  const handleNavigate = (path: string) => {
    navigate(path);
    onClose();
  };

  const renderResult = (film: any, isAi: boolean = false) => (
    <div 
      key={film._id + (isAi ? '-ai' : '')} 
      onClick={() => handleNavigate(`/film/${film._id}`)}
      className="flex items-center gap-4 p-4 hover:bg-cinema-900 cursor-pointer group rounded-sm transition-colors"
    >
      <div className="w-16 h-9 bg-cinema-800 overflow-hidden relative">
        <img src={film.thumbnailUrl} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity"  referrerPolicy="no-referrer" />
        {isAi && <div className="absolute top-0 right-0 bg-cinema-accent p-0.5"><Sparkles className="w-2 h-2 text-cinema-950" /></div>}
      </div>
      <div className="flex-grow">
        <h4 className="text-lg font-serif text-cinema-text group-hover:text-cinema-accent transition-colors flex items-center">
            {film.title} 
            {isAi && <span className="ml-2 px-1.5 py-0.5 bg-cinema-accent/10 border border-cinema-accent/30 text-cinema-accent text-[8px] rounded-sm uppercase tracking-widest flex items-center"><Sparkles className="w-2 h-2 mr-1" /> AI Match</span>}
        </h4>
        <p className="text-xs text-cinema-muted">{film.director} • {film.year}</p>
      </div>
      <div className="text-cinema-muted group-hover:text-white">
        <Film className="w-4 h-4" />
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm p-4 pt-20 animate-in fade-in duration-200 overflow-y-auto">
      <button onClick={onClose} className="absolute top-6 right-6 text-cinema-muted hover:text-white">
        <X className="w-8 h-8" />
      </button>
      
      <div className="max-w-3xl mx-auto pb-20">
        <div className="relative border-b border-cinema-700">
          <Search className="absolute left-0 top-4 w-8 h-8 text-cinema-muted" />
          <input 
            ref={inputRef}
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search films, directors, genres, or describe concepts..." 
            className="w-full bg-transparent text-2xl sm:text-4xl font-serif text-white py-4 pl-12 focus:outline-none placeholder-cinema-800"
          />
        </div>

        <div className="mt-8 space-y-2">
          {results.map(film => renderResult(film))}
          
          {isSearchingAi && (
             <div className="flex items-center text-sm text-cinema-accent pt-6 pb-2 pl-4 animate-pulse">
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Using AI to find conceptual matches...
             </div>
          )}

          {!isSearchingAi && aiResults.length > 0 && (
             <div className="pt-6 border-t border-cinema-900 mt-6">
                <h3 className="text-xs font-bold uppercase tracking-widest text-cinema-muted pl-4 mb-2 flex items-center">
                    <Sparkles className="w-3 h-3 mr-2" /> Conceptual Matches
                </h3>
                {aiResults.map(film => renderResult(film, true))}
             </div>
          )}

          {query && results.length === 0 && aiResults.length === 0 && !isSearchingAi && (
             <div className="text-center py-20 text-cinema-muted">
               <div className="w-16 h-16 border border-cinema-800 rounded-full flex items-center justify-center mx-auto mb-6 bg-cinema-900/50">
                   <Search className="w-6 h-6 text-cinema-700" />
               </div>
               <h3 className="text-xl font-serif text-white mb-2">No films found</h3>
               <p className="text-sm">We couldn't find any arthouse features matching "{query}".</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchModal;