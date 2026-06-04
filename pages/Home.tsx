import React, { useEffect, useState, useRef } from 'react';
import { api } from '../services/mockDb';
import { IFilm } from '../types';
import FilmCard from '../components/FilmCard';
import { Plus, Check } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, useToast } from '../App';
import { FilmCardSkeleton } from '../components/Skeleton';

const Home: React.FC = () => {
  const [films, setFilms] = useState<IFilm[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Hero Trailer State
  const [playHeroTrailer, setPlayHeroTrailer] = useState(false);
  const heroTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    document.title = "CineIndie | Curated Independent Cinema";
    const fetchFilms = async () => {
      const data = await api.films.getAll();
      setFilms(data);
      setLoading(false);
    };
    fetchFilms();
  }, []);

  const handleToggleWatchlist = async (filmId: string) => {
    if (!user) {
        showToast("Please sign in to create a watchlist", "info");
        navigate('/login');
        return;
    }
    const newList = await api.users.toggleWatchlist(user._id, filmId);
    await refreshUser();
    
    const isAdded = newList.includes(filmId);
    showToast(isAdded ? "Added to watchlist" : "Removed from watchlist", "success");
  };

  const handleHeroMouseEnter = () => {
    if (heroTimeoutRef.current) clearTimeout(heroTimeoutRef.current);
    heroTimeoutRef.current = setTimeout(() => {
      setPlayHeroTrailer(true);
    }, 50); // Reduced delay to 50ms for instant responsiveness
  };

  const handleHeroMouseLeave = () => {
    if (heroTimeoutRef.current) clearTimeout(heroTimeoutRef.current);
    setPlayHeroTrailer(false);
  };

  const featured = films.find(f => f.featured);
  const others = films.filter(f => f._id !== featured?._id);
  const isInWatchlist = user?.watchlist?.includes(featured?._id || '');
  const heroVideoId = featured?.trailerId || featured?.vimeoId;

  return (
    <div className="pb-20">
      {/* Hero Section */}
      {loading ? (
        <div className="h-[85vh] w-full bg-cinema-900 animate-pulse"></div>
      ) : featured && (
        <section 
          className="relative h-[85vh] w-full overflow-hidden flex items-end animate-in fade-in duration-700 group"
          onMouseEnter={handleHeroMouseEnter}
          onMouseLeave={handleHeroMouseLeave}
        >
          <div className="absolute inset-0 bg-cinema-950">
             {/* Background Video Trailer */}
             {playHeroTrailer && heroVideoId && (
               <div className="absolute inset-0 overflow-hidden animate-in fade-in duration-300 z-0 bg-black">
                 <iframe
                   src={`https://player.vimeo.com/video/${heroVideoId}?autoplay=1&muted=1&loop=1&autopause=0&controls=0&title=0&byline=0&portrait=0`}
                   className="absolute top-1/2 left-1/2 w-[177.77vh] min-w-full min-h-[56.25vw] h-[56.25vw] -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-80"
                   allow="autoplay; fullscreen"
                   title={`${featured.title} Trailer`}
                 />
               </div>
             )}

             {/* Static Image - Stays visible for 1s after hover to cover loading spinner */}
             <img 
               src={featured.thumbnailUrl} 
               alt={featured.title} 
               className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out z-1 ${playHeroTrailer ? 'opacity-0 delay-1000' : 'opacity-60'}`} 
             />

             <div className="absolute inset-0 bg-gradient-to-t from-cinema-950 via-cinema-950/40 to-transparent z-10" />
          </div>

          <div className="relative z-20 max-w-screen-2xl mx-auto px-6 md:px-12 pb-24 w-full">
            <span className="inline-block px-3 py-1 border border-cinema-accent text-cinema-accent text-xs tracking-widest uppercase mb-6 bg-black/20 backdrop-blur-sm">Film of the Day</span>
            <Link to={`/film/${featured._id}`}>
              <h1 className="text-6xl md:text-8xl font-serif text-white mb-4 max-w-4xl leading-tight hover:text-cinema-accent transition-colors cursor-pointer drop-shadow-lg">{featured.title}</h1>
            </Link>
            
            <p className="text-xl text-white mb-8 font-serif italic drop-shadow-md">
               Directed by <Link to={`/director/${featured.directorId}`} className="hover:text-cinema-accent transition-colors underline decoration-white/30 underline-offset-4 hover:decoration-cinema-accent">{featured.director}</Link>
            </p>

            <p className="text-2xl text-cinema-muted mb-10 max-w-2xl font-light drop-shadow-md leading-relaxed">{featured.synopsis}</p>
            <div className="flex space-x-6">
              <Link to={`/watch/${featured._id}`} className="bg-cinema-text text-cinema-950 px-10 py-4 font-bold text-lg hover:bg-white transition-colors tracking-wide">
                Watch Now
              </Link>
              <button 
                onClick={() => handleToggleWatchlist(featured._id)}
                className={`border px-10 py-4 font-medium transition-colors flex items-center tracking-wide ${isInWatchlist ? 'bg-cinema-text text-cinema-950 border-cinema-text' : 'border-cinema-700 text-cinema-text hover:border-cinema-text'}`}
              >
                {isInWatchlist ? <Check className="w-5 h-5 mr-3" /> : <Plus className="w-5 h-5 mr-3" />}
                {isInWatchlist ? 'In List' : 'Add to List'}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Curated Lists */}
      <section className="mt-24 max-w-screen-2xl mx-auto px-6 md:px-12">
        <div className="flex justify-between items-end mb-12 border-b border-cinema-800 pb-6">
          <h2 className="text-4xl font-display tracking-wide text-cinema-text">Now Showing</h2>
          <span className="text-sm text-cinema-muted italic uppercase tracking-wider">Curated by the Editors</span>
        </div>
        
        <div className="flex overflow-x-auto space-x-8 pb-8 no-scrollbar">
          {loading ? (
             [...Array(4)].map((_, i) => <FilmCardSkeleton key={i} />)
          ) : (
             <>
                {others.map(film => (
                  <FilmCard key={film._id} film={film} />
                ))}
                {others.map(film => (
                  <FilmCard key={`dup-${film._id}`} film={film} />
                ))}
             </>
          )}
        </div>
      </section>

      <section className="mt-24 max-w-screen-2xl mx-auto px-6 md:px-12">
        <div className="mb-12 border-b border-cinema-800 pb-6">
          <h2 className="text-4xl font-display tracking-wide text-cinema-text">New Voices: Experimental</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16">
           {loading ? (
              [...Array(3)].map((_, i) => <FilmCardSkeleton key={i} />)
           ) : (
              films.map(film => (
                <FilmCard key={`grid-${film._id}`} film={film} large />
              ))
           )}
        </div>
      </section>
    </div>
  );
};

export default Home;