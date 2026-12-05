import React, { useEffect, useState } from 'react';
import { cineApi, isOfflineError, notifyOfflineMode, isBrowserOffline } from '../services/api';
import { IFilm } from '../types';
import FilmCard from '../components/FilmCard';
import { Loader2, GraduationCap } from 'lucide-react';
import { useToast } from '../App';

const Workshops: React.FC = () => {
  const [workshops, setWorkshops] = useState<IFilm[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const fetch = async () => {
      if (isBrowserOffline()) {
        notifyOfflineMode();
      }
      try {
        const data = await cineApi.films.getWorkshops();
        setWorkshops((data as any) || []);
      } catch (err) {
        if (isOfflineError(err)) {
          notifyOfflineMode();
        } else {
          showToast('Failed to load workshops', 'error');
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
      <div className="bg-cinema-900 border-b border-cinema-800 pt-24 pb-16">
          <div className="max-w-screen-2xl mx-auto px-6 md:px-12 text-center">
              <div className="w-20 h-20 bg-cinema-800 rounded-full flex items-center justify-center mx-auto mb-8 text-cinema-accent shadow-xl border border-cinema-700">
                  <GraduationCap className="w-10 h-10" />
              </div>
              <h1 className="text-5xl font-display text-cinema-text mb-6">Cinema Workshops</h1>
              <p className="text-2xl text-cinema-muted max-w-3xl mx-auto font-light leading-relaxed">
                  Masterclasses, technical breakdowns, and career advice from working independent filmmakers.
              </p>
          </div>
      </div>

      <div className="max-w-screen-2xl mx-auto px-6 md:px-12 py-20">
          {workshops.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                  {workshops.map(w => (
                      <FilmCard key={w._id} film={w} large />
                  ))}
              </div>
          ) : (
              <div className="text-center py-24 border border-dashed border-cinema-800 rounded-sm">
                  <p className="text-cinema-muted text-lg">No workshops available at the moment. Check back soon.</p>
              </div>
          )}
      </div>

      <div className="max-w-screen-2xl mx-auto px-6 md:px-12">
          <div className="bg-gradient-to-r from-cinema-900 to-cinema-800 p-12 rounded-sm border border-cinema-700 flex flex-col md:flex-row items-center justify-between gap-12 shadow-2xl">
              <div>
                  <h3 className="text-3xl font-serif text-cinema-text mb-3">Are you an educator or experienced filmmaker?</h3>
                  <p className="text-cinema-muted text-lg">Share your knowledge with the next generation of indie creators.</p>
              </div>
              <button className="bg-cinema-text text-cinema-950 font-bold px-10 py-4 hover:bg-white transition-colors uppercase tracking-widest text-sm whitespace-nowrap">
                  Submit a Workshop
              </button>
          </div>
      </div>
    </div>
  );
};

export default Workshops;