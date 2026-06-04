import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { IFilm } from '../types';
import { Play } from 'lucide-react';

interface FilmCardProps {
  film: IFilm;
  large?: boolean;
}

const FilmCard: React.FC<FilmCardProps> = ({ film, large = false }) => {
  const [showTrailer, setShowTrailer] = useState(false);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const playbackTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    // Clear any pending timeouts
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    if (playbackTimeoutRef.current) clearTimeout(playbackTimeoutRef.current);
    
    // Set a delay before playing trailer
    hoverTimeoutRef.current = setTimeout(() => {
      setShowTrailer(true);
      
      // Limit playback to 10 seconds
      playbackTimeoutRef.current = setTimeout(() => {
        setShowTrailer(false);
      }, 10000);
    }, 200); // Reduced delay to 200ms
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

  return (
    <div 
      className={`group relative block ${large ? 'w-full' : 'w-72 flex-shrink-0'} transition-transform duration-300`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="relative aspect-video overflow-hidden bg-cinema-900 rounded-md border border-cinema-800 shadow-sm group-hover:shadow-md group-hover:border-cinema-700 transition-all duration-300">
        {/* Static Thumbnail - Always stays visible to prevent black flash during iframe load */}
        <img 
          src={film.thumbnailUrl} 
          alt={film.title} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        
        {/* Trailer Preview (Auto-plays on hover for 10s) */}
        {showTrailer && videoId && (
          <div className="absolute inset-0 animate-in fade-in duration-700 z-10 overflow-hidden pointer-events-none">
             <iframe
               src={`https://player.vimeo.com/video/${videoId}?autoplay=1&muted=1&loop=1&controls=0&title=0&byline=0&portrait=0`}
               className="w-[150%] h-[150%] -ml-[25%] -mt-[25%]" // Zoomed to cover controls/bars
               allow="autoplay; fullscreen"
               title={`${film.title} Trailer`}
             />
          </div>
        )}

        {/* Play Icon Overlay - Appears on hover */}
        <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 z-30 pointer-events-none opacity-0 group-hover:opacity-100`}>
            {/* Using a cleaner play button style without heavy backdrop */}
            <div className="bg-cinema-accent/90 p-3 rounded-full shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-300">
              <Play className="w-6 h-6 text-cinema-950 fill-cinema-950 ml-1" />
            </div>
        </div>

        {/* The Clickable Link Overlay */}
        <Link to={`/film/${film._id}`} className="absolute inset-0 z-40" aria-label={`View ${film.title}`} />
      </div>

      <div className="mt-4 px-1">
        <Link to={`/film/${film._id}`}>
          <h3 className={`font-serif text-cinema-text hover:text-cinema-accent transition-colors truncate ${large ? 'text-2xl' : 'text-lg'}`}>
            {film.title}
          </h3>
        </Link>
        <div className="flex items-center justify-between mt-2">
            <p className="text-cinema-muted text-xs font-light flex items-center gap-2">
              <Link 
                to={`/director/${film.directorId}`} 
                className="hover:text-white transition-colors relative z-10"
              >
                {film.director}
              </Link>
              <span className="w-1 h-1 bg-cinema-700 rounded-full"></span>
              <span>{film.year}</span>
            </p>
            {/* Optional: Genre tag for large cards */}
            {large && film.genre?.[0] && (
               <span className="text-[10px] uppercase tracking-wider text-cinema-600 border border-cinema-800 px-2 py-0.5 rounded-sm">
                 {film.genre[0]}
               </span>
            )}
        </div>
      </div>
    </div>
  );
};

export default FilmCard;