import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { cineApi, isOfflineError, notifyOfflineMode, isBrowserOffline } from '../services/api';
import { IFilm } from '../types';
import FilmCard from '../components/FilmCard';
import { Loader2, Globe, Instagram, Film as FilmIcon, ArrowDownUp, Heart, Star } from 'lucide-react';
import SubscriptionModal from '../components/SubscriptionModal';

const DirectorProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [director, setDirector] = useState<any | null>(null);
  const [films, setFilms] = useState<IFilm[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [curatedFilms, setCuratedFilms] = useState<IFilm[]>([]);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (id) {
        if (isBrowserOffline()) {
          notifyOfflineMode();
        }
        try {
          const dirData = await cineApi.directors.getById(id);
          setDirector(dirData);
          
          const allFilmsRes = await cineApi.films.getApproved();
          const allFilms = Array.isArray(allFilmsRes) ? allFilmsRes : (allFilmsRes?.data || []);
          const directorFilms = allFilms.filter((f: any) => f.directorId === id || f.directorId?._id === id);
          setFilms(directorFilms as IFilm[]);

          // Find some curated films (featured ones that aren't by this director)
          setCuratedFilms(allFilms.filter((f: any) => f.featured && f.directorId !== id).slice(0, 4) as IFilm[]);
        } catch (err) {
          if (isOfflineError(err)) {
            notifyOfflineMode();
          } else {
            console.error("Error fetching director data:", err);
          }
        }
      }
      setLoading(false);
    };
    fetchData();
  }, [id]);

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-cinema-accent" /></div>;
  if (!director) return <div className="h-screen flex items-center justify-center text-cinema-muted">Director not found.</div>;

  const sortedFilms = [...films].sort((a, b) => {
    return sortOrder === 'asc' ? a.year - b.year : b.year - a.year;
  });

  return (
    <div className="min-h-screen pb-20">
       <div className="relative pt-24 pb-16 bg-cinema-900 border-b border-cinema-800">
          <div className="max-w-5xl mx-auto px-6 text-center">
            <div className="w-40 h-40 mx-auto rounded-full overflow-hidden border-2 border-cinema-accent mb-8 shadow-2xl">
              <img 
                src={director.photoUrl || 'https://i.pravatar.cc/150?u=def'} 
                alt={director.name} 
                className="w-full h-full object-cover"
               referrerPolicy="no-referrer" />
            </div>
            <h1 className="text-5xl font-display text-cinema-text mb-3 tracking-wide">{director.name}</h1>
            <span className="text-cinema-accent text-sm tracking-[0.2em] uppercase font-bold">Director</span>
            
            {director.bio && (
              <div className="mt-10 max-w-3xl mx-auto">
                <p className="text-xl text-cinema-muted font-serif leading-relaxed italic">
                  "{director.bio}"
                </p>
              </div>
            )}

            {/* Social Links */}
            {director.socialLinks && (
              <div className="flex justify-center gap-8 mt-6">
                {director.socialLinks.website && (
                  <a href={director.socialLinks.website} target="_blank" rel="noopener noreferrer" className="text-cinema-muted hover:text-white transition-colors">
                    <Globe className="w-6 h-6" />
                  </a>
                )}
                {director.socialLinks.instagram && (
                  <a href={director.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="text-cinema-muted hover:text-white transition-colors">
                    <Instagram className="w-6 h-6" />
                  </a>
                )}
                {director.socialLinks.imdb && (
                  <a href={director.socialLinks.imdb} target="_blank" rel="noopener noreferrer" className="text-cinema-muted hover:text-white transition-colors flex items-center text-xs font-bold border border-cinema-muted px-2 py-0.5 rounded hover:border-white">
                    IMDb
                  </a>
                )}
              </div>
            )}

            <div className="mt-10 flex justify-center">
                <button 
                  onClick={() => setIsSubscriptionModalOpen(true)}
                  className="bg-cinema-accent text-cinema-950 font-bold px-8 py-3 uppercase tracking-widest text-sm hover:bg-white transition-colors flex items-center shadow-lg"
                >
                  <Star className="w-4 h-4 mr-2" />
                  Become a Patron
                </button>
            </div>
          </div>
       </div>

       {isSubscriptionModalOpen && (
           <SubscriptionModal directorName={director.name} onClose={() => setIsSubscriptionModalOpen(false)} />
       )}

       {/* Filmography Section */}
       <div id="filmography" className="max-w-screen-2xl mx-auto px-6 md:px-12 py-20">
         <div className="flex flex-col sm:flex-row justify-between items-end mb-12 border-b border-cinema-800 pb-6 gap-6">
            <div className="flex items-baseline">
                <h2 className="text-4xl font-display tracking-wide text-cinema-text">Filmography</h2>
                <span className="ml-6 text-base text-cinema-muted">{films.length} Films</span>
            </div>
            
            {/* Sort Controls */}
            {films.length > 0 && (
                <div className="flex items-center space-x-4 text-sm">
                    <span className="text-cinema-muted flex items-center gap-2">
                        <ArrowDownUp className="w-4 h-4" /> Sort by Year:
                    </span>
                    <button 
                        onClick={() => setSortOrder('desc')}
                        className={`px-4 py-1.5 border rounded-sm transition-colors ${sortOrder === 'desc' ? 'border-cinema-accent text-cinema-accent bg-cinema-900' : 'border-cinema-800 text-cinema-muted hover:border-cinema-600'}`}
                    >
                        Newest First
                    </button>
                    <button 
                        onClick={() => setSortOrder('asc')}
                        className={`px-4 py-1.5 border rounded-sm transition-colors ${sortOrder === 'asc' ? 'border-cinema-accent text-cinema-accent bg-cinema-900' : 'border-cinema-800 text-cinema-muted hover:border-cinema-600'}`}
                    >
                        Oldest First
                    </button>
                </div>
            )}
         </div>

         {sortedFilms.length > 0 ? (
           <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-12">
             {sortedFilms.map(film => (
               <FilmCard key={film._id} film={film} />
             ))}
           </div>
         ) : (
           <div className="text-center py-20 text-cinema-muted border border-dashed border-cinema-800 rounded-sm">
             <p className="text-lg">No films found for this director yet.</p>
           </div>
         )}
       </div>

       {/* Curated Picks Section */}
       {curatedFilms.length > 0 && (
         <div className="bg-cinema-900 py-20 border-t border-cinema-800">
            <div className="max-w-screen-2xl mx-auto px-6 md:px-12">
                <div className="mb-12 border-b border-cinema-800 pb-6 flex items-center">
                    <Heart className="w-6 h-6 text-cinema-accent mr-4" />
                    <h2 className="text-3xl font-display tracking-wide text-cinema-text">Director's Picks</h2>
                    <span className="ml-6 text-base text-cinema-muted italic">Films recommended by {director.name}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-12">
                    {curatedFilms.map(film => (
                        <FilmCard key={film._id} film={film} />
                    ))}
                </div>
            </div>
         </div>
       )}
    </div>
  );
};

export default DirectorProfile;