import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/mockDb';
import { IFilm } from '../types';
import { X, Loader2, Heart, RotateCcw } from 'lucide-react';
import DonationModal from '../components/DonationModal';

// Declare global Vimeo object
declare global {
  interface Window {
    Vimeo: any;
  }
}

const Player: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [film, setFilm] = useState<IFilm | null>(null);
  const [loading, setLoading] = useState(true);
  const [ended, setEnded] = useState(false);
  const [isDonationOpen, setIsDonationOpen] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const fetchFilm = async () => {
      if (id) {
        const data = await api.films.getById(id);
        setFilm(data || null);
      }
      setLoading(false);
    };
    fetchFilm();
  }, [id]);

  useEffect(() => {
    // Initialize Vimeo Player when iframe and film are ready
    if (!loading && film && iframeRef.current && window.Vimeo) {
        const player = new window.Vimeo.Player(iframeRef.current);
        
        player.on('ended', () => {
            setEnded(true);
        });

        // Optional: track play to hide overlay if they replay
        player.on('play', () => {
            setEnded(false);
        });

        return () => {
            player.off('ended');
            player.off('play');
        };
    }
  }, [loading, film]);

  const handleReplay = () => {
      if (iframeRef.current && window.Vimeo) {
          const player = new window.Vimeo.Player(iframeRef.current);
          player.play();
          setEnded(false);
      }
  };

  if (loading) {
    return (
      <div className="h-screen w-full bg-black flex items-center justify-center">
        <Loader2 className="animate-spin text-white w-8 h-8" />
      </div>
    );
  }

  if (!film) {
    return (
      <div className="h-screen w-full bg-black flex items-center justify-center text-white">
        Film not found.
        <button onClick={() => navigate('/')} className="ml-4 text-cinema-accent hover:underline">Go Home</button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col h-screen w-screen">
      {/* Header/Controls */}
      <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start z-20 pointer-events-none">
        <div className="pointer-events-auto bg-black/50 backdrop-blur-md p-4 rounded-sm border border-white/10 transition-opacity duration-300 hover:opacity-100 opacity-0 group-hover:opacity-100">
           <h1 className="text-white font-serif text-xl">{film.title}</h1>
           <p className="text-gray-300 text-sm mt-1">{film.director} • {film.year}</p>
        </div>
        <button 
          onClick={() => navigate(-1)}
          className="pointer-events-auto p-3 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition-colors text-white border border-white/10 group"
        >
          <X className="w-6 h-6 group-hover:scale-110 transition-transform" />
        </button>
      </div>

      {/* End Screen Overlay */}
      {ended && (
          <div className="absolute inset-0 z-30 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in duration-700">
              <div className="text-center max-w-lg px-6">
                  <h2 className="text-3xl md:text-5xl font-serif text-white mb-6">{film.title}</h2>
                  <p className="text-cinema-muted text-lg mb-8">Directed by {film.director}</p>
                  
                  <div className="bg-cinema-900 border border-cinema-800 p-8 rounded-sm mb-8">
                      <p className="text-white mb-6 font-serif text-xl italic">
                          "Independent cinema relies on the support of viewers like you."
                      </p>
                      <button 
                        onClick={() => setIsDonationOpen(true)}
                        className="bg-cinema-accent text-cinema-950 font-bold px-8 py-3 rounded-sm hover:bg-white transition-colors flex items-center justify-center mx-auto"
                      >
                          <Heart className="w-5 h-5 mr-2 fill-current" />
                          Support the Filmmaker
                      </button>
                  </div>

                  <div className="flex gap-6 justify-center">
                      <button onClick={handleReplay} className="flex items-center text-cinema-muted hover:text-white transition-colors">
                          <RotateCcw className="w-4 h-4 mr-2" /> Watch Again
                      </button>
                      <button onClick={() => navigate('/')} className="flex items-center text-cinema-muted hover:text-white transition-colors">
                          Back to Home
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* Video Player */}
      <div className="flex-grow relative w-full h-full bg-black">
        <iframe
          ref={iframeRef}
          src={`https://player.vimeo.com/video/${film.vimeoId}?autoplay=1&title=0&byline=0&portrait=0`}
          className="absolute inset-0 w-full h-full"
          frameBorder="0"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          title={film.title}
        ></iframe>
      </div>

      {isDonationOpen && (
        <DonationModal 
          onClose={() => setIsDonationOpen(false)} 
          filmId={film._id} 
          filmTitle={film.title}
          directorName={film.director}
        />
      )}
    </div>
  );
};

export default Player;