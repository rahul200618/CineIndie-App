import React, { useEffect, useState } from 'react';
import { cineApi, isOfflineError, notifyOfflineMode, isBrowserOffline } from '../services/api';
import { ICollection } from '../types';
import { Loader2 } from 'lucide-react';

const Collections: React.FC = () => {
  const [collections, setCollections] = useState<ICollection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (isBrowserOffline()) {
        notifyOfflineMode();
      }
      try {
        const data = await cineApi.collections.getAll();
        setCollections(data || []);
      } catch (err) {
        if (isOfflineError(err)) {
          notifyOfflineMode();
        } else {
          console.error("Failed to load collections:", err);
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
      <div className="max-w-screen-2xl mx-auto px-6 md:px-12 py-16">
        <h1 className="text-5xl font-display text-cinema-text mb-6">Collections</h1>
        <p className="text-cinema-muted max-w-3xl text-xl mb-16 leading-relaxed">
          Curated collections of films organized by theme, genre, and style. Discover new perspectives and hidden gems from independent filmmakers around the world.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {collections.map(col => (
            <div key={col._id} className="group cursor-pointer">
              <div className="aspect-video bg-cinema-900 relative overflow-hidden mb-5 rounded-sm shadow-lg">
                 <img src={col.thumbnailUrl} alt={col.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-80 group-hover:opacity-100"  referrerPolicy="no-referrer" />
                 <div className="absolute inset-0 bg-gradient-to-t from-cinema-950/90 via-transparent to-transparent" />
                 <span className="absolute bottom-4 left-4 text-xs uppercase tracking-widest text-white/90 font-bold border border-white/20 px-2 py-1 bg-black/30 backdrop-blur-sm">{col.slug}</span>
              </div>
              <h3 className="text-2xl font-serif text-cinema-text group-hover:text-cinema-accent transition-colors mb-2">{col.title}</h3>
              <p className="text-sm text-cinema-muted mb-3 line-clamp-2 leading-relaxed">{col.description}</p>
              <span className="text-xs text-cinema-600 uppercase tracking-wide font-semibold">{col.filmCount} films</span>
            </div>
          ))}
        </div>

        {/* Suggestion Banner */}
        <div className="mt-32 bg-rose-50/5 border border-rose-50/10 p-16 text-center rounded-sm">
          <h2 className="text-4xl font-serif text-cinema-text mb-6">Suggest a Collection</h2>
          <p className="text-cinema-muted mb-10 max-w-2xl mx-auto text-lg">
            Have an idea for a film collection? We'd love to hear from our community curators.
          </p>
          <button className="bg-cinema-text text-cinema-950 font-bold px-10 py-4 hover:bg-white transition-colors uppercase tracking-widest text-sm">
             Contact Curators
          </button>
        </div>
      </div>
    </div>
  );
};

export default Collections;