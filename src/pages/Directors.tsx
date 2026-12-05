import React, { useEffect, useState } from 'react';
import { cineApi, isOfflineError, notifyOfflineMode, isBrowserOffline } from '../services/api';
import { Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const Directors: React.FC = () => {
  const [directors, setDirectors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (isBrowserOffline()) {
        notifyOfflineMode();
      }
      try {
        const data = await cineApi.directors.getAll();
        setDirectors(data || []);
      } catch (err) {
        if (isOfflineError(err)) {
          notifyOfflineMode();
        } else {
          console.error("Failed to load directors:", err);
        }
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-cinema-accent" /></div>;

  return (
    <div className="min-h-screen bg-cinema-950 pb-20">
      <div className="pt-32 pb-20 px-6 max-w-5xl mx-auto text-center">
         <h1 className="text-5xl md:text-6xl font-display text-cinema-text mb-8">Our Directors</h1>
         <p className="text-xl text-cinema-muted leading-relaxed max-w-3xl mx-auto">
            Meet the visionaries behind the lens. Discover their stories, philosophies, and curated works in our exclusive directory.
         </p>
      </div>

      <div className="max-w-screen-2xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {directors.map(director => (
          <Link key={director._id} to={`/director/${director._id}`} className="group bg-cinema-900 border border-cinema-800 p-10 flex flex-col items-center text-center hover:border-cinema-accent transition-colors rounded-sm">
            <div className="w-40 h-40 rounded-full overflow-hidden mb-8 border-2 border-cinema-700 group-hover:border-cinema-accent transition-colors shadow-lg">
               <img src={director.photoUrl || 'https://i.pravatar.cc/150'} alt={director.name} className="w-full h-full object-cover"  referrerPolicy="no-referrer" />
            </div>
            <h3 className="text-3xl font-serif text-white mb-3 group-hover:text-cinema-accent transition-colors">{director.name}</h3>
            <p className="text-cinema-muted text-base line-clamp-3 mb-8 px-4 leading-relaxed">{director.bio || "Filmmaker"}</p>
            <span className="mt-auto text-xs uppercase tracking-widest text-cinema-500 group-hover:text-white transition-colors border border-cinema-800 group-hover:border-white px-6 py-2 rounded-sm">View Profile</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Directors;