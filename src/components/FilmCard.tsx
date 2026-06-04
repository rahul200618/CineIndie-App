import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { IFilm } from '../types';
import { Play, Heart } from 'lucide-react';
import { useAuth, useToast } from '../App';
import { cineApi } from '../services/api';
import { motion } from 'motion/react';

interface FilmCardProps {
  film: IFilm;
  large?: boolean;
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
};

const FilmCard: React.FC<FilmCardProps> = ({ film, large = false }) => {
  const [showTrailer, setShowTrailer] = useState(false);
  const { user } = useAuth();
  const { showToast } = useToast();
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const playbackTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (user) {
      cineApi.users.getWatchlist(user.uid).then(list => {
        setIsInWatchlist(list.includes(film._id));
      });
    }
  }, [user, film._id]);

  const toggleWatchlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      showToast("Please login to save films.", "info");
      return;
    }
    try {
      const newList = await cineApi.users.toggleWatchlist(user.uid, film._id);
      setIsInWatchlist(newList.includes(film._id));
      showToast(newList.includes(film._id) ? "Added to watchlist" : "Removed from watchlist", "success");
    } catch (err) {
      console.error(err);
    }
  };

  const handleMouseEnter = () => {
    // Clear any pending timeouts
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    if (playbackTimeoutRef.current) clearTimeout(playbackTimeoutRef.current);
    
    hoverTimeoutRef.current = setTimeout(() => {
      setShowTrailer(true);
      // Limit playback to a 10s snipper limit to save bandwidth if they hover infinitely
      playbackTimeoutRef.current = setTimeout(() => {
        setShowTrailer(false);
      }, 10000);
    }, 50); // 50ms delay to prevent flashing on fast mouse movement
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    if (playbackTimeoutRef.current) clearTimeout(playbackTimeoutRef.current);
    setShowTrailer(false);
  };

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
      if (playbackTimeoutRef.current) clearTimeout(playbackTimeoutRef.current);
    };
  }, []);

  const videoId = film.trailerId || film.vimeoId;
  const directorIdStr = typeof film.directorId === 'string' ? film.directorId : film.directorId?._id;
  const directorName = typeof film.directorId === 'object' ? film.directorId?.name : film.director;

  const optimizedImageUrl = film.thumbnailUrl.includes('unsplash.com') 
    ? film.thumbnailUrl.replace(/w=\d+/, large ? 'w=1200' : 'w=800') + '&q=70'
    : film.thumbnailUrl;

  return (
    <motion.div 
      variants={itemVariants}
      className={`group relative block ${large ? 'w-full' : 'w-72 flex-shrink-0'}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="relative aspect-video overflow-hidden bg-black rounded-md shadow-sm group-hover:shadow-xl transition-all duration-500">
        {/* Static Thumbnail */}
        <motion.img 
          src={optimizedImageUrl} 
          alt={film.title} 
          referrerPolicy="no-referrer"
          onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=800' }}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        
        {/* Trailer Preview Backdrop/Darkening */}
        <div className={`absolute inset-0 bg-black/40 mix-blend-multiply opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>

        {/* Video Preview */}
        {showTrailer && (
           <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             exit={{ opacity: 0 }}
             transition={{ duration: 0.2 }}
             className="absolute inset-0 z-10 overflow-hidden pointer-events-none"
           >
             {film.videoSnippetUrl ? (
                <video 
                   src={film.videoSnippetUrl}
                   autoPlay 
                   muted 
                   loop 
                   playsInline
                   className="w-full h-full object-cover"
                />
             ) : (
                <iframe
                  src={`https://player.vimeo.com/video/${videoId}?autoplay=1&muted=1&loop=1&controls=0&title=0&byline=0&portrait=0`}
                  className="w-[150%] h-[150%] -ml-[25%] -mt-[25%] opacity-90 mix-blend-screen" 
                  allow="autoplay; fullscreen"
                  title={`${film.title} Trailer`}
                />
             )}
           </motion.div>
        )}

        {/* Play Icon Overlay */}
        <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 z-30 pointer-events-none opacity-0 group-hover:opacity-100`}>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-4 rounded-full shadow-2xl transform scale-90 group-hover:scale-100 transition-transform duration-500">
              <Play className="w-5 h-5 text-white fill-white ml-0.5" />
            </div>
        </div>

        {/* Watchlist Toggle */}
        <button 
          onClick={toggleWatchlist}
          className={`absolute top-3 right-3 z-50 p-2 rounded-full transition-all duration-300 opacity-0 group-hover:opacity-100 ${isInWatchlist ? 'bg-cinema-accent text-cinema-950' : 'bg-black/40 backdrop-blur-sm text-white hover:bg-black/60'}`}
        >
          <Heart className={`w-4 h-4 ${isInWatchlist ? 'fill-current' : ''}`} />
        </button>

        {/* The Clickable Link Overlay */}
        <Link to={`/film/${film._id}`} className="absolute inset-0 z-40" aria-label={`View ${film.title}`} />
      </div>

      <div className="mt-4 px-1 pb-1">
        <Link to={`/film/${film._id}`}>
          <h3 className={`font-serif text-white/90 hover:text-white transition-colors truncate ${large ? 'text-xl' : 'text-base font-medium'}`}>
            {film.title}
          </h3>
        </Link>
        <div className="flex items-center justify-between mt-1">
            <p className="text-white/50 text-xs font-light flex items-center gap-2">
              <Link 
                to={`/director/${directorIdStr}`} 
                className="hover:text-white/80 transition-colors relative z-10"
              >
                {directorName}
              </Link>
              <span className="w-1 h-1 bg-white/20 rounded-full"></span>
              <span>{film.year}</span>
            </p>
            {large && film.genre?.[0] && (
               <span className="text-[9px] uppercase tracking-wider text-white/40 border border-white/10 px-2 py-0.5 rounded-sm">
                 {film.genre[0]}
               </span>
            )}
        </div>
      </div>
    </motion.div>
  );
};

export default FilmCard;