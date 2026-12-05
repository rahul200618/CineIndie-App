import React, { useEffect, useState, useRef } from 'react';
import { cineApi, isOfflineError, notifyOfflineMode, isBrowserOffline } from '../services/api';
import { IFilm, UserRole } from '../types';
import FilmCard from '../components/FilmCard';
import { Plus, Check, Film, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, useToast } from '../App';
import { FilmCardSkeleton } from '../components/Skeleton';
import SEO from '../components/SEO';
import { generateForYouFeed } from '../services/genAiService';
import { FILMS, seedDatabase } from '../services/seeder';
import { motion, AnimatePresence } from 'motion/react';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const Home: React.FC = () => {
  const [films, setFilms] = useState<IFilm[]>([]);
  const [recommended, setRecommended] = useState<IFilm[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const [lastDoc, setLastDoc] = useState<any>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Hero Trailer State
  const [playHeroTrailer, setPlayHeroTrailer] = useState(false);
  const heroTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    document.title = "CineIndie | Curated Independent Cinema";
    const fetchFilms = async () => {
      if (isBrowserOffline()) {
        notifyOfflineMode();
      }
      try {
        let resp = await cineApi.films.getApproved(null, 10);
        let data = resp.data;
        let pagedLastDoc = resp.lastDoc;
        
        // Auto-seed the database if it's completely empty and online
        if ((!data || data.length === 0) && user && user.role === UserRole.ADMIN && !isBrowserOffline()) {
           setLoading(true);
           try {
              await seedDatabase();
              resp = await cineApi.films.getApproved(null, 10);
              data = resp.data;
              pagedLastDoc = resp.lastDoc;
           } catch (seedErr) {
              if (isOfflineError(seedErr)) {
                notifyOfflineMode();
              } else {
                console.error("Auto-seeding failed. Please ensure you have admin access or firestore rules are correct.", seedErr);
              }
           }
        }

        if (data && data.length > 0) {
          setFilms(data as IFilm[]);
          setLastDoc(pagedLastDoc);
          setHasMore(data.length === 10);
          
          if (user && user.watchlist && user.watchlist.length > 0 && !isBrowserOffline()) {
            setLoadingRecommendations(true);
            const recommendedIds = await generateForYouFeed(user.watchlist, data);
            const rFilms = data.filter((f: any) => recommendedIds.includes(f._id));
            setRecommended(rFilms as IFilm[]);
            setLoadingRecommendations(false);
          }
        } else {
          setHasMore(false);
        }
      } catch (err) {
        if (isOfflineError(err)) {
          notifyOfflineMode();
        } else {
          console.error("Failed to load films:", err);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchFilms();
  }, [user]);

  const loadMoreFilms = async () => {
    if (!lastDoc || !hasMore || loadingMore) return;
    if (isBrowserOffline()) {
      notifyOfflineMode();
      return;
    }
    setLoadingMore(true);
    try {
      const resp = await cineApi.films.getApproved(lastDoc, 10);
      const newFilms = resp.data as IFilm[];
      
      if (newFilms.length > 0) {
        setFilms(prev => [...prev, ...newFilms]);
        setLastDoc(resp.lastDoc);
        setHasMore(newFilms.length === 10);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      if (isOfflineError(err)) {
        notifyOfflineMode();
      } else {
        console.error("Failed to load more films:", err);
      }
    } finally {
      setLoadingMore(false);
    }
  };

  const handleToggleWatchlist = async (filmId: string) => {
    if (!user) {
        showToast("Please sign in to create a watchlist", "info");
        navigate('/login');
        return;
    }
    if (isBrowserOffline()) {
        notifyOfflineMode("Offline Mode: Watchlist changes require an active connection.");
        return;
    }
    try {
       const newList = await cineApi.users.toggleWatchlist(user._id, filmId) as string[];
       await refreshUser();
       
       const isAdded = newList.includes(filmId);
       showToast(isAdded ? "Added to watchlist" : "Removed from watchlist", "success");
    } catch (err) {
       if (isOfflineError(err)) {
         notifyOfflineMode();
       } else {
         console.error("Watchlist error:", err);
         showToast("Could not update watchlist.", "error");
       }
    }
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

  const featured = films.find(f => f.featured) || films[0];
  const others = films.filter(f => f._id !== featured?._id);
  const isInWatchlist = user?.watchlist?.includes(featured?._id || '');
  const heroVideoId = featured?.trailerId || featured?.vimeoId;

  if (!loading && films.length === 0) {
    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center text-center px-6">
        <Film className="w-16 h-16 text-cinema-800 mb-6" />
        <h1 className="text-4xl font-serif text-white mb-4">The screen is currently dark.</h1>
        <p className="text-cinema-muted max-w-md mx-auto mb-10 text-lg">
          Our independent film repository is preparing for its next showcase. Please check back soon as we curate new voices in cinema.
        </p>
        {user?.role === UserRole.ADMIN && (
          <div className="p-8 border border-cinema-accent/30 bg-cinema-accent/5 max-w-lg">
             <p className="text-cinema-accent uppercase tracking-widest text-xs font-bold mb-4">Admin Notice</p>
             <p className="text-sm text-cinema-text mb-6">The database is currently empty. Please initialize the repository with curated content from the dashboard.</p>
             <Link to="/admin" className="inline-block bg-cinema-accent text-black px-8 py-3 text-sm font-bold uppercase tracking-widest hover:bg-white transition-colors">
               Go to Studio Control
             </Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pb-20"
    >
      <SEO 
        title="Home" 
        description="Discover the best independent films from curated directors around the world." 
      />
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
             {playHeroTrailer && (
               <motion.div 
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 exit={{ opacity: 0 }}
                 transition={{ duration: 0.2 }}
                 className="absolute inset-0 overflow-hidden z-0 bg-black"
               >
                 {featured.heroVideoUrl ? (
                   <video 
                     className="absolute top-1/2 left-1/2 min-w-full min-h-full w-auto h-auto -translate-x-1/2 -translate-y-1/2 object-cover opacity-60 mix-blend-screen pointer-events-none"
                     src={featured.heroVideoUrl}
                     autoPlay
                     loop
                     muted
                     playsInline
                   />
                 ) : heroVideoId ? (
                   <iframe
                     src={`https://player.vimeo.com/video/${heroVideoId}?autoplay=1&muted=1&loop=1&autopause=0&controls=0&title=0&byline=0&portrait=0`}
                     className="absolute top-1/2 left-1/2 w-[177.77vh] min-w-full min-h-[56.25vw] h-[56.25vw] -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-60 mix-blend-screen"
                     allow="autoplay; fullscreen"
                     title={`${featured.title} Trailer`}
                   />
                 ) : null}
               </motion.div>
             )}

             {/* Static Image - Stays visible for 1s after hover to cover loading spinner */}
             <img 
               src={featured.thumbnailUrl.includes('unsplash.com') ? featured.thumbnailUrl.replace(/w=\d+/, 'w=2000') + '&q=80' : featured.thumbnailUrl} 
               alt={featured.title} 
               referrerPolicy="no-referrer"
               onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=2000' }}
               className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ease-in-out z-1 ${playHeroTrailer ? 'opacity-0 delay-100' : 'opacity-60'}`} 
             />

             <div className="absolute inset-0 bg-gradient-to-t from-cinema-950 via-cinema-950/40 to-transparent z-10" />
             
             {/* Extra subtle cinematic vignette */}
             <div className="absolute inset-0 bg-radial-gradient from-transparent to-cinema-950/80 z-10 pointer-events-none" />
          </div>

          <div className="relative z-20 max-w-screen-2xl mx-auto px-6 md:px-12 pb-24 w-full">
            <motion.span 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-block px-3 py-1 border border-cinema-accent text-cinema-accent text-xs tracking-widest uppercase mb-6 bg-black/20 backdrop-blur-sm"
            >
              Film of the Day
            </motion.span>
            
            <Link to={`/film/${featured._id}`}>
              <motion.h1 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-serif text-white mb-4 max-w-4xl leading-tight hover:text-white/80 transition-colors cursor-pointer drop-shadow-2xl"
              >
                {featured.title}
              </motion.h1>
            </Link>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-lg md:text-xl text-white/90 mb-8 font-serif italic drop-shadow-md"
            >
               Directed by <Link to={`/director/${typeof featured.directorId === 'string' ? featured.directorId : featured.directorId?._id}`} className="hover:text-cinema-accent transition-colors underline decoration-white/30 underline-offset-4 hover:decoration-cinema-accent">
                 {typeof featured.directorId === 'object' ? (featured.directorId as any).name : featured.director}
               </Link>
            </motion.p>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-lg md:text-2xl text-white/60 mb-10 max-w-2xl font-light drop-shadow-md leading-relaxed line-clamp-3 md:line-clamp-none"
            >
              {featured.synopsis}
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 sm:space-x-6"
            >
              <Link to={`/watch/${featured._id}`} className="bg-white text-black px-10 py-4 font-bold text-center text-lg hover:bg-white/90 transition-colors tracking-wide">
                Watch Now
              </Link>
              <button 
                onClick={() => handleToggleWatchlist(featured._id)}
                className={`border px-10 py-4 font-medium transition-colors flex items-center justify-center tracking-wide backdrop-blur-sm ${isInWatchlist ? 'bg-white/10 text-white border-white' : 'border-white/30 text-white hover:border-white hover:bg-white/5'}`}
              >
                {isInWatchlist ? <Check className="w-5 h-5 mr-3" /> : <Plus className="w-5 h-5 mr-3" />}
                {isInWatchlist ? 'In List' : 'Add to List'}
              </button>
            </motion.div>
          </div>
        </section>
      )}

      {/* Curated Lists */}
      {user && (loadingRecommendations || recommended.length > 0) && (
        <section className="mt-24 max-w-screen-2xl mx-auto px-6 md:px-12">
          <div className="flex justify-between items-end mb-12 border-b border-cinema-800 pb-6">
            <h2 className="text-4xl font-display tracking-wide text-cinema-text flex items-center">
              <Sparkles className="w-8 h-8 mr-4 text-cinema-accent" /> Recommended for You
            </h2>
            <span className="text-sm text-cinema-muted italic uppercase tracking-wider hidden sm:block">Based on your watchlist</span>
          </div>
          
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16"
          >
            {loadingRecommendations ? (
               [...Array(3)].map((_, i) => <FilmCardSkeleton key={i} />)
            ) : (
               recommended.map(film => (
                 <FilmCard key={`rec-${film._id}`} film={film} large />
               ))
            )}
          </motion.div>
        </section>
      )}

      <section className="mt-24 max-w-screen-2xl mx-auto px-6 md:px-12">
        <div className="flex justify-between items-end mb-12 border-b border-cinema-800 pb-6">
          <h2 className="text-4xl font-display tracking-wide text-cinema-text">Now Showing</h2>
          <span className="text-sm text-cinema-muted italic uppercase tracking-wider">Curated by the Editors</span>
        </div>
        
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
          className="flex overflow-x-auto space-x-8 pb-8 no-scrollbar"
        >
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
        </motion.div>
      </section>

      <section className="mt-24 max-w-screen-2xl mx-auto px-6 md:px-12">
        <div className="mb-12 border-b border-cinema-800 pb-6 text-center lg:text-left">
          <h2 className="text-4xl font-display tracking-wide text-cinema-text">Explore the Arthouse</h2>
        </div>
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16"
        >
           {loading ? (
              [...Array(6)].map((_, i) => <FilmCardSkeleton key={i} />)
           ) : (
              films.map(film => (
                <FilmCard key={`grid-${film._id}`} film={film} large />
              ))
           )}
        </motion.div>
        
        {hasMore && (
           <div className="mt-16 flex justify-center pb-16">
             <button 
               onClick={loadMoreFilms} 
               disabled={loadingMore}
               className="px-8 py-4 bg-cinema-900 border border-cinema-700 text-cinema-accent hover:bg-cinema-800 transition-colors uppercase tracking-[0.2em] text-xs font-bold disabled:opacity-50"
             >
               {loadingMore ? 'Loading...' : 'Load More Experiences'}
             </button>
           </div>
        )}
      </section>
    </motion.div>
  );
};

export default Home;