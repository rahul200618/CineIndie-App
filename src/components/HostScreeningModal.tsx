import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, MapPin, Clock, Users, ShieldCheck, Film } from 'lucide-react';
import { useAuth, useToast } from '../App';
import { cineApi } from '../services/api';
import { IFilm } from '../types';

interface HostScreeningModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
}

const HostScreeningModal: React.FC<HostScreeningModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [films, setFilms] = useState<IFilm[]>([]);
  const [formData, setFormData] = useState({
    city: '',
    venue: '',
    date: '',
    time: '',
    capacity: 20,
    price: 10,
    filmId: ''
  });

  useEffect(() => {
    const fetchFilms = async () => {
      try {
        const data = await cineApi.films.getApproved();
        if (data) {
          // Only allow hosting for approved films
          setFilms(data as IFilm[]);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchFilms();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.filmId) {
      showToast("Please select a film to screen.", "error");
      return;
    }
    setLoading(true);
    try {
      const selectedFilm = films.find(f => f._id === formData.filmId);
      await onSubmit({
        ...formData,
        filmTitle: selectedFilm?.title || 'Selected Film',
        thumbnailUrl: selectedFilm?.thumbnailUrl || '',
        hostId: user?._id || user?.uid // Consistency
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-cinema-950/80 backdrop-blur-md"
          />
          
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="relative w-full max-w-xl bg-cinema-900 border border-cinema-800 rounded-2xl p-8 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
          >
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 text-cinema-muted hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="mb-8">
              <h2 className="text-3xl font-display font-bold text-cinema-text mb-2">Host a Screening</h2>
              <p className="text-cinema-muted text-sm">Organize a community screening and earn from every ticket sold.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-widest text-cinema-muted">Select Film</label>
                <div className="relative">
                  <Film className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cinema-600" />
                  <select 
                    required
                    className="w-full bg-cinema-950 border border-cinema-800 rounded-lg py-2 pl-10 pr-4 text-white focus:border-cinema-accent outline-none appearance-none"
                    value={formData.filmId}
                    onChange={(e) => setFormData({...formData, filmId: e.target.value})}
                  >
                    <option value="">Choose a film...</option>
                    {films.map(film => (
                      <option key={film._id} value={film._id}>{film.title}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-cinema-muted">City</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cinema-600" />
                    <input 
                      required
                      className="w-full bg-cinema-950 border border-cinema-800 rounded-lg py-2 pl-10 pr-4 text-white focus:border-cinema-accent outline-none"
                      placeholder="e.g. Mumbai"
                      value={formData.city}
                      onChange={(e) => setFormData({...formData, city: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-cinema-muted">Venue Name</label>
                  <input 
                    required
                    className="w-full bg-cinema-950 border border-cinema-800 rounded-lg p-2 text-white focus:border-cinema-accent outline-none"
                    placeholder="e.g. Collective Space"
                    value={formData.venue}
                    onChange={(e) => setFormData({...formData, venue: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-cinema-muted">Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cinema-600" />
                    <input 
                      type="date"
                      required
                      className="w-full bg-cinema-950 border border-cinema-800 rounded-lg py-2 pl-10 pr-4 text-white focus:border-cinema-accent outline-none"
                      value={formData.date}
                      onChange={(e) => setFormData({...formData, date: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-cinema-muted">Start Time</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cinema-600" />
                    <input 
                      type="time"
                      required
                      className="w-full bg-cinema-950 border border-cinema-800 rounded-lg py-2 pl-10 pr-4 text-white focus:border-cinema-accent outline-none"
                      value={formData.time}
                      onChange={(e) => setFormData({...formData, time: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-cinema-muted">Capacity</label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cinema-600" />
                    <input 
                      type="number"
                      required
                      min="5"
                      className="w-full bg-cinema-950 border border-cinema-800 rounded-lg py-2 pl-10 pr-4 text-white focus:border-cinema-accent outline-none"
                      value={formData.capacity}
                      onChange={(e) => setFormData({...formData, capacity: parseInt(e.target.value)})}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-cinema-muted">Ticket Price ($)</label>
                  <input 
                    type="number"
                    required
                    min="1"
                    className="w-full bg-cinema-950 border border-cinema-800 rounded-lg p-2 text-white focus:border-cinema-accent outline-none"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: parseInt(e.target.value)})}
                  />
                </div>
              </div>

              <div className="bg-cinema-800/50 p-4 rounded-xl border border-cinema-700/50 flex gap-4">
                <ShieldCheck className="w-5 h-5 text-cinema-accent shrink-0" />
                <p className="text-xs text-cinema-muted leading-relaxed">
                  By hosting, you agree to our <span className="text-cinema-accent underline cursor-pointer">Community Standards</span>. CineIndie takes a 10% platform fee from ticket sales to support curation.
                </p>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-cinema-text text-cinema-950 py-4 font-bold uppercase tracking-widest text-sm hover:bg-white transition-all disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Register Screening'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default HostScreeningModal;
