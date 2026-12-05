import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { cineApi, isOfflineError, notifyOfflineMode, isBrowserOffline } from '../services/api';
import { IFilm } from '../types';
import FilmCard from '../components/FilmCard';
import { FilmCardSkeleton } from '../components/Skeleton';
import SEO from '../components/SEO';
import { motion, AnimatePresence } from 'motion/react';
import { Filter, Search } from 'lucide-react';

const GENRES = ["Documentary", "Experimental", "Social Drama", "Realism", "Art", "Nature", "Narrative", "Animation", "Sci-Fi", "Comedy"];

const Browse = () => {
  const [params, setParams] = useSearchParams();
  const [films, setFilms] = useState<IFilm[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [filters, setFilters] = useState({
    genre: params.get('genre') || 'All',
    year: 'All',
    country: 'All',
    search: ''
  });

  const [page, setPage] = useState(1);
  const itemsPerPage = 8;
  const observerTarget = useRef(null);

  useEffect(() => {
    if (isBrowserOffline()) {
      notifyOfflineMode();
    }
    cineApi.films
      .getAll()
      .then((res: any) => {
        setFilms((Array.isArray(res) ? res : res?.data || []).filter((f: IFilm) => f.status === 'approved'));
      })
      .catch((err: unknown) => {
        if (isOfflineError(err)) {
          notifyOfflineMode();
        } else {
          console.error('Failed to load browse collection:', err);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const years = useMemo(() => ["All", ...Array.from(new Set(films.map(f => f.year).filter(Boolean))).sort().reverse()], [films]);
  const countries = useMemo(() => ["All", ...Array.from(new Set(films.map(f => f.country).filter(Boolean))).sort()], [films]);

  const filteredFilms = useMemo(() => {
    return films.filter(f => {
      const matchGenre = filters.genre === 'All' || (f.genre && f.genre.includes(filters.genre));
      const matchYear = filters.year === 'All' || f.year?.toString() === filters.year?.toString();
      const matchCountry = filters.country === 'All' || f.country === filters.country;
      const matchSearch = filters.search === '' || f.title.toLowerCase().includes(filters.search.toLowerCase()) || f.director?.toLowerCase().includes(filters.search.toLowerCase());
      return matchGenre && matchYear && matchCountry && matchSearch;
    });
  }, [films, filters]);

  const displayedFilms = filteredFilms.slice(0, page * itemsPerPage);

  const handleObserver = useCallback(
    (entries: any[]) => {
      const [target] = entries;
      if (target.isIntersecting && displayedFilms.length < filteredFilms.length) {
        setPage((prev) => prev + 1);
      }
    },
    [displayedFilms.length, filteredFilms.length]
  );

  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, { threshold: 0.1 });
    if (observerTarget.current) observer.observe(observerTarget.current);
    return () => observer.disconnect();
  }, [handleObserver]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [filters]);

  useEffect(() => {
      if (params.get('genre')) {
          setFilters(prev => ({ ...prev, genre: params.get('genre') || 'All' }));
      }
  }, [params]);

  const updateParamsAndFilters = (newFilters: any) => {
    setFilters(prev => {
        const next = { ...prev, ...newFilters };
        if (next.genre !== 'All') {
            setParams({ genre: next.genre });
        } else {
            setParams({});
        }
        return next;
    });
  };

  return (
    <div className="min-h-screen bg-cinema-950 pt-12 pb-24">
      <SEO 
        title="Browse Films | CineIndie" 
        description="Filter and browse through our curated selection of independent cinema." 
      />
      
      <div className="max-w-screen-2xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
            <h1 className="text-5xl font-display text-white">Browse Collection</h1>
            
            <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cinema-muted" />
                <input 
                    type="text" 
                    placeholder="Search titles or directors..." 
                    value={filters.search}
                    onChange={(e) => updateParamsAndFilters({ search: e.target.value })}
                    className="w-full bg-cinema-900 border border-cinema-800 focus:border-cinema-500 rounded-sm py-2 pl-9 pr-4 text-sm text-white placeholder-cinema-muted outline-none transition-colors"
                />
            </div>
        </div>
        
        {/* Advanced Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12 bg-cinema-900/50 p-6 rounded-sm border border-cinema-800">
            <div className="flex items-center gap-2 md:col-span-4 mb-2">
                <Filter className="w-4 h-4 text-cinema-accent" />
                <span className="text-sm font-bold uppercase tracking-widest text-cinema-text">Filters</span>
            </div>
            
            <div className="space-y-1">
                <label className="text-xs text-cinema-muted uppercase tracking-wider">Genre</label>
                <select 
                    value={filters.genre} 
                    onChange={(e) => updateParamsAndFilters({ genre: e.target.value })}
                    className="w-full bg-cinema-950 border border-cinema-800 rounded-sm p-2 text-sm text-white outline-none focus:border-cinema-500"
                >
                    <option value="All">All Genres</option>
                    {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
            </div>

            <div className="space-y-1">
                <label className="text-xs text-cinema-muted uppercase tracking-wider">Year</label>
                <select 
                    value={filters.year} 
                    onChange={(e) => updateParamsAndFilters({ year: e.target.value })}
                    className="w-full bg-cinema-950 border border-cinema-800 rounded-sm p-2 text-sm text-white outline-none focus:border-cinema-500"
                >
                    {years.map(y => <option key={y} value={y}>{y === "All" ? "Any Year" : y}</option>)}
                </select>
            </div>

            <div className="space-y-1">
                <label className="text-xs text-cinema-muted uppercase tracking-wider">Country</label>
                <select 
                    value={filters.country} 
                    onChange={(e) => updateParamsAndFilters({ country: e.target.value })}
                    className="w-full bg-cinema-950 border border-cinema-800 rounded-sm p-2 text-sm text-white outline-none focus:border-cinema-500"
                >
                    {countries.map(c => <option key={c} value={c}>{c === "All" ? "Any Country" : c}</option>)}
                </select>
            </div>
            
            <div className="flex items-end">
                <button 
                    onClick={() => updateParamsAndFilters({ genre: 'All', year: 'All', country: 'All', search: '' })}
                    className="h-[38px] w-full text-cinema-muted hover:text-white text-sm transition-colors border border-transparent hover:border-cinema-800 rounded-sm"
                >
                    Clear Filters
                </button>
            </div>
        </div>

        {/* Results */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
           {loading ? (
             [...Array(8)].map((_, i) => <FilmCardSkeleton key={i} />)
           ) : displayedFilms.length > 0 ? (
             <AnimatePresence mode="popLayout">
               {displayedFilms.map((film, index) => (
                 <motion.div 
                   key={film._id}
                   layout
                   initial={{ opacity: 0, scale: 0.9, y: 20 }}
                   animate={{ opacity: 1, scale: 1, y: 0 }}
                   exit={{ opacity: 0, scale: 0.9 }}
                   transition={{ duration: 0.4, delay: (index % itemsPerPage) * 0.05 }}
                 >
                   <FilmCard film={film} />
                 </motion.div>
               ))}
             </AnimatePresence>
           ) : (
             <div className="col-span-full py-24 text-center">
                <div className="bg-cinema-900 border border-cinema-800 p-12 max-w-lg mx-auto rounded-sm">
                   <h3 className="text-2xl font-serif text-white mb-2">No films found</h3>
                   <p className="text-cinema-muted mb-6">We couldn't find any films matching your filters.</p>
                   <button 
                     onClick={() => updateParamsAndFilters({ genre: 'All', year: 'All', country: 'All', search: '' })} 
                     className="text-cinema-accent hover:text-white hover:underline transition-colors font-semibold"
                   >
                     Clear all filters
                   </button>
                </div>
             </div>
           )}
        </div>
        
        {/* Infinite Scroll Target */}
        {!loading && displayedFilms.length < filteredFilms.length && (
            <div ref={observerTarget} className="py-12 flex justify-center">
                <div className="w-8 h-8 border-2 border-cinema-800 border-t-cinema-accent rounded-full animate-spin"></div>
            </div>
        )}
      </div>
    </div>
  );
};

export default Browse;
