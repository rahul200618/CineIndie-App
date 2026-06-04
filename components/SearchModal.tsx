import React, { useState, useEffect, useRef } from 'react';
import { X, Search, Film, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/mockDb';
import { IFilm } from '../types';

interface SearchModalProps {
  onClose: () => void;
}

const SearchModal: React.FC<SearchModalProps> = ({ onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<IFilm[]>([]);
  const [allFilms, setAllFilms] = useState<IFilm[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Load data for searching
    api.films.getAll().then(setAllFilms);
    // Focus input
    if (inputRef.current) inputRef.current.focus();
    
    // Lock body scroll
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  useEffect(() => {
    if (query.trim() === '') {
      setResults([]);
      return;
    }
    const lowerQ = query.toLowerCase();
    const filtered = allFilms.filter(f => 
      f.title.toLowerCase().includes(lowerQ) || 
      f.director.toLowerCase().includes(lowerQ) ||
      f.genre.some(g => g.toLowerCase().includes(lowerQ))
    );
    setResults(filtered.slice(0, 5));
  }, [query, allFilms]);

  const handleNavigate = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm p-4 pt-20 animate-in fade-in duration-200">
      <button onClick={onClose} className="absolute top-6 right-6 text-cinema-muted hover:text-white">
        <X className="w-8 h-8" />
      </button>
      
      <div className="max-w-3xl mx-auto">
        <div className="relative border-b border-cinema-700">
          <Search className="absolute left-0 top-4 w-8 h-8 text-cinema-muted" />
          <input 
            ref={inputRef}
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search films, directors, genres..." 
            className="w-full bg-transparent text-4xl font-serif text-white py-4 pl-12 focus:outline-none placeholder-cinema-800"
          />
        </div>

        <div className="mt-8 space-y-2">
          {results.map(film => (
            <div 
              key={film._id} 
              onClick={() => handleNavigate(`/film/${film._id}`)}
              className="flex items-center gap-4 p-4 hover:bg-cinema-900 cursor-pointer group rounded-sm transition-colors"
            >
              <div className="w-16 h-9 bg-cinema-800 overflow-hidden">
                <img src={film.thumbnailUrl} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="flex-grow">
                <h4 className="text-lg font-serif text-cinema-text group-hover:text-cinema-accent transition-colors">{film.title}</h4>
                <p className="text-xs text-cinema-muted">{film.director} • {film.year}</p>
              </div>
              <div className="text-cinema-muted group-hover:text-white">
                <Film className="w-4 h-4" />
              </div>
            </div>
          ))}

          {query && results.length === 0 && (
             <div className="text-center py-12 text-cinema-muted">
               <p>No reels found matching "{query}"</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchModal;